import React, { useEffect } from 'react';
import { CloseIcon } from './SwissIcons';

export default function SlideDrawer({ open, onClose, title, subtitle, children }) {
  useEffect(() => {
    if (!open) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111111]/35 flex justify-end"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="w-full max-w-xl h-full bg-[#FAF8F5] border-l-2 border-[#111111] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 px-4 py-3 bg-[#111111] text-[#F4F1EA] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider truncate">
              {title}
            </h3>
            {subtitle && (
              <p className="font-mono text-[11px] text-[#EFECE6]/75 truncate mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel"
            className="shrink-0 p-1.5 border border-[#F4F1EA]/40 hover:bg-[#D9381E] hover:border-[#D9381E] transition-colors"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-4 bg-[#FAF8F5]">
          {children}
        </div>
      </div>
    </div>
  );
}
