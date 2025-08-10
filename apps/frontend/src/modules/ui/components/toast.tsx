import { useEffect, useState } from 'react';
import { X, MessageCircle, User } from 'lucide-react';
import { cn } from '../utils/utils';

export interface ToastProps {
  id: string;
  title: string;
  message: string;
  type?: 'message' | 'user' | 'channel';
  duration?: number;
  onClose: (id: string) => void;
  onClick?: () => void;
}

export function Toast({ id, title, message, type = 'message', duration = 5000, onClose, onClick }: ToastProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Show toast with a small delay for smooth animation
    const showTimer = setTimeout(() => setIsVisible(true), 100);
    
    // Auto-hide after duration
    const hideTimer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(() => onClose(id), 300); // Wait for fade out animation
    }, duration);

    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, [id, duration, onClose]);

  const getIcon = () => {
    switch (type) {
      case 'user':
        return <User className="h-4 w-4" />;
      case 'channel':
        return <MessageCircle className="h-4 w-4" />;
      default:
        return <MessageCircle className="h-4 w-4" />;
    }
  };

  return (
    <div
      className={cn(
        'flex items-start gap-3 p-4 bg-white border border-gray-200 rounded-lg shadow-lg max-w-sm transition-all duration-300 ease-in-out',
        'transform translate-x-full opacity-0',
        isVisible && 'translate-x-0 opacity-100',
        onClick && 'cursor-pointer hover:bg-gray-50'
      )}
      onClick={onClick}
    >
      <div className="flex-shrink-0 text-blue-500">
        {getIcon()}
      </div>
      
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-medium text-gray-900 truncate">
          {title}
        </h4>
        <p className="text-sm text-gray-600 mt-1 line-clamp-2">
          {message}
        </p>
      </div>
      
      <button
        onClick={() => {
          setIsVisible(false);
          setTimeout(() => onClose(id), 300);
        }}
        className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export interface ToastContainerProps {
  toasts: ToastProps[];
  onClose: (id: string) => void;
}

export function ToastContainer({ toasts, onClose }: ToastContainerProps) {
  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-2">
      {toasts.map((toast) => (
        <Toast key={toast.id} {...toast} onClose={onClose} />
      ))}
    </div>
  );
} 