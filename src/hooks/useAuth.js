import { useContext } from 'react';
import { AuthContext } from '@/context/contexts';

/**
 * useAuth — reads auth state from AuthContext.
 * Must be used inside <AuthProvider>.
 *
 * @returns {{ currentUser: object|null, loading: boolean, login: Function, logout: Function, isEmailVerified: boolean }}
 */
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx && import.meta.env.DEV) {
    throw new Error('useAuth() must be used inside <AuthProvider>. Check your component tree.');
  }
  return ctx;
};
