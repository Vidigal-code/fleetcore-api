'use client';

import { useCallback } from 'react';

import { authClient } from '@/shared/api/auth-client';

export const useLogout = () => {
  return useCallback(async () => {
    try {
      await authClient.logout();
    } catch {
      console.warn('Não foi possível encerrar a sessão no servidor.');
    } finally {
      window.dispatchEvent(new Event('auth:logout'));
    }
  }, []);
};
