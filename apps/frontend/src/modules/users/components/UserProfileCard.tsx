import { ApiUser, getInitials } from '../../core';
import { Avatar, AvatarFallback, AvatarImage } from '../../ui';

interface UserProfileCardProps {
  user: ApiUser;
}

export function UserProfileCard({ user }: UserProfileCardProps) {
  return (
    <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
      <h3 className="text-sm font-medium text-blue-900 mb-2">Your Profile</h3>
      <div className="flex items-center space-x-3">
        <Avatar className="h-10 w-10">
          <AvatarImage src={user.avatarUrl} alt={user.friendlyName} />
          <AvatarFallback className="bg-blue-100 text-blue-700">
            {getInitials(user.friendlyName)}
          </AvatarFallback>
        </Avatar>
        <div>
          <p className="font-medium text-blue-900">{user.friendlyName}</p>
          <p className="text-sm text-blue-700">That's you!</p>
        </div>
      </div>
    </div>
  );
} 