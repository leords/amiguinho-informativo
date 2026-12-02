import React from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';

const AppRouter: React.FC = () => {
  const { isAuthenticated, isVerifying } = useAuth();

  if (isVerifying) {
    return (
      <div className="login-page" role="status" aria-live="polite">
        <div className="login-card" style={{ textAlign: 'center', padding: '36px 24px' }}>
          <div className="login-logo">
            <img
              src="/logo.png"
              alt="Amiguinho Informativo"
              width={54}
              height={54}
              style={{ objectFit: 'contain', display: 'block' }}
            />
          </div>
          <p
            style={{
              margin: '12px 0 0',
              fontSize: '0.94rem',
              fontWeight: 600,
              color: 'var(--gray-700)',
            }}
          >
            Verificando sessão...
          </p>
        </div>
      </div>
    );
  }

  return isAuthenticated ? <DashboardPage /> : <LoginPage />;
};

export function App() {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  );
}

export default App;
