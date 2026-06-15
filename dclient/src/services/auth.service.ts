import { api } from './api';
import { useAuthStore } from '../store/auth.store';
import type { AuthTokens } from '../types';

export const authService = {
  async login(email: string, password: string): Promise<AuthTokens> {
    const { data } = await api.post('/auth/login', { email, password });
    const tokens: AuthTokens = data.data;
    useAuthStore.getState().setAuth(tokens.user, tokens.accessToken, tokens.refreshToken);
    return tokens;
  },

  async logout(): Promise<void> {
    try {
      await api.post('/auth/logout');
    } finally {
      useAuthStore.getState().clearAuth();
    }
  },

  async getMe() {
    const { data } = await api.get('/auth/me');
    return data.data;
  },
};