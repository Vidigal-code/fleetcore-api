import { fireEvent, render, screen } from '@testing-library/react';

import { Modal } from '@/shared/ui/modal';

describe('Modal', () => {
  it('announces its title and description to assistive technology', () => {
    render(
      <Modal open onClose={jest.fn()} title="Editar veículo" description="Atualize os dados da frota.">
        <input aria-label="Placa" />
      </Modal>,
    );

    expect(screen.getByRole('dialog', { name: 'Editar veículo' })).toHaveAccessibleDescription(
      'Atualize os dados da frota.',
    );
  });

  it('provides an accessible name when no title is supplied', () => {
    render(<Modal open onClose={jest.fn()}>Conteúdo</Modal>);

    expect(screen.getByRole('dialog', { name: 'Janela' })).toBeVisible();
  });

  it('prevents backdrop dismissal when the operation must remain open', () => {
    const onClose = jest.fn();
    render(<Modal open onClose={onClose} closeOnBackdrop={false}>Salvando</Modal>);

    fireEvent.click(screen.getByRole('button', { name: 'Fechar janela' }));

    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeVisible();
  });

  it('requests dismissal when the backdrop is enabled', () => {
    const onClose = jest.fn();
    render(<Modal open onClose={onClose}>Conteúdo</Modal>);

    fireEvent.click(screen.getByRole('button', { name: 'Fechar janela' }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('delegates Escape dismissal to the owner so a pending operation can keep the dialog open', () => {
    const onClose = jest.fn();
    render(<Modal open onClose={onClose}>Salvando</Modal>);
    const cancel = new Event('cancel', { cancelable: true });

    fireEvent(screen.getByRole('dialog'), cancel);

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(cancel.defaultPrevented).toBe(true);
    expect(screen.getByRole('dialog')).toBeVisible();
  });
});
