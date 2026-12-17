import { useContext } from 'react';
import { ToastContext } from '@/context/contexts';

/** Hook — use inside any component to fire toasts */
export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within <ToastProvider>');
  return ctx.toast;
};

/** Internal hook used by ToastContainer */
export const useToasts = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToasts must be used within <ToastProvider>');
  return { toasts: ctx.toasts, dismiss: ctx.dismiss };
};
