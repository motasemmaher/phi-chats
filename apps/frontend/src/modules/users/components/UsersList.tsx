import { ApiUser } from '../../core';
import { UserCard } from './UserCard';
import { EmptyUsersState } from './EmptyUsersState';

interface UsersListProps {
  users: ApiUser[];
  loadingStates: Record<string, boolean>;
  onStartConversation: (user: ApiUser) => void;
}

export function UsersList({ users, loadingStates, onStartConversation }: UsersListProps) {
  if (users.length === 0) {
    return <EmptyUsersState />;
  }

  return (
    <div className="space-y-2">
      {users.map((user) => (
        <UserCard
          key={user.id}
          user={user}
          isLoading={loadingStates[user.id] || false}
          onStartConversation={onStartConversation}
        />
      ))}
    </div>
  );
} 