import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

// Bottom sheet. Stays mounted while animating out; Escape and backdrop close it.
export default function Sheet({ open, onClose, title, t, children }) {
  const [mounted, setMounted] = useState(open);
  const [shown, setShown] = useState(false);
  const panel = useRef(null);

  useEffect(() => {
    if (open) {
      setMounted(true);
      const r = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
      return () => cancelAnimationFrame(r);
    }
    setShown(false);
    const tm = setTimeout(() => setMounted(false), 320);
    return () => clearTimeout(tm);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const k = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', k);
    panel.current?.focus();
    return () => removeEventListener('keydown', k);
  }, [open, onClose]);

  if (!mounted) return null;
  return createPortal(
    <div className={`sheet-wrap ${shown ? 'in' : ''}`} style={t && { '--bg': t.bg, '--ink': t.ink, '--soft': t.soft, '--accent': t.accent }}>
      <div className="backdrop" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={panel}>
        <div className="sheet-h">
          <h3>{title}</h3>
          <button className="ghost-btn" aria-label="Cerrar" onClick={onClose}><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
