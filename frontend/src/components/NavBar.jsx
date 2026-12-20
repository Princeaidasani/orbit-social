import PersonRounded from '@mui/icons-material/PersonRounded';
import PublicRounded from '@mui/icons-material/PublicRounded';
import SearchRounded from '@mui/icons-material/SearchRounded';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import { Link, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';
import { NAV_SIZE } from '../theme.js';

/** The blue bar: along the bottom on phones, and down the left side on wider screens. */
export default function NavBar() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const profile = user ? `/u/${user.username}` : '/login';

  return (
    <Box
      component="nav"
      aria-label="Main"
      sx={{
        position: 'fixed',
        zIndex: 'appBar',
        bgcolor: 'nav.main',
        display: 'flex',
        justifyContent: { xs: 'space-around', md: 'flex-start' },
        alignItems: 'center',
        left: 0,
        bottom: 0,
        width: { xs: '100%', md: NAV_SIZE },
        height: { xs: `calc(${NAV_SIZE}px + env(safe-area-inset-bottom))`, md: '100%' },
        pb: { xs: 'env(safe-area-inset-bottom)', md: 0 },
        flexDirection: { xs: 'row', md: 'column' },
        pt: { md: 2 },
        gap: { md: 1.5 },
      }}
    >
      <NavItem label="Search" icon={SearchRounded} to="/" state={{ focus: 'search' }} />
      <NavItem label="Social" icon={PublicRounded} to="/" active={pathname === '/'} />
      <NavItem label="Profile" icon={PersonRounded} to={profile} active={pathname === profile} />
    </Box>
  );
}

/** The current page is a white tile with blue content. */
function NavItem({ label, icon: Icon, to, state, active = false }) {
  return (
    <ButtonBase
      component={Link}
      to={to}
      state={state}
      aria-current={active ? 'page' : undefined}
      sx={{
        flexDirection: 'column',
        gap: 0.25,
        width: 68,
        height: 68,
        borderRadius: '20px',
        bgcolor: active ? '#fff' : 'transparent',
        color: active ? 'nav.main' : '#fff',
        fontSize: '0.8rem',
        fontWeight: 600,
        '&.Mui-focusVisible': { outlineColor: '#fff', outlineOffset: -5 },
      }}
    >
      <Icon sx={{ fontSize: 30 }} />
      {label}
    </ButtonBase>
  );
}
