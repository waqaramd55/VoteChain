import { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import VoterDashboard from './pages/VoterDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ElectionsPage from './pages/ElectionsPage';
import ResultsPage from './pages/ResultsPage';
import VerifyVotePage from './pages/VerifyVotePage';
import ManageElectionsPage from './pages/ManageElectionsPage';
import CreateElectionPage from './pages/CreateElectionPage';
import VotersPage from './pages/VotersPage';
import BlockchainPage from './pages/BlockchainPage';
import IntegrityPage from './pages/IntegrityPage';

// Layout
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

function AppContent() {
  const { user, loading } = useAuth();
  const [page, setPage] = useState('dashboard');
  const [showRegister, setShowRegister] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen page-bg grid-bg flex items-center justify-center">
        <div className="text-center">
          <svg className="animate-spin h-10 w-10 mx-auto mb-4" viewBox="0 0 24 24" fill="none"
               style={{ color: '#7c3aed' }}>
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
          </svg>
          <p className="text-slate-400 text-sm">Loading VoteChain...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return showRegister
      ? <RegisterPage onBack={() => setShowRegister(false)} />
      : <LoginPage onShowRegister={() => setShowRegister(true)} />;
  }

  const renderPage = () => {
    if (user.role === 'ADMIN') {
      switch (page) {
        case 'dashboard':        return <AdminDashboard onNavigate={setPage} />;
        case 'manage-elections': return <ManageElectionsPage onNavigate={setPage} />;
        case 'create-election':  return <CreateElectionPage onNavigate={setPage} />;
        case 'voters':           return <VotersPage />;
        case 'results':          return <ResultsPage />;
        case 'blockchain':       return <BlockchainPage />;
        case 'integrity':        return <IntegrityPage />;
        default:                 return <AdminDashboard onNavigate={setPage} />;
      }
    } else {
      switch (page) {
        case 'dashboard':  return <VoterDashboard onNavigate={setPage} />;
        case 'elections':  return <ElectionsPage />;
        case 'results':    return <ResultsPage />;
        case 'verify':     return <VerifyVotePage />;
        default:           return <VoterDashboard onNavigate={setPage} />;
      }
    }
  };

  return (
    <div className="min-h-screen page-bg">
      <Navbar />
      <Sidebar active={page} onNavigate={setPage} />
      <main style={{ marginLeft: '220px', paddingTop: '60px', minHeight: '100vh' }}>
        <div className="p-6">
          {renderPage()}
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'rgba(255,255,255,0.9)',
            color: '#1e293b',
            border: '1px solid rgba(124,58,237,0.15)',
            borderRadius: '10px',
            fontSize: '14px',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 8px 32px rgba(124,58,237,0.12)',
          },
          success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
          error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }}
      />
    </AuthProvider>
  );
}
