import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthUser } from '../types/models';

interface AuthState {
  isAuthenticated: boolean;
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  login: (user: AuthUser) => void;
  logout: () => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      user: null,
      accessToken: null,
      refreshToken: null,
      login: (user: AuthUser) => set({ isAuthenticated: true, user }),
      logout: () => set({ isAuthenticated: false, user: null, accessToken: null, refreshToken: null }),
      setTokens: (accessToken, refreshToken) => set({ accessToken, refreshToken }),
    }),
    { name: 'floatview-auth' },
  ),
);
