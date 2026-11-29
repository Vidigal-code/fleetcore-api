import { render, screen } from '@testing-library/react';

import { RecoverAccess } from '@/features/auth/recover/ui/recover-access';

it('directs a locked-out user to the administrator without offering an unavailable email action', () => {
  render(<RecoverAccess />);

  expect(screen.queryByRole('button', { name: 'Enviar instruções' })).not.toBeInTheDocument();
  expect(screen.getByText(/Entre em contato com o administrador/)).toBeVisible();
});
