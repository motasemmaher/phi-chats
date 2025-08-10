import { Link } from 'react-router-dom';
import { useUser } from '../contexts/UserContext';
import { getInitials } from '../utils';
import { Avatar, AvatarFallback, AvatarImage } from '../../ui/components/avatar';
import { Button } from '../../ui/components/button';

interface AppHeaderProps {
  className?: string;
}

export function AppHeader({ className = '' }: AppHeaderProps) {
  const { user, logout } = useUser();

  return (
    <header className={`bg-white border-b border-gray-200 sticky top-0 z-10 ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <AppLogo />
          <AppNavigation />
          <UserProfileSection user={user} onLogout={logout} />
        </div>
      </div>
    </header>
  );
}

function AppLogo() {
  return (
    <div className="flex items-center">
      <h1 className="text-xl font-semibold text-gray-900">Phi Chats</h1>
    </div>
  );
}

function AppNavigation() {
  const navigationItems = [
    { to: '/channels', label: 'Channels' },
    { to: '/users', label: 'Users' },
    { to: '/chat', label: 'Chat' },
  ];

  return (
    <nav className="flex items-center space-x-4">
      {navigationItems.map(({ to, label }) => (
        <Link
          key={to}
          to={to}
          className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

interface UserProfileSectionProps {
  user: any;
  onLogout: () => void;
}

function UserProfileSection({ user, onLogout }: UserProfileSectionProps) {
  return (
    <div className="flex items-center space-x-3 border-l border-gray-200 pl-4">
      <UserAvatar user={user} />
      <span className="text-sm font-medium text-gray-900">{user?.friendlyName}</span>
      <LogoutButton onLogout={onLogout} />
    </div>
  );
}

interface UserAvatarProps {
  user: any;
}

function UserAvatar({ user }: UserAvatarProps) {
  return (
    <Avatar className="h-8 w-8 border border-gray-200">
      <AvatarImage src={user?.avatarUrl} alt={user?.friendlyName} />
      <AvatarFallback className="text-sm bg-blue-50 text-blue-700">
        {user?.friendlyName ? getInitials(user.friendlyName) : '?'}
      </AvatarFallback>
    </Avatar>
  );
}

interface LogoutButtonProps {
  onLogout: () => void;
}

function LogoutButton({ onLogout }: LogoutButtonProps) {
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={onLogout}
      className="text-gray-600 hover:text-gray-900 hover:bg-gray-50"
    >
      Logout
    </Button>
  );
} 