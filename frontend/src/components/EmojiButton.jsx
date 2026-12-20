import SentimentSatisfiedAltRounded from '@mui/icons-material/SentimentSatisfiedAltRounded';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import Popover from '@mui/material/Popover';
import { useState } from 'react';

const EMOJIS = [...'😀😂😊😍😎🤔😅😢😡🥳😴🤯👍👏🙏💪🙌👀🔥🎉💯🚀💡⭐🌧🍕☕📚💻🎯'];

export default function EmojiButton({ onPick, disabled }) {
  const [anchor, setAnchor] = useState(null);
  return (
    <>
      <IconButton
        color="primary"
        disabled={disabled}
        onClick={(event) => setAnchor(event.currentTarget)}
        aria-label="Add an emoji"
        aria-haspopup="dialog"
      >
        <SentimentSatisfiedAltRounded />
      </IconButton>
      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(6, 44px)', p: 1 }}>
          {EMOJIS.map((emoji) => (
            <ButtonBase
              key={emoji}
              onClick={() => {
                onPick(emoji);
                setAnchor(null);
              }}
              sx={{ height: 44, fontSize: '1.5rem', borderRadius: 1 }}
            >
              {emoji}
            </ButtonBase>
          ))}
        </Box>
      </Popover>
    </>
  );
}
