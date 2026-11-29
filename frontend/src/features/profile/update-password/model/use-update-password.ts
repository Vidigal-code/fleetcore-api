'use client';

import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';

import { authClient, type UpdatePasswordInput } from '@/shared/api/auth-client';

export const useUpdatePasswordMutation = () => {
  const router = useRouter();

  return useMutation({
    mutationFn: (input: UpdatePasswordInput) => authClient.updatePassword(input),
    onSuccess: () => {
      window.dispatchEvent(new Event('auth:logout'));
      router.push('/login?passwordReset=1');
    },
  });
};
