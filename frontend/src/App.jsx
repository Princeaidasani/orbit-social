import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router';
import Layout from './components/Layout.jsx';
import FeedPage from './pages/FeedPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import PostPage from './pages/PostPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';

// Most visits start on the feed, so the form code is only downloaded when it is needed
const AuthPage = lazy(() => import('./pages/AuthPage.jsx'));

export default function App() {
  return (
    <Suspense>
      <Routes>
        {/* The key gives each form its own state when moving between the two */}
        <Route path="/login" element={<AuthPage key="login" mode="login" />} />
        <Route path="/signup" element={<AuthPage key="signup" mode="signup" />} />
        <Route element={<Layout />}>
          <Route index element={<FeedPage />} />
          <Route path="/u/:username" element={<ProfilePage />} />
          <Route path="/post/:id" element={<PostPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
