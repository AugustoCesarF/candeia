import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { PortalProvider } from './contexts/PortalContext';
import { usePortal } from './hooks/usePortal';
import { AuthProvider } from './contexts/AuthContext';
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
import { AuthPage } from './pages/AuthPage';
import { ProfilePage } from './pages/ProfilePage';
import { CommunityPage } from './pages/CommunityPage';
import { JournalPage } from './pages/JournalPage';
import { JournalArticlePage } from './pages/JournalArticlePage';
import { AdminPage } from './pages/AdminPage';
import { InstallPwaPage } from './pages/InstallPwaPage';
import { NotFoundPage } from './pages/NotFoundPage';

function AppRoutes() {
  const location = useLocation();
  const { portalUnlocked } = usePortal();

  return (
    <Layout>
      <AnimatePresence mode="wait">
        {!portalUnlocked ? (
          /* ESTADO LOCKED: Visitantes públicos acessam apenas / (Portão da Verdade),
             /download e instalação mobile (/instalar).
             A rota privada /admin e /admin/portal permanece acessível exclusivamente para
             contas administrativas autorizadas realizarem o gerenciamento e abertura do portão. */
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<HomePage />} />
            <Route path="/download" element={<DownloadPage />} />
            <Route path="/instalar" element={<InstallPwaPage />} />
            <Route path="/redefinir-senha" element={<AuthPage initialMode="reset" />} />
            <Route path="/admin" element={<AdminPage key="admin-dash" />} />
            <Route path="/admin/portal" element={<AdminPage key="admin-portal" initialTab="portal" />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        ) : (
          /* ESTADO UNLOCKED: Plataforma completa liberada (Lore, Raças, Comunidade, Jornal, Perfis e Admin) */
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
            <Route path="/instalar" element={<InstallPwaPage />} />

            {/* Autenticação & Perfis */}
            <Route path="/entrar" element={<AuthPage initialMode="login" />} />
            <Route path="/cadastro" element={<AuthPage initialMode="register" />} />
            <Route path="/recuperar-senha" element={<AuthPage initialMode="recover" />} />
            <Route path="/redefinir-senha" element={<AuthPage initialMode="reset" />} />
            <Route path="/meu-perfil" element={<ProfilePage />} />
            <Route path="/perfil/:username" element={<ProfilePage />} />

            {/* Comunidade & O Jornal de Candeia */}
            <Route path="/comunidade" element={<CommunityPage />} />
            <Route path="/jornal" element={<JournalPage />} />
            <Route path="/jornal/:slug" element={<JournalArticlePage />} />

            {/* Painel Administrativo Privado */}
            <Route path="/admin" element={<AdminPage key="admin-dash" />} />
            <Route path="/admin/portal" element={<AdminPage key="admin-portal" initialTab="portal" />} />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        )}
      </AnimatePresence>
    </Layout>
  );
}

function App() {
  return (
    <PortalProvider>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </PortalProvider>
  );
}

export default App;
