import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';
import FavoriteBorderRounded from '@mui/icons-material/FavoriteBorderRounded';
import FavoriteRounded from '@mui/icons-material/FavoriteRounded';
import InsertCommentRounded from '@mui/icons-material/InsertCommentRounded';
import ShareOutlined from '@mui/icons-material/ShareOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Collapse from '@mui/material/Collapse';
import IconButton from '@mui/material/IconButton';
import MuiLink from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router';
import { assetUrl } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { usePostActions } from '../hooks/usePostActions.js';
import { compactNumber, likeSummary, timeAgo } from '../utils/format.js';
import Comments from './Comments.jsx';
import UserAvatar from './UserAvatar.jsx';

// Downloaded the first time someone opens one, which keeps the first load small
const ConfirmDialog = lazy(() => import('./ConfirmDialog.jsx'));
const LikesDialog = lazy(() => import('./LikesDialog.jsx'));

const PREVIEW_LENGTH = 320;

/** `expanded` is the full view on the post's own page: whole text, whole image, comments open. */
export default function PostCard({ post, onChange, onDelete, expanded = false }) {
  const { user } = useAuth();
  const { toggleLike, share, remove } = usePostActions(post, { onChange, onDelete });
  const [commentsOpen, setCommentsOpen] = useState(expanded);
  const [dialog, setDialog] = useState(null); // 'likes' or 'delete'
  const isMine = user?.username === post.username;
  const summary = likeSummary(post);

  return (
    <Card component="article" aria-label={`Post by ${post.username}`}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2, pt: 2, pb: 1.25 }}>
        <UserAvatar username={post.username} size={48} />
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <MuiLink
            component={Link}
            to={`/u/${post.username}`}
            variant="subtitle2"
            underline="hover"
            sx={{ color: 'text.primary', display: 'block', width: 'fit-content' }}
          >
            {post.username}
          </MuiLink>
          <MuiLink
            component={Link}
            to={`/post/${post.id}`}
            variant="body2"
            underline="hover"
            title={new Date(post.createdAt).toLocaleString('en-IN')}
            sx={{ color: 'text.secondary' }}
          >
            <time dateTime={post.createdAt}>{timeAgo(post.createdAt, { long: true })}</time>
          </MuiLink>
        </Box>
        {isMine && (
          <IconButton onClick={() => setDialog('delete')} aria-label="Delete post">
            <DeleteOutlineRounded />
          </IconButton>
        )}
      </Box>

      {post.text && <PostText text={post.text} expanded={expanded} />}
      {post.image && <PostImage post={post} expanded={expanded} />}

      {summary && (
        <Button
          onClick={() => setDialog('likes')}
          color="inherit"
          sx={{ mx: 1, mt: 1, px: 1, py: 0.25, color: 'text.secondary', fontWeight: 500, fontSize: '0.9rem' }}
        >
          {summary}
        </Button>
      )}

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          mx: 2,
          mt: 1,
          py: 0.75,
          borderTop: 1,
          borderColor: 'divider',
        }}
      >
        <ActionButton
          onClick={toggleLike}
          icon={post.likedByMe ? <FavoriteRounded /> : <FavoriteBorderRounded />}
          label={`${post.likedByMe ? 'Unlike' : 'Like'}, ${post.likesCount} likes`}
          aria-pressed={post.likedByMe}
          sx={
            post.likedByMe && {
              color: 'like.main',
              '& svg': { animation: 'like-pop 260ms ease-out' },
              '@keyframes like-pop': { '40%': { transform: 'scale(1.35)' } },
            }
          }
        >
          {compactNumber(post.likesCount)}
        </ActionButton>
        <ActionButton
          onClick={() => setCommentsOpen((open) => !open)}
          icon={<InsertCommentRounded />}
          label={`Comments, ${post.commentsCount}`}
          aria-expanded={commentsOpen}
        >
          {compactNumber(post.commentsCount)}
        </ActionButton>
        <ActionButton onClick={share} icon={<ShareOutlined />} label="Share post">
          Share
        </ActionButton>
      </Box>

      {/* Comments are only requested when someone opens them */}
      <Collapse in={commentsOpen} unmountOnExit>
        <Comments post={post} onCount={(commentsCount) => onChange({ commentsCount })} />
      </Collapse>

      <Suspense>
        {dialog === 'likes' && <LikesDialog postId={post.id} onClose={() => setDialog(null)} />}
        {dialog === 'delete' && (
          <ConfirmDialog
            title="Delete this post?"
            text="Its likes and comments will be deleted too. This cannot be undone."
            action="Delete post"
            onConfirm={remove}
            onClose={() => setDialog(null)}
          />
        )}
      </Suspense>
    </Card>
  );
}

function ActionButton({ icon, label, children, sx, ...props }) {
  return (
    <Button
      color="inherit"
      startIcon={icon}
      aria-label={label}
      sx={[
        {
          color: 'text.secondary',
          px: 1.25,
          minWidth: 64,
          fontSize: '1rem',
          fontVariantNumeric: 'tabular-nums',
          '& svg': { fontSize: '26px !important' },
        },
        sx,
      ]}
      {...props}
    >
      {children}
    </Button>
  );
}

function PostText({ text, expanded }) {
  const [open, setOpen] = useState(expanded);
  const isLong = text.length > PREVIEW_LENGTH;
  return (
    <Typography sx={{ px: 2, pb: 1, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
      {open || !isLong ? text : `${text.slice(0, PREVIEW_LENGTH).trimEnd()}… `}
      {isLong && !open && (
        <MuiLink
          component="button"
          type="button"
          onClick={() => setOpen(true)}
          sx={{ font: 'inherit', fontWeight: 600, verticalAlign: 'baseline' }}
        >
          Read more
        </MuiLink>
      )}
    </Typography>
  );
}

function PostImage({ post, expanded }) {
  const { url, width, height } = post.image;
  // The space is reserved before the image arrives, so the feed does not jump while loading.
  // In the feed, tall photos are cropped to 4:5. The post page shows all of it.
  const ratio = expanded ? width / height : Math.max(width / height, 4 / 5);
  const image = (
    <Box
      component="img"
      src={assetUrl(url)}
      alt={`Photo posted by ${post.username}`}
      loading="lazy"
      sx={{
        display: 'block',
        width: '100%',
        aspectRatio: ratio,
        objectFit: 'cover',
        bgcolor: 'background.default',
      }}
    />
  );
  return expanded ? image : <Link to={`/post/${post.id}`}>{image}</Link>;
}
