import {useEffect, useId, useRef, type CSSProperties, type ReactNode} from 'react';
import {X} from 'lucide-react';

let openDialogs = 0;
let previousOverflow = '';

export function Modal({title, children, onClose, wide = false, className = '', style}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    if (openDialogs === 0) {
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    openDialogs++;
    dialog.querySelector<HTMLElement>('[data-modal-autofocus]')?.focus();
    return () => {
      dialog.close();
      openDialogs--;
      if (openDialogs === 0) document.body.style.overflow = previousOverflow;
    };
  }, []);

  return <dialog ref={ref} className={`modal${wide ? ' modal-wide' : ''} ${className}`} style={style}
    aria-labelledby={titleId}
    onCancel={event => {event.preventDefault(); event.stopPropagation(); onClose();}}
    onClick={event => {
      if (event.target !== event.currentTarget) return;
      const bounds = event.currentTarget.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
    }}>
    <div className="modal-heading">
      <h2 id={titleId}>{title}</h2>
      <button className="icon-button" type="button" aria-label="Cerrar ventana" onClick={onClose}><X size={20}/></button>
    </div>
    {children}
  </dialog>;
}
