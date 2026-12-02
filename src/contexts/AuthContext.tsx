import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  api,
  clearSessionStorage,
  decodeJwtPayload,
  isValidJwtToken,
  registerUnauthorizedHandler,
  STORAGE_KEYS,
} from '../services/api';
import type { LoginResponse, UsuarioLogado } from '../types/dashboard';

const ALLOWED_LEVELS = ['ADMIN', 'GERENTE', 'DIRETOR', 'SUPERVISOR', 'EXTERNO', 'VENDAS'];

interface AuthContextValue {
  user: UsuarioLogado | null;
  token: string | null;
  isAuthenticated: boolean;
  isVerifying: boolean;
  login: (usuario: string, senha: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function isAllowedLevel(nivel?: string | null): boolean {
  if (!nivel) return false;
  return ALLOWED_LEVELS.includes(nivel.trim().toUpperCase());
}

function loadStoredUser(): { user: UsuarioLogado | null; token: string | null } {
  const token = localStorage.getItem(STORAGE_KEYS.token);
  const idStr = localStorage.getItem(STORAGE_KEYS.idUsuario);
  const nome = localStorage.getItem(STORAGE_KEYS.nomeUsuario);
  const nivelAcesso = localStorage.getItem(STORAGE_KEYS.nivelAcesso);
  const usuario = localStorage.getItem(STORAGE_KEYS.usuarioLogin) || nome || '';

  const idNum = Number(idStr);
  if (
    !token ||
    !isValidJwtToken(token) ||
    !Number.isInteger(idNum) ||
    idNum <= 0 ||
    !nome?.trim() ||
    !isAllowedLevel(nivelAcesso)
  ) {
    clearSessionStorage();
    return { user: null, token: null };
  }

  // Cross-check claims inside JWT payload against stored metadata to prevent tampering
  const payload = decodeJwtPayload(token);
  if (payload) {
    if (
      typeof payload.nivelAcesso === 'string' &&
      payload.nivelAcesso.trim().toUpperCase() !== nivelAcesso!.trim().toUpperCase()
    ) {
      clearSessionStorage();
      return { user: null, token: null };
    }
    if (typeof payload.id === 'number' && payload.id !== idNum) {
      clearSessionStorage();
      return { user: null, token: null };
    }
  }

  return {
    token,
    user: {
      id: idNum,
      nome: nome.trim(),
      usuario: usuario.trim(),
      nivelAcesso: nivelAcesso!.trim(),
    },
  };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authState, setAuthState] = useState<{ user: UsuarioLogado | null; token: string | null }>(
    () => loadStoredUser()
  );
  const [isVerifying, setIsVerifying] = useState<boolean>(() => {
    const initial = loadStoredUser();
    return Boolean(initial.token && initial.user);
  });

  const logout = useCallback(() => {
    clearSessionStorage();
    setAuthState({ user: null, token: null });
    setIsVerifying(false);
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      setAuthState({ user: null, token: null });
      setIsVerifying(false);
    });
  }, []);

  // Verify stored token signature with the backend before granting access
  useEffect(() => {
    let active = true;
    if (!authState.token || !authState.user) {
      setIsVerifying(false);
      return;
    }

    const verifySession = async () => {
      try {
        const today = new Date().toISOString().slice(0, 10);
        await api.get('/total-vendas-periodo/balcao', {
          params: { dataInicio: today, dataFim: today },
        });
        if (active) {
          setIsVerifying(false);
        }
      } catch {
        // Any failure (401/403, forged signature, or unreachable backend) blocks entry
        if (active) {
          clearSessionStorage();
          setAuthState({ user: null, token: null });
          setIsVerifying(false);
        }
      }
    };

    void verifySession();
    return () => {
      active = false;
    };
    // Only run on initial mount when a stored token exists
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync logout / detect localStorage tampering across tabs
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (
        e.key === null ||
        e.key === STORAGE_KEYS.token ||
        e.key === STORAGE_KEYS.nivelAcesso ||
        e.key === STORAGE_KEYS.idUsuario
      ) {
        const validated = loadStoredUser();
        if (!validated.token || !validated.user) {
          setAuthState({ user: null, token: null });
          setIsVerifying(false);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Periodically check token expiration
  useEffect(() => {
    if (!authState.token) return;
    const interval = window.setInterval(() => {
      if (!isValidJwtToken(localStorage.getItem(STORAGE_KEYS.token))) {
        logout();
      }
    }, 30000);
    return () => window.clearInterval(interval);
  }, [authState.token, logout]);

  const login = useCallback(async (usuario: string, senha: string) => {
    const response = await api.post<LoginResponse>('/login', {
      usuario: usuario.trim(),
      senha,
    });

    const { token, usuario: userData } = response.data;
    if (!token || !isValidJwtToken(token) || !userData || !userData.id || !userData.nome) {
      clearSessionStorage();
      throw new Error('Resposta de autenticação inválida.');
    }

    if (!isAllowedLevel(userData.nivelAcesso)) {
      clearSessionStorage();
      throw new Error(
        `Acesso negado para o nível "${userData.nivelAcesso}". Apenas usuários autorizados podem acessar o painel executivo.`
      );
    }

    localStorage.setItem(STORAGE_KEYS.token, token);
    localStorage.setItem(STORAGE_KEYS.idUsuario, String(userData.id));
    localStorage.setItem(STORAGE_KEYS.nomeUsuario, userData.nome);
    localStorage.setItem(STORAGE_KEYS.nivelAcesso, userData.nivelAcesso);
    localStorage.setItem(STORAGE_KEYS.usuarioLogin, userData.usuario || userData.nome);

    setIsVerifying(false);
    setAuthState({ token, user: userData });
  }, []);

  const isAuthenticated = Boolean(
    !isVerifying &&
      authState.token &&
      authState.user &&
      isValidJwtToken(authState.token) &&
      isAllowedLevel(authState.user.nivelAcesso)
  );

  return (
    <AuthContext.Provider
      value={{
        user: isAuthenticated ? authState.user : null,
        token: isAuthenticated ? authState.token : null,
        isAuthenticated,
        isVerifying,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth deve ser utilizado dentro de AuthProvider');
  }
  return ctx;
}
