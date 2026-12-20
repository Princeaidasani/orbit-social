import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { api } from '../api/endpoints.js';
import Message from '../components/Message.jsx';
import PostCard from '../components/PostCard.jsx';
import { FeedSkeleton } from '../components/PostSkeleton.jsx';

export default function PostPage() {
  const { id } = useParams();
  return (
    <Box sx={{ pt: 2 }}>
      <Post key={id} id={id} />
    </Box>
  );
}

function Post({ id }) {
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    api
      .getPost(id, controller.signal)
      .then((data) => setPost(data.post))
      .catch((reason) => !controller.signal.aborted && setError(reason.message));
    return () => controller.abort();
  }, [id]);

  if (error) {
    return (
      <Message title="This post could not be opened" text={error}>
        <Button component={Link} to="/" variant="contained">
          Go to the feed
        </Button>
      </Message>
    );
  }
  if (!post) return <FeedSkeleton count={1} />;

  return (
    <PostCard
      expanded
      post={post}
      onChange={(patch) => setPost((current) => ({ ...current, ...patch }))}
      onDelete={() => navigate('/', { replace: true })}
    />
  );
}
