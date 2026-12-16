import { create } from 'zustand';
import { User, UserPreferences } from '@festisync/shared';

export const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

interface AuthState {
  token: string | null;
  user: User | null;
  preferences: UserPreferences | null;
  authMode: 'cognito' | 'local-dev' | null;
  hydrated: boolean;
  setSession: (token: string, user: User, authMode?: 'cognito' | 'local-dev') => void;
  setProfile: (user: User, preferences: UserPreferences | null) => void;
  logout: () => void;
  hydrate: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  preferences: null,
  authMode: null,
  hydrated: false,
  setSession: (token, user, authMode = 'local-dev') => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('festisync_token', token);
      localStorage.setItem('festisync_user', JSON.stringify(user));
    }
    set({ token, user, authMode, hydrated: true });
  },
  setProfile: (user, preferences) => set({ user, preferences }),
  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('festisync_token');
      localStorage.removeItem('festisync_user');
    }
    set({ token: null, user: null, preferences: null, authMode: null });
  },
  hydrate: () => {
    if (typeof window === 'undefined') return;
    const token = localStorage.getItem('festisync_token');
    const rawUser = localStorage.getItem('festisync_user');
    let user: User | null = null;
    if (rawUser) {
      try {
        user = JSON.parse(rawUser) as User;
      } catch {
        user = null;
      }
    }
    set({ token, user, hydrated: true });
  },
}));

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token =
    typeof window !== 'undefined' ? localStorage.getItem('festisync_token') : null;
  const headers = new Headers(init.headers || {});
  if (!headers.has('Content-Type') && !(init.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error ? JSON.stringify(data.error) : `Request failed (${res.status})`);
  }
  return data as T;
}
