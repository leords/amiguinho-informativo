import React from 'react';
import { ArrowsClockwise, SignOut } from '@phosphor-icons/react';
import type { UsuarioLogado } from '../types/dashboard';

interface HeaderProps {
  user: UsuarioLogado;
  loading: boolean;
  lastUpdated: Date | null;
  onRefresh: () => void;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  loading,
  lastUpdated,
  onRefresh,
  onLogout,
}) => {
  const timeStr = lastUpdated
    ? lastUpdated.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    : null;

  return (
    <header className="top-header">
      <div className="top-header-inner">
        <div className="brand-group">
          <div className="brand-badge">
            <img
              src="/logo-sm.png"
              alt="Amiguinho Informativo"
              width={32}
              height={32}
              style={{ objectFit: 'contain', display: 'block' }}
            />
          </div>
          <div className="brand-text">
            <h1 className="brand-title">Amiguinho Informativo</h1>
            <p className="brand-subtitle">
              <span className="status-dot" aria-hidden="true" />
              <span>
                {user.nome} • {user.nivelAcesso}
              </span>
              {timeStr && <span className="tabular-nums">• {timeStr}</span>}
            </p>
          </div>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={onRefresh}
            disabled={loading}
            aria-label="Atualizar dados"
            title="Atualizar dados"
          >
            <ArrowsClockwise
              size={20}
              weight="bold"
              className={loading ? 'spin' : undefined}
              style={{ color: 'var(--orange)' }}
            />
            <span className="btn-label-desktop">Atualizar</span>
          </button>

          <button
            type="button"
            className="btn btn-danger-ghost btn-icon"
            onClick={onLogout}
            aria-label="Sair do sistema"
            title="Sair"
          >
            <SignOut size={20} weight="bold" />
            <span className="btn-label-desktop">Sair</span>
          </button>
        </div>
      </div>
    </header>
  );
};
