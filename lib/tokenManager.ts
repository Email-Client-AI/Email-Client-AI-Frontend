/**
 * Token Manager
 * 
 * Handles token storage with the following strategy:
 * - Access Token: Stored in localStorage (persistent across page refresh)
 * - Refresh Token: Stored in localStorage (persistent across sessions)
 * 
 * Both tokens are stored in localStorage for better UX:
 * 1. Access tokens (1 hour expiration) persist across page refresh
 * 2. Refresh tokens (30 days expiration) persist for long-term sessions
 * 3. Backend validates all tokens and maintains blacklist for revoked tokens
 * 4. Auto-refresh mechanism handles expired access tokens seamlessly
 * 
 * Security considerations:
 * - Always sanitize user input to prevent XSS
 * - Use HTTPS in production
 * - Implement CSRF protection
 * - Backend maintains token blacklist for revoked tokens
 * - Short-lived access tokens limit exposure window
 * 
 * Alternative: HttpOnly cookies would be more secure but require
 * additional backend configuration for cookie-based authentication.
 */

class TokenManager {
  private accessToken: string | null = null;
  private readonly ACCESS_TOKEN_KEY = 'accessToken';
  private readonly REFRESH_TOKEN_KEY = 'refreshToken';

  // ===========================
  // Access Token (localStorage for persistence)
  // ===========================

  setAccessToken(token: string): void {
    this.accessToken = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.ACCESS_TOKEN_KEY, token);
    }
  }

  getAccessToken(): string | null {
    // Return from memory first, fallback to localStorage
    if (this.accessToken) {
      return this.accessToken;
    }
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(this.ACCESS_TOKEN_KEY);
      if (stored) {
        this.accessToken = stored;
        return stored;
      }
    }
    return null;
  }

  clearAccessToken(): void {
    this.accessToken = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem(this.ACCESS_TOKEN_KEY);
    }
  }

  // ===========================
  // Refresh Token (localStorage)
  // ===========================

  setRefreshToken(token: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.REFRESH_TOKEN_KEY, token);
    }
  }

  getRefreshToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(this.REFRESH_TOKEN_KEY);
    }
    return null;
  }

  clearRefreshToken(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(this.REFRESH_TOKEN_KEY);
    }
  }

  // ===========================
  // Token Management
  // ===========================

  setTokens(accessToken: string, refreshToken: string): void {
    this.setAccessToken(accessToken);
    this.setRefreshToken(refreshToken);
  }

  clearTokens(): void {
    this.clearAccessToken();
    this.clearRefreshToken();
  }

  hasValidTokens(): boolean {
    return !!(this.getAccessToken() && this.getRefreshToken());
  }

  /**
   * Check if user has a refresh token (can potentially restore session)
   */
  hasRefreshToken(): boolean {
    return !!this.getRefreshToken();
  }
}

// Export singleton instance
export const tokenManager = new TokenManager();
