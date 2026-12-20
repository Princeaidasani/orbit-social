import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useEffect, useRef } from 'react';
import Message from './Message.jsx';
import PostCard from './PostCard.jsx';
import PostSkeleton, { FeedSkeleton } from './PostSkeleton.jsx';

/** Shows a feed from useFeed, and asks for the next page as the reader gets near the end. */
export default function PostList({ feed, empty }) {
  const { posts, status, error, hasMore, loadMore } = feed;

  if (!posts.length) {
    if (status === 'loading') return <FeedSkeleton />;
    if (status === 'error') {
      return (
        <Message title="The posts could not be loaded" text={error}>
          <Button variant="contained" onClick={loadMore}>
            Try again
          </Button>
        </Message>
      );
    }
    return empty;
  }

  return (
    <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: 'minmax(0, 1fr)' }}>
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onChange={(patch) => feed.changePost(post.id, patch)}
          onDelete={() => feed.removePost(post.id)}
        />
      ))}

      {status === 'loading' && <PostSkeleton />}
      {status === 'ready' && hasMore && <LoadTrigger onVisible={loadMore} />}
      {status === 'error' && (
        <Button onClick={loadMore} sx={{ justifySelf: 'center' }}>
          Could not load more posts. Try again
        </Button>
      )}
      {status === 'ready' && !hasMore && (
        <Typography sx={{ textAlign: 'center', color: 'text.secondary', py: 2 }}>
          That is everything
        </Typography>
      )}
    </Box>
  );
}

/** An invisible line that calls onVisible shortly before it scrolls into view. */
function LoadTrigger({ onVisible }) {
  const ref = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && onVisible(), {
      rootMargin: '600px',
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [onVisible]);
  return <div ref={ref} />;
}
