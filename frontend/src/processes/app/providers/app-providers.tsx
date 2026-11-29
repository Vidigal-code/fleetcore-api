'use client';

import type { ReactNode } from 'react';
import { useMemo } from 'react';
import { Provider as ReduxProvider } from 'react-redux';
import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { isAxiosError } from 'axios';

import { appConfig } from '@/shared/config/env';
import { ThemeProvider } from '@/processes/app/providers/theme-provider';
import { store } from '@/processes/app/store/store';
import { AuthHydrator } from '@/processes/auth/ui/auth-hydrator';

interface AppProvidersProps {
  children: ReactNode;
}

const MAX_QUERY_RETRIES = 1;
const SERVER_ERROR_STATUS = 500;
const MILLISECONDS_PER_SECOND = 1000;

const shouldRetryQuery = (failureCount: number, error: unknown): boolean => {
  if (failureCount >= MAX_QUERY_RETRIES || !isAxiosError(error)) return false;
  if (error.code === 'ERR_CANCELED') return false;
  return !error.response || error.response.status >= SERVER_ERROR_STATUS;
};

export const AppProviders = ({ children }: AppProvidersProps) => {
  const queryClient = useMemo(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: appConfig.cacheTtlSeconds * MILLISECONDS_PER_SECOND,
            refetchOnWindowFocus: false,
            retry: shouldRetryQuery,
          },
          mutations: {
            retry: false,
          },
        },
      }),
    [],
  );

  return (
    <ThemeProvider>
      <ReduxProvider store={store}>
        <QueryClientProvider client={queryClient}>
          <AuthHydrator />
          {children}
          <ReactQueryDevtools initialIsOpen={false} />
        </QueryClientProvider>
      </ReduxProvider>
    </ThemeProvider>
  );
};
