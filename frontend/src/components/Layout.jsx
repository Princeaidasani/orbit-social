import Box from '@mui/material/Box';
import { useEffect } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router';
import { NAV_SIZE } from '../theme.js';
import NavBar from './NavBar.jsx';
import TopBar from './TopBar.jsx';

export default function Layout() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  // Start a newly opened page at the top. "POP" is the back button, which the browser handles.
  useEffect(() => {
    if (navigationType !== 'POP') window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  return (
    <Box sx={{ pl: { md: `${NAV_SIZE}px` }, pb: { xs: `${NAV_SIZE + 40}px`, md: 6 } }}>
      <TopBar />
      <Box component="main" sx={{ width: '100%', maxWidth: 632, mx: 'auto', px: { xs: 1.25, sm: 2 } }}>
        <Outlet />
      </Box>
      <NavBar />
    </Box>
  );
}
