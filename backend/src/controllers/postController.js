import { Post } from '../models/Post.js';
import { readImage } from '../middleware/upload.js';
import { buildFeedQuery, postView, searchFilter } from '../utils/feedQuery.js';
import { HttpError } from '../utils/httpError.js';
import { postTextSchema, toLimit, toObjectId } from '../utils/validation.js';

const viewerId = (req) => (req.user ? toObjectId(req.user.id) : null);

async function findPostView(id, viewer) {
  const [post] = await Post.aggregate([{ $match: { _id: id } }, postView(viewer)]);
  if (!post) throw new HttpError(404, 'This post no longer exists');
  return post;
}

/** GET /api/posts?sort=latest|liked|discussed&username=&q=&cursor=&limit= */
export async function listPosts(req, res) {
  const { sort, cursor, username, q } = req.query;
  const limit = toLimit(req.query.limit, 10, 30);
  const query = buildFeedQuery({ sort, cursor });
  const match = {
    // $and, because both the cursor and the search use $or
    $and: [query.after, searchFilter(q), username ? { username: String(username).toLowerCase() } : {}],
  };

  // Ask for one extra post: if it comes back, there is another page.
  const posts = await Post.aggregate([
    { $match: match },
    { $sort: query.sort },
    { $limit: limit + 1 },
    postView(viewerId(req)),
  ]);
  const hasMore = posts.length > limit;
  if (hasMore) posts.pop();

  res.json({ posts, nextCursor: hasMore ? query.cursorFor(posts.at(-1)) : null });
}

export async function getPost(req, res) {
  res.json({ post: await findPostView(toObjectId(req.params.id), viewerId(req)) });
}

export async function createPost(req, res) {
  const text = postTextSchema.parse(req.body?.text);
  const image = readImage(req.file);
  if (!text && !image) throw new HttpError(400, 'Add some text or a photo');

  const { id, username } = req.user;
  const created = await Post.create({ author: id, username, text, image });
  res.status(201).json({ post: await findPostView(created._id, viewerId(req)) });
}

export async function deletePost(req, res) {
  const { deletedCount } = await Post.deleteOne({ _id: toObjectId(req.params.id), author: req.user.id });
  if (!deletedCount) throw new HttpError(404, 'Post not found, or it is not yours to delete');
  res.status(204).end();
}

/** A post's image never changes, so browsers may keep it for a year. */
export async function getPostImage(req, res) {
  const post = await Post.findById(toObjectId(req.params.id)).select('image');
  if (!post?.image) throw new HttpError(404, 'Image not found');
  res
    .set('Content-Type', post.image.contentType)
    .set('Cache-Control', 'public, max-age=31536000, immutable')
    .send(post.image.data);
}

/**
 * Like and unlike are two separate requests (PUT and DELETE) instead of one "toggle", so a
 * repeated request is harmless. The filter only matches if the user has not liked the post yet,
 * and MongoDB updates one document atomically, so the list and the count always agree.
 */
export async function likePost(req, res) {
  const { id, username } = req.user;
  const postId = toObjectId(req.params.id);
  await Post.updateOne(
    { _id: postId, 'likes.user': { $ne: id } },
    { $push: { likes: { user: id, username } }, $inc: { likesCount: 1 } },
    { timestamps: false },
  );
  res.json({ post: await findPostView(postId, viewerId(req)) });
}

export async function unlikePost(req, res) {
  const { id } = req.user;
  const postId = toObjectId(req.params.id);
  await Post.updateOne(
    { _id: postId, 'likes.user': id },
    { $pull: { likes: { user: id } }, $inc: { likesCount: -1 } },
    { timestamps: false },
  );
  res.json({ post: await findPostView(postId, viewerId(req)) });
}

/** The people who liked a post, newest first. */
export async function listLikes(req, res) {
  const post = await Post.findById(toObjectId(req.params.id), {
    likes: { $slice: -100 },
    likesCount: 1,
  }).lean();
  if (!post) throw new HttpError(404, 'This post no longer exists');
  res.json({ usernames: post.likes.map((like) => like.username).reverse(), total: post.likesCount });
}
