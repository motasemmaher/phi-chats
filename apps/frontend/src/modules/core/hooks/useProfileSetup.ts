import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../contexts/UserContext';
import { apiService } from '../services/api';
import { generateUniqueIdentity } from '../utils';

interface ProfileData {
  name: string;
  profileImage?: string;
}

interface UseProfileSetupReturn {
  loading: boolean;
  handleProfileSubmit: (data: ProfileData) => Promise<void>;
}

export function useProfileSetup(): UseProfileSetupReturn {
  const { setUser } = useUser();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleProfileSubmit = async (data: ProfileData) => {
    try {
      setLoading(true);
      const identity = generateUniqueIdentity();

      const newUser = await apiService.createUser({
        identity,
        friendlyName: data.name,
        avatarUrl: data.profileImage || undefined,
      });

      const user = 'user' in newUser ? newUser.user : newUser;

      setUser({
        id: user.id,
        identity: user.identity,
        friendlyName: user.friendlyName,
        avatarUrl: user.avatarUrl,
        isOnline: user.isOnline,
      });
      
      navigate('/users');

    } catch (error) {
      console.error('Failed to create user:', error);
      alert('Failed to create user profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    handleProfileSubmit,
  };
} 