/**
 * Auth Provider Component
 * 
 * Wraps the app with Google OAuth provider and checks authentication on mount
 */

'use client';

import { GoogleOAuthProvider } from '@react-oauth/google';
import { useEffect, ReactNode } from 'react';
import { useAuthStore } from '@/lib/authStore';

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const checkAuth = useAuthStore((state) => state.checkAuth);

  // Check authentication on mount (restore session if possible)
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      {children}
    </GoogleOAuthProvider>
  );
}
