import { Hash, Users, MessageCircle, Loader2 } from 'lucide-react';
import { Button } from '../../ui/components/button';
import { Avatar, AvatarFallback } from '../../ui/components/avatar';
import type { ApiConversation } from '../../core/types';

interface ChannelCardProps {
  channel: ApiConversation;
  isUserParticipant: boolean;
  isJoining: boolean;
  onJoinChannel: (channel: ApiConversation) => Promise<void>;
}

const formatChannelName = (friendlyName?: string, uniqueName?: string) => {
  return friendlyName || uniqueName || 'Unnamed Channel';
};

export function ChannelCard({ 
  channel, 
  isUserParticipant, 
  isJoining, 
  onJoinChannel 
}: ChannelCardProps) {
  const getChannelDescription = (channel: ApiConversation) => {
    try {
      const attributes = typeof channel.attributes === 'string' 
        ? JSON.parse(channel.attributes) 
        : channel.attributes || {};
      return attributes.description || 'No description';
    } catch (error) {
      console.error('Failed to parse channel attributes:', error);
      return 'No description';
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 hover:shadow-md hover:border-gray-300 transition-all cursor-pointer">
      <div className="p-4">
        <div className="flex items-center space-x-3">
          <Avatar className="h-12 w-12">
            <AvatarFallback className="bg-green-100 text-green-700">
              <Hash className="h-6 w-6" />
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2">
              <h3 className="text-lg font-semibold text-gray-900 truncate">
                {formatChannelName(channel.friendlyName, channel.uniqueName)}
              </h3>
              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                {channel.state.toLowerCase()}
              </span>
            </div>
            <p className="text-sm text-gray-600 truncate">
              {getChannelDescription(channel)}
            </p>
            <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
              <span className="flex items-center">
                <Users className="h-3 w-3 mr-1" />
                Members
              </span>
              <span>
                Created {new Date(channel.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
          
          <div className="flex-shrink-0 space-x-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => onJoinChannel(channel)}
              disabled={isJoining}
            >
              {isJoining ? (
                <Loader2 className="h-4 w-4 mr-1 animate-spin" />
              ) : (
                <>
                  <MessageCircle className="h-4 w-4 mr-1" />
                  {isUserParticipant ? 'Open Chat' : 'Join Chat'}
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
} 