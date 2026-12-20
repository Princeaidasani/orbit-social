import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

/** A centred message for empty lists, errors and missing pages, with an optional button. */
export default function Message({ title, text, children }) {
  return (
    <Box sx={{ textAlign: 'center', py: 6, px: 2 }}>
      <Typography variant="h2">{title}</Typography>
      {text && <Typography sx={{ color: 'text.secondary', mt: 0.5 }}>{text}</Typography>}
      {children && <Box sx={{ mt: 2 }}>{children}</Box>}
    </Box>
  );
}
