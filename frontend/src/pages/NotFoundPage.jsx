import Button from '@mui/material/Button';
import { Link } from 'react-router';
import Message from '../components/Message.jsx';

export default function NotFoundPage() {
  return (
    <Message title="Page not found" text="The link may be old or mistyped.">
      <Button component={Link} to="/" variant="contained">
        Go to the feed
      </Button>
    </Message>
  );
}
