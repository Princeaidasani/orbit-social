import { useRef } from 'react';
import { api } from '../api/endpoints.js';
import { useAuth, useRequireAuth } from '../context/AuthContext.jsx';
import { useNotify } from '../context/NotifyContext.jsx';

/**
 * Like, share and delete for one post.
 * onChange(patch) updates the post wherever it is kept, and onDelete() removes it.
 */
export function usePostActions(post, { onChange, onDelete }) {
  const { user } = useAuth();
  const requireAuth = useRequireAuth();
  const notify = useNotify();
  const likePending = useRef(false);

  /** Optimistic update: show the result at once, then use the server's answer or undo. */
  async function toggleLike() {
    if (!requireAuth() || likePending.current) return;
    likePending.current = true;

    const liked = !post.likedByMe;
    const before = { likedByMe: post.likedByMe, likesCount: post.likesCount, likedBy: post.likedBy };
    const others = post.likedBy.filter((name) => name !== user.username);
    onChange({
      likedByMe: liked,
      likesCount: post.likesCount + (liked ? 1 : -1),
      likedBy: liked ? [...others, user.username] : others,
    });

    try {
      const { post: saved } = await api.setLiked(post.id, liked);
      onChange({ likedByMe: saved.likedByMe, likesCount: saved.likesCount, likedBy: saved.likedBy });
    } catch (error) {
      onChange(before);
      notify(error.message, 'error');
    } finally {
      likePending.current = false;
    }
  }

  async function share() {
    const url = `${window.location.origin}/post/${post.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `Post by ${post.username}`, url });
      } else {
        await navigator.clipboard.writeText(url);
        notify('Link copied');
      }
    } catch (error) {
      // AbortError means the person closed the share menu
      if (error.name !== 'AbortError') notify('Could not share this post', 'error');
    }
  }

  async function remove() {
    try {
      await api.deletePost(post.id);
      notify('Post deleted');
      onDelete();
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  return { toggleLike, share, remove };
}
