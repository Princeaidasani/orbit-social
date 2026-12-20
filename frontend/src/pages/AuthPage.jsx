import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import MuiLink from '@mui/material/Link';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import Logo from '../components/Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const FIELDS = {
  username: { label: 'Username', autoComplete: 'username', hint: '3 to 20 letters, numbers or underscores' },
  email: { label: 'Email', type: 'email', autoComplete: 'email' },
  password: { label: 'Password', type: 'password' },
};

const MODES = {
  login: {
    title: 'Welcome back',
    action: 'Log in',
    fields: ['email', 'password'],
    passwordProps: { autoComplete: 'current-password' },
    switchText: 'New here?',
    switchLink: { to: '/signup', label: 'Create an account' },
  },
  signup: {
    title: 'Create your account',
    action: 'Sign up',
    fields: ['username', 'email', 'password'],
    passwordProps: { autoComplete: 'new-password', hint: 'At least 8 characters' },
    switchText: 'Already have an account?',
    switchLink: { to: '/login', label: 'Log in' },
  },
};

export default function AuthPage({ mode }) {
  const { title, action, fields, passwordProps, switchText, switchLink } = MODES[mode];
  const auth = useAuth();
  const { state } = useLocation();
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  // Also runs right after a successful login, and returns to the page that asked for it
  if (auth.user) return <Navigate to={state?.from ?? '/'} replace />;

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await auth[mode](Object.fromEntries(fields.map((name) => [name, form[name]])));
    } catch (reason) {
      setError(reason);
      setBusy(false);
    }
  }

  const hasFieldErrors = error && Object.keys(error.fields ?? {}).length > 0;

  return (
    <Box sx={{ minHeight: '100dvh', position: 'relative', overflow: 'hidden', px: 2, pb: 4 }}>
      {/* Blue sky with the curved edge of a planet */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          left: '50%',
          bottom: 'calc(100% - 340px)',
          width: 'max(240vw, 1800px)',
          aspectRatio: '1',
          transform: 'translateX(-50%)',
          borderRadius: '50%',
          bgcolor: 'nav.main',
        }}
      />
      <Box component="main" sx={{ position: 'relative', maxWidth: 420, mx: 'auto', pt: { xs: 6, sm: 9 } }}>
        <MuiLink
          component={Link}
          to="/"
          underline="none"
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1.25,
            mb: 4,
            color: '#fff',
            fontSize: '1.75rem',
            fontWeight: 800,
          }}
        >
          <Box sx={{ bgcolor: '#fff', borderRadius: '50%', p: 0.75 }}>
            <Logo size={34} />
          </Box>
          Orbit Social
        </MuiLink>

        <Card
          component="form"
          onSubmit={submit}
          noValidate
          sx={{ p: { xs: 2.5, sm: 4 }, display: 'grid', gap: 2 }}
        >
          <Typography variant="h1">{title}</Typography>
          {error && !hasFieldErrors && <Alert severity="error">{error.message}</Alert>}
          {fields.map((name) => {
            const { hint, label, ...props } = { ...FIELDS[name], ...(name === 'password' && passwordProps) };
            const problem = error?.fields?.[name];
            return (
              <TextField
                key={name}
                id={name}
                name={name}
                label={label}
                value={form[name]}
                onChange={(event) => setForm({ ...form, [name]: event.target.value })}
                error={Boolean(problem)}
                helperText={problem ?? hint}
                fullWidth
                {...props}
              />
            );
          })}
          <Button type="submit" variant="contained" size="large" loading={busy}>
            {action}
          </Button>
          <Typography sx={{ textAlign: 'center', color: 'text.secondary' }}>
            {switchText}{' '}
            <MuiLink component={Link} to={switchLink.to} state={state} sx={{ fontWeight: 700 }}>
              {switchLink.label}
            </MuiLink>
          </Typography>
        </Card>
        <Typography sx={{ textAlign: 'center', mt: 2.5 }}>
          <MuiLink component={Link} to="/">
            Look around without an account
          </MuiLink>
        </Typography>
      </Box>
    </Box>
  );
}
