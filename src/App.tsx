import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { PORTAL_UNLOCKED } from './config/portal';
import { Layout } from './components/layout/Layout';
import { HomePage } from './pages/HomePage';
import { LorePage } from './pages/LorePage';
import { EncyclopediaPage } from './pages/EncyclopediaPage';
import { RacesPage } from './pages/RacesPage';
import { RaceDetailPage } from './pages/RaceDetailPage';
import { DownloadPage } from './pages/DownloadPage';
import { TrailerPage } from './pages/TrailerPage';
import { WorldPage } from './pages/WorldPage';
import { LeadersPage } from './pages/LeadersPage';
import { CommandmentsPage } from './pages/CommandmentsPage';
import { TruthPage } from './pages/TruthPage';
import { MysteriesPage } from './pages/MysteriesPage';
import { RulesPage } from './pages/RulesPage';
import { NotFoundPage } from './pages/NotFoundPage';

function App() {
  const location = useLocation();

  return (
    <Layout>
      <AnimatePresence mode="wait">
        {!PORTAL_UNLOCKED ? (
          /* ESTADO LOCKED: Apenas o Portão da Verdade (/) e Download (/download).
             Qualquer tentativa direta por URL de outras páginas é bloqueada e redirecionada para /. */
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<HomePage />} />
            <Route path="/download" element={<DownloadPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        ) : (
          /* ESTADO UNLOCKED: Navegação completa liberada pelo administrador */
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<HomePage />} />
            <Route path="/trailer" element={<TrailerPage />} />
            <Route path="/lore" element={<LorePage />} />
            <Route path="/historia" element={<Navigate to="/lore" replace />} />
            <Route path="/mundo" element={<WorldPage />} />
            <Route path="/lideres" element={<LeadersPage />} />
            <Route path="/enciclopedia" element={<EncyclopediaPage />} />
            <Route path="/enciclopedia/racas" element={<Navigate to="/racas" replace />} />
            <Route path="/racas" element={<RacesPage />} />
            <Route path="/racas/:slug" element={<RaceDetailPage />} />
            <Route path="/mandamentos" element={<CommandmentsPage />} />
            <Route path="/a-verdade" element={<TruthPage />} />
            <Route path="/misterios" element={<MysteriesPage />} />
            <Route path="/download" element={<DownloadPage />} />
            <Route path="/regras" element={<RulesPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        )}
      </AnimatePresence>
    </Layout>
  );
}

export default App;
