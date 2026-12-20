import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import { createContext, use, useCallback, useState } from 'react';

const NotifyContext = createContext(null);

/** Returns notify(message, severity) to show a short message at the bottom of the screen. */
export const useNotify = () => use(NotifyContext);

export function NotifyProvider({ children }) {
  const [notice, setNotice] = useState(null);
  const [open, setOpen] = useState(false);

  const notify = useCallback((message, severity = 'success') => {
    setNotice({ message, severity, key: Date.now() });
    setOpen(true);
  }, []);

  const close = (_event, reason) => {
    if (reason !== 'clickaway') setOpen(false);
  };

  return (
    <NotifyContext value={notify}>
      {children}
      <Snackbar
        key={notice?.key}
        open={open}
        autoHideDuration={4000}
        onClose={close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        sx={{ bottom: { xs: 160, md: 24 } }}
      >
        <Alert severity={notice?.severity} variant="filled" onClose={close} sx={{ borderRadius: '14px' }}>
          {notice?.message}
        </Alert>
      </Snackbar>
    </NotifyContext>
  );
}
