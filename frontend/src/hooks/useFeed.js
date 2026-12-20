import { useCallback, useEffect, useReducer, useRef } from 'react';
import { api } from '../api/endpoints.js';
import { useAuth } from '../context/AuthContext.jsx';

const initialState = { posts: [], nextCursor: null, status: 'loading', error: null };

function reducer(state, action) {
  switch (action.type) {
    case 'loading':
      // A first page replaces the old list, for example after changing the filter
      return action.first ? initialState : { ...state, status: 'loading', error: null };
    case 'loaded': {
      // On the ranked tabs a post can gain likes and show up again on a later page. Keep it once.
      const seen = new Set(state.posts.map((post) => post.id));
      const fresh = action.posts.filter((post) => !seen.has(post.id));
      return {
        posts: [...state.posts, ...fresh],
        nextCursor: action.nextCursor,
        status: 'ready',
        error: null,
      };
    }
    case 'failed':
      return { ...state, status: 'error', error: action.error };
    case 'added':
      return { ...state, posts: [action.post, ...state.posts] };
    case 'changed':
      return {
        ...state,
        posts: state.posts.map((post) => (post.id === action.id ? { ...post, ...action.patch } : post)),
      };
    case 'removed':
      return { ...state, posts: state.posts.filter((post) => post.id !== action.id) };
    default:
      return state;
  }
}

/**
 * A list of posts loaded page by page. Changing the sort, username or search starts a new list,
 * and cancels any request that is still running for the old one.
 */
export function useFeed({ sort, username, q }) {
  const viewerId = useAuth().user?.id;
  const [state, dispatch] = useReducer(reducer, initialState);
  const controller = useRef(null);

  const load = useCallback(
    async (cursor) => {
      controller.current?.abort();
      const current = new AbortController();
      controller.current = current;
      dispatch({ type: 'loading', first: !cursor });
      try {
        const page = await api.listPosts({ sort, username, q, cursor }, current.signal);
        dispatch({ type: 'loaded', ...page });
      } catch (error) {
        if (!current.signal.aborted) dispatch({ type: 'failed', error: error.message });
      }
    },
    [sort, username, q],
  );

  useEffect(() => {
    load(); // also runs after login or logout, because "liked by me" depends on the person
    return () => controller.current?.abort();
  }, [load, viewerId]);

  const { nextCursor } = state;
  return {
    ...state,
    hasMore: Boolean(nextCursor),
    loadMore: useCallback(() => load(nextCursor), [load, nextCursor]),
    addPost: (post) => dispatch({ type: 'added', post }),
    changePost: (id, patch) => dispatch({ type: 'changed', id, patch }),
    removePost: (id) => dispatch({ type: 'removed', id }),
  };
}
