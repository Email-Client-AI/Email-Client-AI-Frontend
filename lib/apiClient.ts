/**
 * API Client with Axios
 * 
 * Features:
 * - Automatic token attachment to requests
 * - Automatic token refresh on 401 Unauthorized
 * - Concurrency handling: Multiple failed requests trigger only ONE refresh
 * - Request queuing while refresh is in progress
 * - Automatic retry of failed requests after refresh
 */

import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { tokenManager } from './tokenManager';
import type { AuthenticationResponse, RefreshTokenRequest } from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

// ===========================
// Request Queue for Concurrency
// ===========================

interface QueuedRequest {
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}

let isRefreshing = false;
let failedRequestsQueue: QueuedRequest[] = [];

/**
 * Process queued requests after token refresh
 */
const processQueue = (error: unknown = null, token: string | null = null) => {
  failedRequestsQueue.forEach((request) => {
    if (error) {
      request.reject(error);
    } else if (token) {
      request.resolve(token);
    }
  });
  failedRequestsQueue = [];
};

// ===========================
// Axios Instance Creation
// ===========================

const createApiClient = (): AxiosInstance => {
  const instance = axios.create({
    baseURL: API_URL,
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // ===========================
  // Request Interceptor
  // ===========================
  instance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      // Attach access token to all requests
      const accessToken = tokenManager.getAccessToken();
      if (accessToken && config.headers) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  // ===========================
  // Response Interceptor
  // ===========================
  instance.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

      // Check if error is 401 Unauthorized and request hasn't been retried yet
      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;

        // If already refreshing, queue this request
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            failedRequestsQueue.push({
              resolve: (token: string) => {
                if (originalRequest.headers) {
                  originalRequest.headers.Authorization = `Bearer ${token}`;
                }
                resolve(instance(originalRequest));
              },
              reject: (err) => {
                reject(err);
              },
            });
          });
        }

        // Start refresh process
        isRefreshing = true;

        try {
          const refreshToken = tokenManager.getRefreshToken();

          if (!refreshToken) {
            throw new Error('No refresh token available');
          }

          // Call refresh endpoint
          const response = await axios.post<AuthenticationResponse>(
            `${API_URL}/auth/refresh`,
            { refreshToken } as RefreshTokenRequest
          );

          const { accessToken, refreshToken: newRefreshToken } = response.data.data;

          // Update tokens
          tokenManager.setTokens(accessToken, newRefreshToken);

          // Process queued requests with new token
          processQueue(null, accessToken);

          // Retry original request
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          }
          return instance(originalRequest);
        } catch (refreshError) {
          // Refresh failed - clear tokens and redirect to login
          processQueue(refreshError, null);
          tokenManager.clearTokens();

          // Redirect to login page
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }

          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      }

      return Promise.reject(error);
    }
  );

  return instance;
};

// ===========================
// Export API Client
// ===========================

export const apiClient = createApiClient();

// ===========================
// Helper: Extract Error Message
// ===========================

export const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || error.message || 'An unexpected error occurred';
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'An unexpected error occurred';
};
