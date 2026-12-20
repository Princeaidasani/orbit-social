import AddRounded from '@mui/icons-material/AddRounded';
import Box from '@mui/material/Box';
import Fab from '@mui/material/Fab';
import Typography from '@mui/material/Typography';
import { useEffect, useRef } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import Composer from '../components/Composer.jsx';
import FeedTabs, { SORTS } from '../components/FeedTabs.jsx';
import Message from '../components/Message.jsx';
import PostList from '../components/PostList.jsx';
import SearchBar from '../components/SearchBar.jsx';
import { useRequireAuth } from '../context/AuthContext.jsx';
import { useFeed } from '../hooks/useFeed.js';
import { NAV_SIZE } from '../theme.js';

export default function FeedPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const requireAuth = useRequireAuth();
  const searchInput = useRef(null);
  const composerInput = useRef(null);

  // The filter and the search live in the address, so the back button and shared links keep them
  const [params, setParams] = useSearchParams();
  const sort = SORTS.find(({ value }) => value === params.get('sort'))?.value ?? 'latest';
  const q = params.get('q') ?? '';
  const feed = useFeed({ sort, q });

  function updateAddress(changes) {
    const next = { sort, q, ...changes };
    setParams({ ...(next.q && { q: next.q }), ...(next.sort !== 'latest' && { sort: next.sort }) });
  }

  // Other parts of the app open this page with { focus: 'search' } or { focus: 'composer' }
  useEffect(() => {
    if (!state?.focus) return;
    window.scrollTo({ top: 0 });
    (state.focus === 'search' ? searchInput : composerInput).current?.focus();
    navigate({ search: window.location.search }, { replace: true, state: null });
  }, [state, navigate]);

  function handleCreated(post) {
    if (sort === 'latest') feed.addPost(post);
    else updateAddress({ sort: 'latest' }); // a new post has no likes yet, so show it in All Posts
  }

  return (
    <>
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          bgcolor: 'background.paper',
          mx: { xs: -1.25, sm: 0 },
          px: { xs: 1.5, sm: 2 },
          pt: 1,
          pb: 2,
          borderRadius: { sm: '0 0 24px 24px' },
        }}
      >
        <SearchBar key={q} value={q} onSearch={(term) => updateAddress({ q: term })} inputRef={searchInput} />
        {!q && <Composer onCreated={handleCreated} inputRef={composerInput} />}
      </Box>

      <Box sx={{ display: 'grid', gap: 1.75, gridTemplateColumns: 'minmax(0, 1fr)', pt: 2 }}>
        {q && (
          <Typography variant="h2" sx={{ overflowWrap: 'anywhere' }}>
            Results for “{q}”
          </Typography>
        )}
        <FeedTabs value={sort} onChange={(next) => updateAddress({ sort: next })} />
        <PostList
          feed={feed}
          empty={
            q ? (
              <Message title="Nothing found" text="Try a shorter word, or a username." />
            ) : (
              <Message title="No posts yet" text="Write the first one." />
            )
          }
        />
      </Box>

      <Fab
        color="primary"
        aria-label="New post"
        onClick={() => requireAuth() && navigate('/', { state: { focus: 'composer' } })}
        sx={{
          position: 'fixed',
          right: { xs: 16, md: 32 },
          bottom: { xs: `calc(${NAV_SIZE + 14}px + env(safe-area-inset-bottom))`, md: 32 },
        }}
      >
        <AddRounded sx={{ fontSize: 32 }} />
      </Fab>
    </>
  );
}
