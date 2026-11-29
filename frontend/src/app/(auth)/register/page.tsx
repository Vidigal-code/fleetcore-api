import { redirect } from 'next/navigation';

import { ROUTES } from '@/shared/constants/routes';

export default function RegisterPage(): never {
  redirect(ROUTES.login);
}
