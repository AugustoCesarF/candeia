import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Layout } from './components/layout/Layout';
import { HomePage } from './pages/HomePage';
import { LorePage } from './pages/LorePage';
import { EncyclopediaPage } from './pages/EncyclopediaPage';
import { RacesPage } from './pages/RacesPage';
import { RaceDetailPage } from './pages/RaceDetailPage';
import { DownloadPage } from './pages/DownloadPage';
import { NotFoundPage } from './pages/NotFoundPage';

function App() {
  const location = useLocation();

  return (
    <Layout>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<HomePage />} />
          <Route path="/lore" element={<LorePage />} />
          <Route path="/enciclopedia" element={<EncyclopediaPage />} />
          <Route path="/enciclopedia/racas" element={<Navigate to="/racas" replace />} />
          <Route path="/racas" element={<RacesPage />} />
          <Route path="/racas/:slug" element={<RaceDetailPage />} />
          <Route path="/download" element={<DownloadPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AnimatePresence>
    </Layout>
  );
}

export default App;
