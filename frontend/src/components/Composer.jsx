import CloseRounded from '@mui/icons-material/CloseRounded';
import PhotoCameraOutlined from '@mui/icons-material/PhotoCameraOutlined';
import SendRounded from '@mui/icons-material/SendRounded';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import Typography from '@mui/material/Typography';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { api } from '../api/endpoints.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useNotify } from '../context/NotifyContext.jsx';
import { compressImage } from '../utils/compressImage.js';
import EmojiButton from './EmojiButton.jsx';

const MAX_LENGTH = 1000;

export default function Composer({ onCreated, inputRef }) {
  const { user } = useAuth();
  if (!user) return <GuestPrompt />;
  return <PostForm onCreated={onCreated} inputRef={inputRef} />;
}

function GuestPrompt() {
  return (
    <Box
      sx={{
        p: 2,
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        bgcolor: 'background.default',
        borderRadius: '20px',
      }}
    >
      <Typography sx={{ flexGrow: 1 }}>Join in to post, like and comment.</Typography>
      <Button component={Link} to="/signup" variant="contained" sx={{ flexShrink: 0 }}>
        Create account
      </Button>
    </Box>
  );
}

function PostForm({ onCreated, inputRef }) {
  const notify = useNotify();
  const [text, setText] = useState('');
  const [photo, setPhoto] = useState(null); // { blob, url }
  const [busy, setBusy] = useState(null); // 'photo' or 'posting'

  // Free the preview's memory when the photo changes or the form goes away
  useEffect(() => () => photo && URL.revokeObjectURL(photo.url), [photo]);

  // Text, a photo, or both. One of them is enough.
  const canPost = (text.trim() || photo) && !busy;

  async function choosePhoto(event) {
    const [file] = event.target.files;
    event.target.value = ''; // so the same file can be picked again after removing it
    if (!file) return;
    setBusy('photo');
    try {
      const blob = await compressImage(file);
      setPhoto({ blob, url: URL.createObjectURL(blob) });
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setBusy(null);
    }
  }

  /** Put the emoji where the cursor is, or over the selected words. */
  function addEmoji(emoji) {
    const { selectionStart: start, selectionEnd: end } = inputRef.current;
    const next = text.slice(0, start) + emoji + text.slice(end);
    if (next.length <= MAX_LENGTH) setText(next);
  }

  async function submit(event) {
    event.preventDefault();
    if (!canPost) return;
    setBusy('posting');
    try {
      const { post } = await api.createPost({ text: text.trim(), image: photo?.blob });
      setText('');
      setPhoto(null);
      notify('Posted');
      onCreated(post);
    } catch (error) {
      notify(error.message, 'error'); // the draft stays, so nothing is lost
    } finally {
      setBusy(null);
    }
  }

  return (
    <Box
      component="form"
      onSubmit={submit}
      sx={{ bgcolor: 'background.default', borderRadius: '20px', px: 2, pt: 1.75, pb: 1.5 }}
    >
      <Typography variant="h2" component="label" htmlFor="post-text">
        Create Post
      </Typography>
      <InputBase
        id="post-text"
        multiline
        fullWidth
        minRows={2}
        maxRows={10}
        value={text}
        onChange={(event) => setText(event.target.value)}
        inputRef={inputRef}
        placeholder="What's on your mind?"
        slotProps={{ input: { maxLength: MAX_LENGTH } }}
        sx={{ fontSize: '1.1rem', alignItems: 'flex-start', mt: 0.75 }}
      />

      {photo && (
        <Box sx={{ position: 'relative', mt: 1 }}>
          <Box
            component="img"
            src={photo.url}
            alt="The photo you are about to post"
            sx={{ display: 'block', width: '100%', maxHeight: 360, objectFit: 'cover', borderRadius: '12px' }}
          />
          <IconButton
            onClick={() => setPhoto(null)}
            disabled={busy === 'posting'}
            aria-label="Remove photo"
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              color: '#fff',
              bgcolor: 'rgba(20,23,31,.75)',
              '&:hover': { bgcolor: '#14171f' },
            }}
          >
            <CloseRounded />
          </IconButton>
        </Box>
      )}

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          mt: 1.25,
          pt: 1.25,
          borderTop: 1,
          borderColor: 'divider',
        }}
      >
        <IconButton component="label" color="primary" disabled={Boolean(busy)} aria-label="Add a photo">
          {busy === 'photo' ? <CircularProgress size={24} /> : <PhotoCameraOutlined />}
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={choosePhoto} hidden />
        </IconButton>
        <EmojiButton onPick={addEmoji} disabled={Boolean(busy)} />
        <Typography variant="body2" sx={{ mx: 'auto', color: 'text.secondary' }}>
          {text.length > MAX_LENGTH * 0.8 && `${MAX_LENGTH - text.length} left`}
        </Typography>
        <Button
          type="submit"
          variant="contained"
          startIcon={<SendRounded />}
          disabled={!canPost}
          loading={busy === 'posting'}
          loadingPosition="start"
        >
          Post
        </Button>
      </Box>
    </Box>
  );
}
