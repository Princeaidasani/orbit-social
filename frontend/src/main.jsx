import '@fontsource-variable/figtree';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App.jsx';
import { api } from './api/endpoints.js';
import { AuthProvider } from './context/AuthContext.jsx';
import { NotifyProvider } from './context/NotifyContext.jsx';
import { theme } from './theme.js';

// Render's free plan sleeps when idle. Calling it now means it is already waking up
// while the visitor is still reading the page or typing a password.
api.wakeUp();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider theme={theme} defaultMode="light">
      <CssBaseline />
      <BrowserRouter>
        <NotifyProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </NotifyProvider>
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
);
