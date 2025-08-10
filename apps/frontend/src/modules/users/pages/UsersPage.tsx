import { ApiUser } from '../../core';
import { useUser } from '../../core/contexts/UserContext';
import { 
  UsersHeader, 
  UsersList, 
  UserProfileCard, 
  LoadingState 
} from '../components';
import { useUsers, useConversationStarter } from '../hooks';

export function UsersPage() {
  const { user: currentUser } = useUser();
  const { 
    users, 
    loading, 
    startConversationLoading, 
    setUserLoading 
  } = useUsers();
  const { startConversation } = useConversationStarter();

  const handleStartConversation = (user: any) => {
    startConversation(user, setUserLoading);
  };

  if (loading) {
    return <LoadingState />;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <UsersHeader />
      
      <UsersList
        users={users}
        loadingStates={startConversationLoading}
        onStartConversation={handleStartConversation}
      />

      {currentUser && <UserProfileCard user={currentUser as ApiUser} />}
    </div>
  );
} 