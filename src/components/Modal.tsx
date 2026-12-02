import { useEffect, useId, useRef, type ReactNode } from 'react';

interface ModalProps {
  title: string;
  /** Called for Escape, backdrop clicks and the close button. Treat as "Cancel / No". */
  onCancel: () => void;
  children: ReactNode;
  footer: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'default' | 'danger';
}

/**
 * Accessible modal built on the native <dialog> element (focus trapping, Escape
 * and inert background come from the browser). Mount it to open it; unmount to close.
 * Put `data-autofocus` on the element that should receive focus first.
 */
export function Modal({ title, onCancel, children, footer, size = 'md', tone = 'default' }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const onCancelRef = useRef(onCancel);
  onCancelRef.current = onCancel;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    if (!dialog.open) dialog.showModal();
    dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    return () => {
      if (dialog.open) dialog.close();
      previouslyFocused?.focus?.();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className={`modal modal--${size} modal--${tone}`}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onCancelRef.current();
      }}
      onMouseDown={(e) => {
        // A press on the backdrop targets the <dialog> element itself.
        if (e.target === ref.current) onCancelRef.current();
      }}
    >
      <div className="modal__inner">
        <header className="modal__head">
          <h2 id={titleId} className="modal__title">
            {title}
          </h2>
          <button type="button" className="modal__close" aria-label="Close" onClick={() => onCancelRef.current()}>
            ×
          </button>
        </header>
        <div className="modal__body">{children}</div>
        <footer className="modal__footer">{footer}</footer>
      </div>
    </dialog>
  );
}
