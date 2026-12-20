import CloseRounded from '@mui/icons-material/CloseRounded';
import SearchRounded from '@mui/icons-material/SearchRounded';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import { useState } from 'react';

/** Give it a `key` of the current search, so the box follows the address when that changes. */
export default function SearchBar({ value, onSearch, inputRef }) {
  const [text, setText] = useState(value);

  return (
    <Box
      component="form"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(text.trim());
      }}
      sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
    >
      <InputBase
        fullWidth
        value={text}
        onChange={(event) => setText(event.target.value)}
        inputRef={inputRef}
        placeholder="Search users, posts..."
        slotProps={{
          input: { 'aria-label': 'Search users and posts', maxLength: 50, enterKeyHint: 'search' },
        }}
        endAdornment={
          value && (
            <IconButton size="small" onClick={() => onSearch('')} aria-label="Clear search">
              <CloseRounded fontSize="small" />
            </IconButton>
          )
        }
        sx={{ bgcolor: 'background.default', borderRadius: '14px', height: 46, px: 1.75 }}
      />
      <IconButton
        type="submit"
        aria-label="Search"
        sx={{
          width: 46,
          height: 46,
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          '&:hover': { bgcolor: 'primary.dark' },
        }}
      >
        <SearchRounded />
      </IconButton>
    </Box>
  );
}
