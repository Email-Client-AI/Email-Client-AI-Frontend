/**
 * Authentication Service
 * 
 * Handles all authentication-related API calls:
 * - Login with email/password
 * - Login with Google OAuth
 * - Register new user
 * - Logout
 * - Token refresh
 * - Token introspection
 */

import { apiClient } from './apiClient';
import { tokenManager } from './tokenManager';
import type {
  LoginRequest,
  RegisterRequest,
  GoogleLoginRequest,
  AuthenticationResponse,
  IntrospectResponse,
  RefreshTokenRequest,
  LogoutRequest,
} from './types';

export const authService = {
  /**
   * Login with email and password
   */
  async login(credentials: LoginRequest): Promise<AuthenticationResponse> {
    const response = await apiClient.post<AuthenticationResponse>('/auth/login', credentials);
    const { accessToken, refreshToken } = response.data.data;
    tokenManager.setTokens(accessToken, refreshToken);
    return response.data;
  },

  /**
   * Login with Google OAuth token
   */
  async loginWithGoogle(googleToken: string): Promise<AuthenticationResponse> {
    const response = await apiClient.post<AuthenticationResponse>('/auth/google', {
      googleToken,
    } as GoogleLoginRequest);
    const { accessToken, refreshToken } = response.data.data;
    tokenManager.setTokens(accessToken, refreshToken);
    return response.data;
  },

  /**
   * Register new user
   */
  async register(userData: RegisterRequest): Promise<AuthenticationResponse> {
    const response = await apiClient.post<AuthenticationResponse>('/auth/register', userData);
    const { accessToken, refreshToken } = response.data.data;
    tokenManager.setTokens(accessToken, refreshToken);
    return response.data;
  },

  /**
   * Logout user
   */
  async logout(): Promise<void> {
    const token = tokenManager.getAccessToken();
    if (token) {
      try {
        await apiClient.post('/auth/logout', { token } as LogoutRequest);
      } catch (error) {
        console.error('Logout error:', error);
      }
    }
    tokenManager.clearTokens();
  },

  /**
   * Refresh access token
   */
  async refreshToken(): Promise<AuthenticationResponse> {
    const refreshToken = tokenManager.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await apiClient.post<AuthenticationResponse>('/auth/refresh', {
      refreshToken,
    } as RefreshTokenRequest);

    const { accessToken, refreshToken: newRefreshToken } = response.data.data;
    tokenManager.setTokens(accessToken, newRefreshToken);
    return response.data;
  },

  /**
   * Introspect token (validate if token is still valid)
   */
  async introspect(): Promise<boolean> {
    const accessToken = tokenManager.getAccessToken();
    if (!accessToken) {
      return false;
    }

    try {
      const response = await apiClient.post<IntrospectResponse>('/auth/introspect', {
        accessToken,
      });
      return response.data.data.valid;
    } catch {
      return false;
    }
  },

  /**
   * Check if user is authenticated (has valid tokens)
   */
  isAuthenticated(): boolean {
    return tokenManager.hasValidTokens();
  },

  /**
   * Check if user can restore session (has refresh token)
   */
  canRestoreSession(): boolean {
    return tokenManager.hasRefreshToken();
  },
};
