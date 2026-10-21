import { useEffect } from 'react';
import { createPortal } from 'react-dom';

export function ModalPortal({ children, isOpen }) {
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(children, document.body);
}
