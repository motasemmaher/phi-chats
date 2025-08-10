import { User } from 'lucide-react';

interface ProfileSetupHeaderProps {
  className?: string;
}

export function ProfileSetupHeader({ className = '' }: ProfileSetupHeaderProps) {
  return (
    <div className={`text-center mb-8 ${className}`}>
      <div className="mx-auto w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
        <User className="h-8 w-8 text-blue-600" />
      </div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Set Up Your Profile</h1>
      <p className="text-gray-600">Add your name and profile picture to get started</p>
    </div>
  );
} 