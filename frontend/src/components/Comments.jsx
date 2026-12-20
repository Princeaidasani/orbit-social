import CloseRounded from '@mui/icons-material/CloseRounded';
import SendRounded from '@mui/icons-material/SendRounded';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import MuiLink from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { Link } from 'react-router';
import { useAuth, useRequireAuth } from '../context/AuthContext.jsx';
import { useComments } from '../hooks/useComments.js';
import { timeAgo } from '../utils/format.js';
import UserAvatar from './UserAvatar.jsx';

export default function Comments({ post, onCount }) {
  const { user } = useAuth();
  const { comments, status, hasEarlier, loadEarlier, retry, add, remove } = useComments(post, onCount);

  return (
    <Box sx={{ px: 2, pt: 1.5, pb: 2, borderTop: 1, borderColor: 'divider' }}>
      {status === 'loading' && <CircularProgress size={22} sx={{ display: 'block', mx: 'auto', mb: 1.5 }} />}
      {status === 'error' && (
        <Button onClick={retry} sx={{ mb: 1 }}>
          Could not load comments. Try again
        </Button>
      )}
      {status === 'ready' && hasEarlier && (
        <Button onClick={loadEarlier} sx={{ mb: 1, px: 1 }}>
          View earlier comments
        </Button>
      )}

      <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 1.25 }}>
        {comments.map((comment) => (
          <Comment
            key={comment.id}
            comment={comment}
            // The writer can delete a comment, and so can the author of the post
            canDelete={!comment.pending && [comment.username, post.username].includes(user?.username)}
            onDelete={() => remove(comment.id)}
          />
        ))}
      </Box>

      <CommentForm onSubmit={add} isFirst={status === 'ready' && !comments.length} />
    </Box>
  );
}

function Comment({ comment, canDelete, onDelete }) {
  return (
    <Box component="li" sx={{ display: 'flex', gap: 1.25, opacity: comment.pending ? 0.6 : 1 }}>
      <UserAvatar username={comment.username} size={32} />
      <Box sx={{ minWidth: 0, flexGrow: 1 }}>
        <MuiLink
          component={Link}
          to={`/u/${comment.username}`}
          underline="hover"
          variant="body2"
          sx={{ color: 'text.primary', fontWeight: 700 }}
        >
          {comment.username}
        </MuiLink>
        <Typography component="span" variant="body2" sx={{ color: 'text.secondary', ml: 1 }}>
          {timeAgo(comment.createdAt)}
        </Typography>
        <Typography variant="body2" sx={{ overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }}>
          {comment.text}
        </Typography>
      </Box>
      {canDelete && (
        <IconButton
          size="small"
          onClick={onDelete}
          aria-label={`Delete comment by ${comment.username}`}
          sx={{ alignSelf: 'center' }}
        >
          <CloseRounded fontSize="small" />
        </IconButton>
      )}
    </Box>
  );
}

function CommentForm({ onSubmit, isFirst }) {
  const requireAuth = useRequireAuth();
  const [text, setText] = useState('');

  async function submit(event) {
    event.preventDefault();
    const value = text.trim();
    if (!value || !requireAuth()) return;
    setText('');
    const saved = await onSubmit(value);
    if (!saved) setText((current) => current || value); // give the words back if it failed
  }

  return (
    <Box
      component="form"
      onSubmit={submit}
      sx={{
        display: 'flex',
        mt: 1.75,
        pl: 2,
        pr: 0.5,
        bgcolor: 'background.default',
        borderRadius: 999,
        '&:focus-within': { outline: 2, outlineColor: 'primary.main' },
      }}
    >
      <InputBase
        fullWidth
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={isFirst ? 'Be the first to comment' : 'Add a comment'}
        slotProps={{ input: { 'aria-label': 'Add a comment', maxLength: 300 } }}
      />
      <IconButton type="submit" color="primary" disabled={!text.trim()} aria-label="Send comment">
        <SendRounded />
      </IconButton>
    </Box>
  );
}
