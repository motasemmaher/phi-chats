import { ProfileSetupLayout } from '../components/ProfileSetupLayout';
import { ProfileSetupHeader } from '../components/ProfileSetupHeader';
import { ProfileSetupForm } from '../components/ProfileSetupForm';

export function ProfileSetupPage() {
  return (
    <ProfileSetupLayout>
      <ProfileSetupHeader />
      <ProfileSetupForm />
    </ProfileSetupLayout>
  );
} 