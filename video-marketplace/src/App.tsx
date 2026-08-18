import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { VideoProvider } from './context/VideoContext';
import { Layout } from './components/layout/Layout';
import { HomePage } from './pages/HomePage';
import { WatchPage } from './pages/WatchPage';
import { ExplorePage } from './pages/ExplorePage';
import { DashboardPage } from './pages/DashboardPage';
import { ChannelPage } from './pages/ChannelPage';
import { LibraryPage } from './pages/LibraryPage';
import { AuthPage } from './pages/AuthPage';

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <VideoProvider>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="watch/:videoId" element={<WatchPage />} />
              <Route path="explore" element={<ExplorePage />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="channel/:username" element={<ChannelPage />} />
              <Route path="library" element={<LibraryPage />} />
              <Route path="auth" element={<AuthPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </VideoProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
