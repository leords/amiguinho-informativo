import axios, { AxiosError } from 'axios';

const DEFAULT_API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export const STORAGE_KEYS = {
  token: 'token',
  idUsuario: 'idUsuario',
  nomeUsuario: 'nomeUsuario',
  nivelAcesso: 'nivelAcesso',
  usuarioLogin: 'usuarioLogin',
  apiBaseUrl: 'apiBaseUrl',
} as const;

export function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
      return null;
    }
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const json = decodeURIComponent(
      atob(padded)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const parsed = JSON.parse(json);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export function isValidJwtToken(token: string | null | undefined): boolean {
  if (!token || typeof token !== 'string') return false;
  const payload = decodeJwtPayload(token.trim());
  if (!payload) return false;

  if (typeof payload.exp === 'number') {
    const nowSec = Math.floor(Date.now() / 1000);
    if (payload.exp <= nowSec) {
      return false;
    }
  }
  return true;
}

export function getApiBaseUrl(): string {
  const isHttpsPage =
    typeof window !== 'undefined' && window.location.protocol === 'https:';
  const custom = localStorage.getItem(STORAGE_KEYS.apiBaseUrl)?.trim();

  if (custom) {
    if (isHttpsPage && custom.startsWith('http://')) {
      return '/api-proxy';
    }
    if (custom === '/api-proxy' || /^https?:\/\/.+/i.test(custom)) {
      return custom;
    }
  }

  if (isHttpsPage && DEFAULT_API_URL.startsWith('http://')) {
    return '/api-proxy';
  }

  return DEFAULT_API_URL;
}

export function setApiBaseUrl(url: string): void {
  const normalized = url.trim().replace(/\/+$/, '');
  if (!normalized) {
    localStorage.removeItem(STORAGE_KEYS.apiBaseUrl);
    return;
  }
  if (normalized === '/api-proxy' || /^https?:\/\/.+/i.test(normalized)) {
    localStorage.setItem(STORAGE_KEYS.apiBaseUrl, normalized);
  }
}

export function clearSessionStorage(): void {
  localStorage.removeItem(STORAGE_KEYS.token);
  localStorage.removeItem(STORAGE_KEYS.idUsuario);
  localStorage.removeItem(STORAGE_KEYS.nomeUsuario);
  localStorage.removeItem(STORAGE_KEYS.nivelAcesso);
  localStorage.removeItem(STORAGE_KEYS.usuarioLogin);
}

let onUnauthorizedCallback: (() => void) | null = null;

export function registerUnauthorizedHandler(handler: () => void): void {
  onUnauthorizedCallback = handler;
}

function isLoginEndpoint(url?: string): boolean {
  if (!url) return false;
  const cleanPath = url.split('?')[0].replace(/\/+$/, '');
  return cleanPath === '/login' || cleanPath.endsWith('/login');
}

export const api = axios.create({
  timeout: 25000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  config.baseURL = getApiBaseUrl();

  if (isLoginEndpoint(config.url)) {
    return config;
  }

  const token = localStorage.getItem(STORAGE_KEYS.token);
  if (!isValidJwtToken(token)) {
    clearSessionStorage();
    if (onUnauthorizedCallback) {
      onUnauthorizedCallback();
    }
    return Promise.reject(new axios.Cancel('Sessão ausente ou expirada.'));
  }

  config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status;
    const isLogin = isLoginEndpoint(error.config?.url);

    if ((status === 401 || status === 403) && !isLogin) {
      clearSessionStorage();
      if (onUnauthorizedCallback) {
        onUnauthorizedCallback();
      } else if (window.location.pathname !== '/login') {
        window.location.replace('/login');
      }
    }
    return Promise.reject(error);
  }
);
