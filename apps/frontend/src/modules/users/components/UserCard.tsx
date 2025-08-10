import { MessageCircle, Clock, Loader2 } from 'lucide-react';
import { ApiUser, formatLastSeen, getInitials } from '../../core';
import { Avatar, Button, AvatarFallback, AvatarImage } from '../../ui';

interface UserCardProps {
  user: ApiUser;
  isLoading: boolean;
  onStartConversation: (user: ApiUser) => void;
}

export function UserCard({ user, isLoading, onStartConversation }: UserCardProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 hover:shadow-md hover:border-gray-300 transition-all">
      <div className="p-4">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <Avatar className="h-12 w-12">
              <AvatarImage src={user.avatarUrl} alt={user.friendlyName} />
              <AvatarFallback className="bg-blue-100 text-blue-700">
                {getInitials(user.friendlyName)}
              </AvatarFallback>
            </Avatar>
            {/* Online status indicator */}
            <div 
              className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white ${
                user.isOnline ? 'bg-green-500' : 'bg-gray-400'
              }`} 
            />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2">
              <h3 className="text-lg font-semibold text-gray-900 truncate">
                {user.friendlyName}
              </h3>
              {user.isOnline && (
                <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded">
                  Online
                </span>
              )}
            </div>
            <p className="text-sm text-gray-600 flex items-center">
              <Clock className="h-3 w-3 mr-1" />
              Last seen {formatLastSeen(user.updatedAt)}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Joined {new Date(user.createdAt).toLocaleDateString()}
            </p>
          </div>

          <div className="flex-shrink-0">
            <Button
              onClick={() => onStartConversation(user)}
              size="sm"
              className="flex items-center space-x-2"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <MessageCircle className="h-4 w-4" />
                  <span>Message</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
} 