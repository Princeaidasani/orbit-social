import { createTheme } from '@mui/material/styles';

/** Width of the menu on wide screens, and the space it needs at the bottom on phones. */
export const NAV_SIZE = 76;

// The blue of the menu and the login page. It stays the same in light and dark mode.
const nav = { main: '#2f66ff' };

export const theme = createTheme({
  // CSS variables let the page switch between light and dark without rendering again
  cssVariables: { colorSchemeSelector: 'class' },
  colorSchemes: {
    light: {
      palette: {
        nav,
        primary: { main: '#006ff0', dark: '#0059c2' },
        like: { main: '#d6246e' },
        error: { main: '#c62828' },
        background: { default: '#f1f1f6', paper: '#ffffff' },
        text: { primary: '#14171f', secondary: '#62656f' },
        divider: '#e4e4ec',
      },
    },
    dark: {
      palette: {
        nav,
        primary: { main: '#5aa9ff', dark: '#86c0ff', contrastText: '#07192f' },
        like: { main: '#ff6ba3' },
        background: { default: '#101218', paper: '#1b1e27' },
        text: { primary: '#f0f1f5', secondary: '#a5a9b6' },
        divider: '#2e323e',
      },
    },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Figtree Variable", system-ui, sans-serif',
    h1: { fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em' },
    h2: { fontSize: '1.15rem', fontWeight: 700 },
    subtitle2: { fontSize: '1rem', fontWeight: 700, lineHeight: 1.3 },
    body1: { fontSize: '1rem', lineHeight: 1.5 },
    body2: { fontSize: '0.9rem', lineHeight: 1.45 },
    button: { textTransform: 'none', fontWeight: 700 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        '@media (prefers-reduced-motion: reduce)': {
          '*, *::before, *::after': { animation: 'none !important', transition: 'none !important' },
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 999, paddingInline: 20 } },
    },
    MuiButtonBase: {
      styleOverrides: {
        root: ({ theme: t }) => ({
          '&.Mui-focusVisible': { outline: `3px solid ${t.vars.palette.primary.main}`, outlineOffset: 2 },
        }),
      },
    },
    MuiCard: {
      defaultProps: { variant: 'outlined' },
      styleOverrides: { root: { borderRadius: 20 } },
    },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 20 } } },
  },
});
