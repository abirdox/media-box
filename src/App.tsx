import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Layouts
import MainLayout from './layouts/MainLayout';

// Pages
import HomePage from './pages/HomePage';
import ImageTools from './pages/ImageTools';
import VideoTools from './pages/VideoTools';
import AudioTools from './pages/AudioTools';
import DocumentTools from './pages/DocumentTools';
import UtilityTools from './pages/UtilityTools';
import NotFound from './pages/NotFound';

function App() {
  return (
    <Router>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path="image-tools" element={<ImageTools />} />
          <Route path="video-tools" element={<VideoTools />} />
          <Route path="audio-tools" element={<AudioTools />} />
          <Route path="document-tools" element={<DocumentTools />} />
          <Route path="utilities" element={<UtilityTools />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;