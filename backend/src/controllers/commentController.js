import mongoose from 'mongoose';
import { Post } from '../models/Post.js';
import { HttpError } from '../utils/httpError.js';
import { commentSchema, toLimit, toObjectId } from '../utils/validation.js';

const commentView = ({ _id, username, text, createdAt }) => ({ id: _id, username, text, createdAt });

/** GET /api/posts/:id/comments?before=&limit= returns the newest comments, oldest of them first. */
export async function listComments(req, res) {
  const limit = toLimit(req.query.limit, 10, 50);
  const older = req.query.before
    ? {
        $filter: {
          input: '$comments',
          cond: { $lt: ['$$this._id', toObjectId(req.query.before, 'cursor')] },
        },
      }
    : '$comments';

  const [post] = await Post.aggregate([
    { $match: { _id: toObjectId(req.params.id) } },
    { $project: { comments: { $slice: [older, -(limit + 1)] } } },
  ]);
  if (!post) throw new HttpError(404, 'This post no longer exists');

  const hasMore = post.comments.length > limit;
  const comments = post.comments.slice(-limit).map(commentView);
  res.json({ comments, nextCursor: hasMore ? comments[0].id : null });
}

export async function addComment(req, res) {
  const { text } = commentSchema.parse(req.body ?? {});
  const { id, username } = req.user;
  const comment = { _id: new mongoose.Types.ObjectId(), user: id, username, text, createdAt: new Date() };

  const post = await Post.findByIdAndUpdate(
    toObjectId(req.params.id),
    { $push: { comments: comment }, $inc: { commentsCount: 1 } },
    { returnDocument: 'after', projection: { commentsCount: 1 }, timestamps: false },
  );
  if (!post) throw new HttpError(404, 'This post no longer exists');
  res.status(201).json({ comment: commentView(comment), commentsCount: post.commentsCount });
}

/** A comment can be removed by the person who wrote it, or by the author of the post. */
export async function deleteComment(req, res) {
  const commentId = toObjectId(req.params.commentId, 'comment id');
  const { id } = req.user;

  const post = await Post.findOneAndUpdate(
    {
      _id: toObjectId(req.params.id),
      $or: [
        { comments: { $elemMatch: { _id: commentId, user: id } } },
        { author: id, 'comments._id': commentId },
      ],
    },
    { $pull: { comments: { _id: commentId } }, $inc: { commentsCount: -1 } },
    { returnDocument: 'after', projection: { commentsCount: 1 }, timestamps: false },
  );
  if (!post) throw new HttpError(404, 'Comment not found, or it is not yours to delete');
  res.json({ commentsCount: post.commentsCount });
}
