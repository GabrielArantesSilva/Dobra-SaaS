import { useEffect, useState } from 'react';
import { X, Check, AlertTriangle } from 'lucide-react';
import { cn } from '../utils/cn';

interface ToastProps {
  message: string;
  variant?: 'success' | 'error';
  onClose: () => void;
  duration?: number;
}

const VARIANT_STYLES = {
  success: {
    bg: 'bg-onix',
    iconBg: 'bg-band-ideal/20',
    icon: <Check className="h-3.5 w-3.5 text-band-ideal" />,
  },
  error: {
    bg: 'bg-band-high',
    iconBg: 'bg-white/20',
    icon: <AlertTriangle className="h-3.5 w-3.5 text-white" />,
  },
};

export function Toast({ message, variant = 'success', onClose, duration = 3000 }: ToastProps) {
  const [visible, setVisible] = useState(true);
  const style = VARIANT_STYLES[variant];

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onClose, 300);
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  return (
    <div
      className={cn(
        'fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-3 text-white rounded-xl shadow-lg transition-all duration-300 max-w-[calc(100vw-2rem)]',
        style.bg,
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2 pointer-events-none'
      )}
      role="status"
      aria-live="polite"
    >
      <div className={cn('h-6 w-6 rounded-full flex items-center justify-center flex-shrink-0', style.iconBg)}>
        {style.icon}
      </div>
      <span className="text-sm font-medium">{message}</span>
      <button
        type="button"
        onClick={() => { setVisible(false); setTimeout(onClose, 300); }}
        className="ml-2 p-1 rounded-lg hover:bg-white/10 transition-colors"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

/**
 * Marca uma chave como "mostrada" no sessionStorage para evitar
 * re-show do toast ao recarregar a página.
 */
export function toastKey(key: string): string {
  return `toast_seen_${key}`;
}

export function hasToastBeenSeen(key: string): boolean {
  try {
    return sessionStorage.getItem(toastKey(key)) === '1';
  } catch {
    return false;
  }
}

export function markToastAsSeen(key: string): void {
  try {
    sessionStorage.setItem(toastKey(key), '1');
  } catch {
    // ignore
  }
}
