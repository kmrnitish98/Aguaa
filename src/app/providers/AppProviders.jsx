import React from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LanguageProvider } from '@/context/LanguageContext';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import ErrorBoundary from '@/components/ui/ErrorBoundary';
import { GOOGLE_CLIENT_ID } from '@/config/env';
import { CACHE } from '@/constants/limits';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: CACHE.PUBLIC_BIODATAS_STALE_MS,
      gcTime: CACHE.GC_TIME_MS,
      retry: 1,
    },
  },
});

export default function AppProviders({ children }) {
  return (
    <ErrorBoundary level="app">
      <QueryClientProvider client={queryClient}>
        <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
          <AuthProvider>
            <ToastProvider>
              <LanguageProvider>{children}</LanguageProvider>
            </ToastProvider>
          </AuthProvider>
        </GoogleOAuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
