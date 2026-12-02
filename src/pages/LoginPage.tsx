import React, { useState } from 'react';
import {
  Eye,
  EyeSlash,
  Gear,
  LockKey,
  SignIn,
  User,
  WarningCircle,
} from '@phosphor-icons/react';
import { useAuth } from '../contexts/AuthContext';
import { getApiBaseUrl, setApiBaseUrl } from '../services/api';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showServerConfig, setShowServerConfig] = useState(false);
  const [apiUrl, setApiUrl] = useState(() => getApiBaseUrl());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!usuario.trim() || !senha) {
      setError('Informe usuário e senha para acessar.');
      return;
    }

    if (showServerConfig) {
      setApiBaseUrl(apiUrl);
    }

    setLoading(true);
    try {
      await login(usuario, senha);
    } catch (err: unknown) {
      const anyErr = err as {
        response?: { data?: { message?: string; error?: string }; status?: number };
        message?: string;
      };
      const serverMsg =
        anyErr.response?.data?.message ||
        anyErr.response?.data?.error ||
        (anyErr.response?.status === 401
          ? 'Usuário ou senha inválidos.'
          : anyErr.message || 'Não foi possível conectar ao servidor.');
      setError(serverMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <img
            src="/logo.png"
            alt="Amiguinho Informativo"
            width={54}
            height={54}
            style={{ objectFit: 'contain', display: 'block' }}
          />
        </div>

        <h1
          style={{
            margin: '0 0 4px',
            fontSize: '1.3rem',
            fontWeight: 800,
            textAlign: 'center',
            color: 'var(--gray-900)',
            letterSpacing: '-0.02em',
          }}
        >
          Amiguinho Informativo
        </h1>
        <p
          style={{
            margin: '0 0 22px',
            fontSize: '0.84rem',
            color: 'var(--gray-500)',
            textAlign: 'center',
          }}
        >
          Amigão Distribuidora de Bebidas
        </p>

        {error && (
          <div className="alert-banner alert-error" role="alert">
            <WarningCircle size={20} weight="bold" style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="field-group">
            <label htmlFor="login-usuario" className="field-label">
              Usuário
            </label>
            <div style={{ position: 'relative' }}>
              <User
                size={18}
                weight="bold"
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--gray-500)',
                  pointerEvents: 'none',
                }}
              />
              <input
                id="login-usuario"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                className="input-control"
                style={{ paddingLeft: 38 }}
                placeholder="Digite seu usuário"
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="login-senha" className="field-label">
              Senha
            </label>
            <div style={{ position: 'relative' }}>
              <LockKey
                size={18}
                weight="bold"
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--gray-500)',
                  pointerEvents: 'none',
                }}
              />
              <input
                id="login-senha"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                className="input-control"
                style={{ paddingLeft: 38, paddingRight: 46 }}
                placeholder="Digite sua senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                disabled={loading}
              />
              <button
                type="button"
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                onClick={() => setShowPassword((prev) => !prev)}
                style={{
                  position: 'absolute',
                  right: 2,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--gray-500)',
                  width: 42,
                  minHeight: 42,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                {showPassword ? <EyeSlash size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%', marginTop: 4, fontSize: '0.95rem' }}
          >
            <SignIn size={20} weight="bold" />
            {loading ? 'Entrando...' : 'Entrar no Painel'}
          </button>
        </form>

        <div style={{ marginTop: 18, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setShowServerConfig((prev) => !prev)}
            style={{
              width: '100%',
              fontSize: '0.8rem',
              color: 'var(--gray-700)',
              justifyContent: 'space-between',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Gear size={17} weight="duotone" />
              Servidor da API Central
            </span>
            <span style={{ fontSize: '0.72rem', color: 'var(--gray-500)' }}>
              {showServerConfig ? 'Ocultar' : 'Configurar'}
            </span>
          </button>

          {showServerConfig && (
            <div className="field-group" style={{ marginTop: 10 }}>
              <label htmlFor="api-url" className="field-label">
                URL Base (`node-amiguinho-central`)
              </label>
              <input
                id="api-url"
                type="text"
                className="input-control"
                placeholder="/api-proxy ou https://..."
                value={apiUrl}
                onChange={(e) => {
                  setApiUrl(e.target.value);
                  setApiBaseUrl(e.target.value);
                }}
              />
              <span style={{ fontSize: '0.72rem', color: 'var(--gray-500)' }}>
                No túnel HTTPS, use <code>/api-proxy</code> para conectar direto na API local do PC.
              </span>
              <button
                type="button"
                className="btn btn-ghost"
                style={{ fontSize: '0.78rem', marginTop: 4 }}
                onClick={() => {
                  setApiBaseUrl('');
                  const next = getApiBaseUrl();
                  setApiUrl(next);
                }}
              >
                Usar conexão automática ({getApiBaseUrl()})
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
