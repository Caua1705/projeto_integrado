import { useEffect, useRef } from "react";
import { X } from "lucide-react";

export default function Modal({ titulo, onClose, children, estreito = false }) {
  const caixa = useRef(null);

  useEffect(() => {
    const anterior = document.activeElement;
    caixa.current?.focus();
    const tecla = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("keydown", tecla);
      anterior?.focus?.();
    };
  }, [onClose]);

  return (
    <div
      className="app-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={caixa}
        className={`app-modal${estreito ? " app-modal-narrow" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        tabIndex={-1}
      >
        <div className="app-modal-header">
          <h2>{titulo}</h2>
          <button type="button" className="app-icon-button" aria-label="Fechar" onClick={onClose}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
