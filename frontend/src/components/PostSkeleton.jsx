import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { useEffect, useState } from 'react';

export default function PostSkeleton() {
  return (
    <Card sx={{ p: 2 }} aria-hidden>
      <Box sx={{ display: 'flex', gap: 1.5, mb: 1.5 }}>
        <Skeleton variant="circular" width={42} height={42} />
        <Box>
          <Skeleton width={120} />
          <Skeleton width={48} />
        </Box>
      </Box>
      <Skeleton />
      <Skeleton width="70%" />
      <Skeleton variant="rounded" height={34} width={150} sx={{ mt: 2, borderRadius: 999 }} />
    </Card>
  );
}

/** First load. The free server sleeps when nobody uses it, so a long wait gets an explanation. */
export function FeedSkeleton({ count = 3 }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 4000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Box role="status" aria-label="Loading posts" sx={{ display: 'grid', gap: 1.5 }}>
      {slow && (
        <Typography sx={{ textAlign: 'center', color: 'text.secondary', py: 1 }}>
          The server was asleep and is starting up. This can take up to a minute.
        </Typography>
      )}
      {Array.from({ length: count }, (_, index) => (
        <PostSkeleton key={index} />
      ))}
    </Box>
  );
}
