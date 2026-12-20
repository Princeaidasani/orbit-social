import Box from '@mui/material/Box';

export default function Logo({ size = 32 }) {
  return (
    <Box component="img" src="/favicon.svg" alt="" sx={{ width: size, height: size, display: 'block' }} />
  );
}
