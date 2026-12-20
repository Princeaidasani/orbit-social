import Avatar from '@mui/material/Avatar';

// Dark enough for white letters to stay readable
const COLORS = ['#2149c4', '#b3400f', '#1f7a55', '#8a3ab9', '#b0305f', '#0f6f8c', '#7a5a00'];

/** Initial of the username on a colour that is always the same for that person. */
export default function UserAvatar({ username, size = 42 }) {
  const sum = [...username].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return (
    <Avatar
      aria-hidden
      sx={{
        width: size,
        height: size,
        fontSize: size * 0.45,
        fontWeight: 700,
        bgcolor: COLORS[sum % COLORS.length],
        color: '#fff',
      }}
    >
      {username[0].toUpperCase()}
    </Avatar>
  );
}
