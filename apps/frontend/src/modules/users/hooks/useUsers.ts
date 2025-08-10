import { useState, useEffect } from 'react';
import { useUser } from '../../core/contexts/UserContext';
import { apiService } from '../../core/services/api';
import type { ApiUser } from '../../core/types';

export function useUsers() {
  const { user: currentUser } = useUser();
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [startConversationLoading, setStartConversationLoading] = useState<Record<string, boolean>>({});

  const loadUsers = async () => {
    try {
      const response = await apiService.getUsers();
      // Filter out current user from the list
      const filteredUsers = response.users.filter(u => u.id !== currentUser?.id);
      setUsers(filteredUsers);
    } catch (error) {
      console.error('Failed to load users:', error);
    } finally {
      setLoading(false);
    }
  };

  const setUserLoading = (userId: string, isLoading: boolean) => {
    setStartConversationLoading(prev => ({
      ...prev,
      [userId]: isLoading
    }));
  };

  useEffect(() => {
    loadUsers();
  }, [currentUser?.id]);

  return {
    users,
    loading,
    startConversationLoading,
    setUserLoading,
    loadUsers
  };
} 