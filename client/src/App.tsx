import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LobbyPage from './pages/LobbyPage';
import Round1APage from './pages/Round1APage';
import Round1BPage from './pages/Round1BPage';
import RevealPage from './pages/RevealPage';
import Round2Page from './pages/Round2Page';
import Round3Page from './pages/Round3Page';
import SpectatorPage from './pages/SpectatorPage';
import ResultsPage from './pages/ResultsPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminLoginPage from './pages/AdminLoginPage';
import ProtectedRoute from './components/ProtectedRoute';
import VisualEffectsOverlay from './components/VisualEffectsOverlay';
import { useGameStore } from './store/gameStore';

function GameNavigator() {
  const { connect, status, teamId, playerId, characterClass } = useGameStore();
  const navigate = useNavigate();

  useEffect(() => {
    const savedPlayerId = localStorage.getItem('playerId');
    const savedTeamId = localStorage.getItem('teamId');
    const savedTournamentId = localStorage.getItem('tournamentId');
    if (savedPlayerId && savedTeamId && savedTournamentId) {
      connect(savedPlayerId, savedTeamId, savedTournamentId);
    }
  }, [connect]);

  useEffect(() => {
    // Skip navigation logic for admin routes or landing page
    if (window.location.pathname.startsWith('/admin') || window.location.pathname === '/') return;

    if (!teamId) return;

    switch (status) {
      case 'r1a_active':
        if (!window.location.pathname.includes('/game/r1a')) navigate(`/game/r1a/${teamId}/${playerId}`);
        break;
      case 'r1b_active':
      case 'r1b_ended':
        if (!characterClass) {
          if (!window.location.pathname.includes('/game/lobby')) navigate(`/game/lobby/${teamId}`);
          return;
        }
        if (!window.location.pathname.includes('/game/r1b')) navigate(`/game/r1b/${teamId}/${characterClass.toLowerCase()}`);
        break;
      case 'reveal':
        if (!window.location.pathname.includes('/game/reveal')) navigate(`/game/reveal/${teamId}`);
        break;
      case 'r2_active':
        if (!characterClass) {
          if (!window.location.pathname.includes('/game/lobby')) navigate(`/game/lobby/${teamId}`);
          return;
        }
        if (!window.location.pathname.includes('/game/r2')) navigate(`/game/r2/${teamId}/${characterClass.toLowerCase()}`);
        break;
      case 'r3_active':
      case 'r3_ended':
        if (!window.location.pathname.includes('/game/r3')) navigate(`/game/r3/${teamId}/${characterClass?.toLowerCase() || 'warrior'}`);
        break;
      case 'finished':
        if (!window.location.pathname.includes('/game/results')) navigate('/game/results');
        break;
      default:
        // No auto-redirect for lobby or finished
        break;
    }
  }, [status, teamId, navigate, playerId, characterClass]);

  return <VisualEffectsOverlay />;
}

function App() {
  return (
    <Router>
      <GameNavigator />
      <div className="min-h-screen bg-surface-1">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/game/lobby/:teamId" element={<LobbyPage />} />
          <Route path="/game/r1a/:teamId/:player" element={<Round1APage />} />
          <Route path="/game/r1b/:teamId/:role" element={<Round1BPage />} />
          <Route path="/game/reveal/:teamId" element={<RevealPage />} />
          <Route path="/game/r2/:teamId/:role" element={<Round2Page />} />
          <Route path="/game/r3/:teamId/:role" element={<Round3Page />} />
          <Route path="/game/r3/:teamId" element={<Round3Page />} />
          <Route path="/game/results" element={<ResultsPage />} />
          <Route path="/spectator" element={<SpectatorPage />} />
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
          <Route path="/admin/login" element={<AdminLoginPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
