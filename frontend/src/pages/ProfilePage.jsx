import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import { useNavigate, useParams } from 'react-router';
import Message from '../components/Message.jsx';
import PostList from '../components/PostList.jsx';
import UserAvatar from '../components/UserAvatar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFeed } from '../hooks/useFeed.js';

export default function ProfilePage() {
  const { username } = useParams();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const feed = useFeed({ username });
  const isMe = user?.username === username;

  return (
    <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: 'minmax(0, 1fr)', pt: 2 }}>
      <Card sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
        <UserAvatar username={username} size={64} />
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography variant="h2" noWrap>
            {username}
          </Typography>
          {isMe && (
            <Typography variant="body2" noWrap sx={{ color: 'text.secondary' }}>
              {user.email}
            </Typography>
          )}
        </Box>
        {isMe && (
          <Button
            variant="outlined"
            sx={{ flexShrink: 0 }}
            onClick={() => {
              logout();
              navigate('/');
            }}
          >
            Log out
          </Button>
        )}
      </Card>
      <PostList
        feed={feed}
        empty={
          isMe ? (
            <Message title="You have not posted yet" text="Your posts will show up here.">
              <Button variant="contained" onClick={() => navigate('/', { state: { focus: 'composer' } })}>
                Write a post
              </Button>
            </Message>
          ) : (
            <Message title="No posts here" text={`There is nothing from ${username} yet.`} />
          )
        }
      />
    </Box>
  );
}
