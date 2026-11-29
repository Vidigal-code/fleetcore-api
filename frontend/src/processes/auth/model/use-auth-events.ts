'use client';

import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import { sessionStorage } from '@/shared/lib/token-storage';
import { useAppDispatch } from '@/processes/app/store/hooks';
import { authActions } from '@/processes/auth/model/auth-slice';

export const useAuthEvents = () => {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  useEffect(() => {
    const handleLogout = () => {
      queryClient.clear();
      sessionStorage.clearSession();
      dispatch(authActions.loggedOut());
    };

    window.addEventListener('auth:logout', handleLogout);
    return () => window.removeEventListener('auth:logout', handleLogout);
  }, [dispatch, queryClient]);
};
