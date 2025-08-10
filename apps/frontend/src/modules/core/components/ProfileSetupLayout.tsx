import { ReactNode } from 'react';

interface ProfileSetupLayoutProps {
  children: ReactNode;
  className?: string;
}

export function ProfileSetupLayout({ children, className = '' }: ProfileSetupLayoutProps) {
  return (
    <div className={`min-h-screen bg-white flex items-center justify-center p-4 ${className}`}>
      <div className="w-full max-w-md mx-auto">
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-8">
          {children}
        </div>
      </div>
    </div>
  );
} 