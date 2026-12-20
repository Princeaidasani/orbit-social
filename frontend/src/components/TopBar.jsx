import DarkModeRounded from '@mui/icons-material/DarkModeRounded';
import LightModeRounded from '@mui/icons-material/LightModeRounded';
import AppBar from '@mui/material/AppBar';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { useColorScheme } from '@mui/material/styles';
import { Link, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';
import UserAvatar from './UserAvatar.jsx';

function titleFor(pathname) {
  if (pathname.startsWith('/u/')) return 'Profile';
  if (pathname.startsWith('/post/')) return 'Post';
  return 'Social';
}

export default function TopBar() {
  const { user } = useAuth();
  const { pathname } = useLocation();

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{ bgcolor: 'background.paper', backgroundImage: 'none', color: 'text.primary' }}
    >
      <Toolbar sx={{ gap: 1, width: '100%', maxWidth: 632, mx: 'auto', px: { xs: 2, sm: 2 } }}>
        <Typography variant="h1" sx={{ flexGrow: 1 }}>
          {titleFor(pathname)}
        </Typography>
        <ThemeButton />
        {user ? (
          <ButtonBase
            component={Link}
            to={`/u/${user.username}`}
            aria-label="Your profile"
            sx={{ borderRadius: '50%' }}
          >
            <UserAvatar username={user.username} size={40} />
          </ButtonBase>
        ) : (
          <Button component={Link} to="/login" variant="contained">
            Log in
          </Button>
        )}
      </Toolbar>
    </AppBar>
  );
}

/** Switches between light and dark. Material UI remembers the choice for the next visit. */
function ThemeButton() {
  const { mode, setMode } = useColorScheme();
  const isDark = mode === 'dark';
  return (
    <IconButton
      onClick={() => setMode(isDark ? 'light' : 'dark')}
      aria-label={isDark ? 'Use light mode' : 'Use dark mode'}
      sx={{ color: '#f5a623' }}
    >
      {isDark ? <DarkModeRounded /> : <LightModeRounded />}
    </IconButton>
  );
}
