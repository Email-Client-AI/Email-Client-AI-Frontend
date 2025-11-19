// ===========================
// Authentication Types
// ===========================

export interface User {
  id: string;
  email: string;
  name: string;
  googleId?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
}

export interface GoogleLoginRequest {
  googleToken: string;
}

export interface AuthenticationResponse {
  code: number;
  message: string;
  data: {
    accessToken: string;
    refreshToken: string;
    user: User;
  };
}

export interface IntrospectResponse {
  code: number;
  message: string;
  data: {
    valid: boolean;
  };
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface LogoutRequest {
  token: string;
}

// ===========================
// Email Dashboard Types
// ===========================

export interface Mailbox {
  id: string;
  name: string;
  unreadCount: number;
  icon?: string;
}

export interface Email {
  id: string;
  fromAddress: string;
  toAddress: string;
  ccAddress?: string;
  subject: string;
  preview: string;
  body: string;
  timestamp: string;
  isStarred: boolean;
  isRead: boolean;
}

export interface EmailListResponse {
  code: number;
  message: string;
  data: {
    content: Email[];
    page: {
      currentPage: number;
      totalPages: number;
      totalElements: number;
      size: number;
    };
  };
}

export interface EmailDetailResponse {
  code: number;
  message: string;
  data: Email;
}

export interface MailboxListResponse {
  code: number;
  message: string;
  data: Mailbox[];
}

// ===========================
// API Error Types
// ===========================

export interface ApiError {
  code: number;
  message: string;
}
