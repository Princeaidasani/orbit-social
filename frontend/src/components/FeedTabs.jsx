import Chip from '@mui/material/Chip';
import Box from '@mui/material/Box';

export const SORTS = [
  { value: 'latest', label: 'All Posts' },
  { value: 'liked', label: 'Most Liked' },
  { value: 'discussed', label: 'Most Commented' },
];

/** A row of filters that scrolls sideways when the screen is too narrow for it. */
export default function FeedTabs({ value, onChange }) {
  return (
    <Box
      role="group"
      aria-label="Sort posts"
      sx={{ display: 'flex', gap: 1.25, overflowX: 'auto', scrollbarWidth: 'none', p: 0.5, m: -0.5 }}
    >
      {SORTS.map((sort) => {
        const selected = sort.value === value;
        return (
          <Chip
            key={sort.value}
            label={sort.label}
            onClick={() => onChange(sort.value)}
            aria-pressed={selected}
            color={selected ? 'primary' : 'default'}
            variant={selected ? 'filled' : 'outlined'}
            sx={{
              height: 40,
              px: 0.75,
              borderRadius: 999,
              fontSize: '0.9rem',
              fontWeight: 600,
              ...(!selected && {
                bgcolor: 'background.paper',
                borderColor: 'divider',
                color: 'text.secondary',
              }),
            }}
          />
        );
      })}
    </Box>
  );
}
