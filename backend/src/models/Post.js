import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

// Usernames are stored next to the user ids, so the feed can show names without a join.
// Usernames cannot be changed in this app, so these copies never go out of date.
const likeSchema = new mongoose.Schema(
  {
    user: { type: ObjectId, ref: 'User', required: true },
    username: { type: String, required: true },
  },
  { _id: false },
);

const commentSchema = new mongoose.Schema({
  user: { type: ObjectId, ref: 'User', required: true },
  username: { type: String, required: true },
  text: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const imageSchema = new mongoose.Schema(
  {
    data: { type: Buffer, required: true },
    contentType: { type: String, required: true },
    width: { type: Number, required: true },
    height: { type: Number, required: true },
  },
  { _id: false },
);

const postSchema = new mongoose.Schema(
  {
    author: { type: ObjectId, ref: 'User', required: true },
    username: { type: String, required: true },
    text: { type: String, default: '' },
    image: { type: imageSchema, default: undefined },
    likes: [likeSchema],
    comments: [commentSchema],
    // Kept in step with the arrays by the same atomic update, so the feed can sort on them.
    likesCount: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

// One index for each way the feed can be sorted. _id breaks ties and is the pagination cursor.
postSchema.index({ likesCount: -1, _id: -1 });
postSchema.index({ commentsCount: -1, _id: -1 });
postSchema.index({ username: 1, _id: -1 });

export const Post = mongoose.model('Post', postSchema);
