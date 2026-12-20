import { Router } from 'express';
import { addComment, deleteComment, listComments } from '../controllers/commentController.js';
import {
  createPost,
  deletePost,
  getPost,
  getPostImage,
  likePost,
  listLikes,
  listPosts,
  unlikePost,
} from '../controllers/postController.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { writeLimiter } from '../middleware/rateLimit.js';
import { uploadImage } from '../middleware/upload.js';

export const postRoutes = Router();

// Anyone can read
postRoutes.get('/', optionalAuth, listPosts);
postRoutes.get('/:id', optionalAuth, getPost);
postRoutes.get('/:id/image', getPostImage);
postRoutes.get('/:id/likes', listLikes);
postRoutes.get('/:id/comments', listComments);

// Only members can write
const member = [requireAuth, writeLimiter];
postRoutes.post('/', member, uploadImage, createPost);
postRoutes.delete('/:id', member, deletePost);
postRoutes.put('/:id/like', member, likePost);
postRoutes.delete('/:id/like', member, unlikePost);
postRoutes.post('/:id/comments', member, addComment);
postRoutes.delete('/:id/comments/:commentId', member, deleteComment);
