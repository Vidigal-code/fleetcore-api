'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

import { cn } from '@/shared/lib/utils';

export type ModalSize = 'sm' | 'md' | 'lg';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: ModalSize;
  closeOnBackdrop?: boolean;
}

const SIZE_CLASS: Record<ModalSize, string> = {
  sm: 'sm:max-w-sm',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
};

export const Modal = ({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  closeOnBackdrop = true,
}: ModalProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    const previousFocus = document.activeElement;
    dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus();
      }
    };
  }, [open]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby={title ? titleId : undefined}
      aria-label={title ? undefined : 'Janela'}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none items-end justify-center overflow-y-auto border-0 bg-background/70 p-0 backdrop-blur-sm backdrop:bg-transparent open:flex sm:items-center sm:p-6"
    >
      <div
        className={cn(
          'relative z-10 flex w-full max-h-[100dvh] flex-col gap-5 overflow-y-auto border border-border/60 bg-surface/95 p-6 shadow-elevated backdrop-blur-xl',
          'rounded-t-3xl sm:max-h-[90vh] sm:rounded-3xl',
          SIZE_CLASS[size],
        )}
      >
        <button
          type="button"
          aria-label="Fechar"
          onClick={onClose}
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-border/60 text-muted transition-colors duration-base hover:border-accent/60 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          <X className="h-4 w-4" />
        </button>

        {title || description ? (
          <div className="flex flex-col gap-1 pr-14 text-center sm:text-left">
            {title ? (
              <h2 id={titleId} className="text-lg font-semibold text-foreground sm:text-xl">{title}</h2>
            ) : null}
            {description ? <p id={descriptionId} className="text-sm text-muted">{description}</p> : null}
          </div>
        ) : null}

        <div className="flex flex-col gap-4">{children}</div>

        {footer ? (
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
            {footer}
          </div>
        ) : null}
      </div>
      <button
        type="button"
        aria-label="Fechar janela"
        tabIndex={-1}
        disabled={!closeOnBackdrop}
        onClick={onClose}
        className="absolute inset-0 z-0 cursor-default"
      />
    </dialog>,
    document.body,
  );
};
