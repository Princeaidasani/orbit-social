import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/endpoints.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useNotify } from '../context/NotifyContext.jsx';

/** The comments of one post. onCount(n) keeps the number on the post card up to date. */
export function useComments(post, onCount) {
  const { user } = useAuth();
  const notify = useNotify();
  const [comments, setComments] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [status, setStatus] = useState('loading');

  const load = useCallback(
    (before, signal) =>
      api
        .listComments(post.id, before, signal)
        .then((page) => {
          setComments((current) => (before ? [...page.comments, ...current] : page.comments));
          setNextCursor(page.nextCursor);
          setStatus('ready');
        })
        .catch(() => !signal?.aborted && setStatus('error')),
    [post.id],
  );

  useEffect(() => {
    const controller = new AbortController();
    load(undefined, controller.signal);
    return () => controller.abort();
  }, [load]);

  const reload = (before) => {
    setStatus('loading');
    load(before);
  };

  /** Shows the comment at once. Returns false if it could not be saved, so the text can be kept. */
  async function add(text) {
    const draft = {
      id: crypto.randomUUID(),
      username: user.username,
      text,
      createdAt: new Date(),
      pending: true,
    };
    setComments((current) => [...current, draft]);
    onCount(post.commentsCount + 1);
    try {
      const { comment, commentsCount } = await api.addComment(post.id, text);
      setComments((current) => current.map((item) => (item.id === draft.id ? comment : item)));
      onCount(commentsCount);
      return true;
    } catch (error) {
      setComments((current) => current.filter((item) => item.id !== draft.id));
      onCount(post.commentsCount);
      notify(error.message, 'error');
      return false;
    }
  }

  async function remove(id) {
    try {
      const { commentsCount } = await api.deleteComment(post.id, id);
      setComments((current) => current.filter((item) => item.id !== id));
      onCount(commentsCount);
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  return {
    comments,
    status,
    hasEarlier: Boolean(nextCursor),
    loadEarlier: () => reload(nextCursor),
    retry: () => reload(nextCursor ?? undefined),
    add,
    remove,
  };
}
