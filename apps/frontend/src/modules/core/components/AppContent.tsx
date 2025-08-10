import { useUser } from '../contexts/UserContext';
import { ProfileSetupPage } from '../pages/ProfileSetupPage';
import { AppLayout } from './AppLayout';

export function AppContent() {
  const { user, isLoggedIn } = useUser();

  // Show profile setup if user is not logged in or doesn't have an identity
  if (!isLoggedIn || !user?.identity) {
    return <ProfileSetupPage />;
  }

  // Show main app layout for authenticated users
  return <AppLayout />;
} 