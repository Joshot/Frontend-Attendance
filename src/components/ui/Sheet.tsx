import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { useMediaQuery } from '../../hooks/useMediaQuery';

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  maxWidth?: string;
}

export const Sheet: React.FC<SheetProps> = ({
  open,
  onClose,
  title,
  children,
  maxWidth = 'max-w-lg',
}) => {
  const isMobile = useMediaQuery('(max-width: 767px)');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className={`fixed inset-0 z-50 bg-black/35 backdrop-blur-sm flex ${
        isMobile ? 'items-end' : 'items-center justify-center p-4'
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        className={`w-full ${
          isMobile
            ? 'rounded-t-[24px] max-h-[90dvh] pb-safe'
            : `${maxWidth} rounded-card max-h-[88dvh]`
        } bg-surface border border-hairline shadow-float flex flex-col overflow-hidden`}
      >
        {isMobile && (
          <div className="pt-2.5 pb-1 flex justify-center">
            <div className="w-10 h-1 rounded-full bg-ink/15" />
          </div>
        )}
        {title && (
          <div className="px-5 py-4 border-b border-hairline flex items-center justify-between shrink-0">
            <h2 className="text-base font-semibold tracking-[-0.01em] text-ink">
              {title}
            </h2>
            <button
              onClick={onClose}
              aria-label="Tutup"
              className="p-2 rounded-full hover:bg-black/5 text-muted hover:text-ink transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
        <div className="p-5 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
};
