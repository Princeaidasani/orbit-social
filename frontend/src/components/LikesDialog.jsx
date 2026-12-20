import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { api } from '../api/endpoints.js';
import UserAvatar from './UserAvatar.jsx';

/** Everyone who liked a post. The server sends the latest 100 names and the total. */
export default function LikesDialog({ postId, onClose }) {
  const [likes, setLikes] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    api
      .listLikes(postId, controller.signal)
      .then(setLikes)
      .catch((reason) => !controller.signal.aborted && setError(reason.message));
    return () => controller.abort();
  }, [postId]);

  const hidden = likes ? likes.total - likes.usernames.length : 0;

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle variant="h2">Liked by</DialogTitle>
      <DialogContent sx={{ px: 1, pb: 1.5 }}>
        {error && <Typography sx={{ px: 2, pb: 1 }}>{error}</Typography>}
        {!likes && !error && <CircularProgress size={26} sx={{ display: 'block', mx: 'auto', my: 2 }} />}
        {likes && (
          <List disablePadding>
            {likes.usernames.map((username) => (
              <ListItem key={username} disablePadding>
                <ListItemButton
                  component={Link}
                  to={`/u/${username}`}
                  onClick={onClose}
                  sx={{ gap: 1.5, borderRadius: '12px' }}
                >
                  <UserAvatar username={username} size={36} />
                  <ListItemText primary={username} slotProps={{ primary: { sx: { fontWeight: 600 } } }} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        )}
        {hidden > 0 && (
          <Typography sx={{ px: 2, py: 1, color: 'text.secondary' }}>and {hidden} more</Typography>
        )}
      </DialogContent>
    </Dialog>
  );
}
