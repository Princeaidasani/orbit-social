import { request } from './client.js';

/** Every call the app makes to the backend, in one place. */
export const api = {
  wakeUp: () => request('/health').catch(() => {}),

  signup: (body) => request('/auth/signup', { method: 'POST', body }),
  login: (body) => request('/auth/login', { method: 'POST', body }),
  me: (signal) => request('/auth/me', { signal }),

  listPosts: (query, signal) => request('/posts', { query, signal }),
  getPost: (id, signal) => request(`/posts/${id}`, { signal }),
  createPost({ text, image }) {
    const form = new FormData();
    form.append('text', text);
    if (image) form.append('image', image, 'photo.jpg');
    return request('/posts', { method: 'POST', body: form });
  },
  deletePost: (id) => request(`/posts/${id}`, { method: 'DELETE' }),

  setLiked: (id, liked) => request(`/posts/${id}/like`, { method: liked ? 'PUT' : 'DELETE' }),
  listLikes: (id, signal) => request(`/posts/${id}/likes`, { signal }),

  listComments: (id, before, signal) => request(`/posts/${id}/comments`, { query: { before }, signal }),
  addComment: (id, text) => request(`/posts/${id}/comments`, { method: 'POST', body: { text } }),
  deleteComment: (id, commentId) => request(`/posts/${id}/comments/${commentId}`, { method: 'DELETE' }),
};
