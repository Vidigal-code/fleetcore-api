import { act, renderHook } from '@testing-library/react';
import { useQueryClient } from '@tanstack/react-query';

import { useUpdatePasswordMutation } from '@/features/profile/update-password/model/use-update-password';
import { AppProviders } from '@/processes/app/providers/app-providers';
import { httpClient } from '@/shared/api/http-client';
import { sessionStorage } from '@/shared/lib/token-storage';

const mockPush = jest.fn();
jest.mock('next/navigation', () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock('@/shared/api/http-client', () => ({ httpClient: { post: jest.fn() } }));

it('clears the previous session data after changing the password', async () => {
  sessionStorage.setSession('test-session', {
    id: '44444444-4444-4444-8444-444444444444', name: 'Fleet Admin',
    nickname: 'aivacol', email: 'admin@example.com', roles: ['admin'],
  });
  jest.mocked(httpClient.post).mockResolvedValue({ status: 204 });
  const { result } = renderHook(() => ({
    password: useUpdatePasswordMutation(), queryClient: useQueryClient(),
  }), { wrapper: AppProviders });
  result.current.queryClient.setQueryData(['vehicles'], ['previous-session-data']);

  await act(async () => {
    await result.current.password.mutateAsync({ oldPassword: 'old-secret', newPassword: 'new-secret' });
  });

  expect(result.current.queryClient.getQueryData(['vehicles'])).toBeUndefined();
  expect(sessionStorage.getToken()).toBeNull();
  expect(mockPush).toHaveBeenCalledWith('/login?passwordReset=1');
});
