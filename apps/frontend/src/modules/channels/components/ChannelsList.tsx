import { Hash } from 'lucide-react';
import { Button } from '../../ui/components/button';
import { ChannelCard } from './ChannelCard';
import type { ApiConversation } from '../../core/types';

interface ChannelsListProps {
  channels: ApiConversation[];
  joiningChannel: Record<string, boolean>;
  isUserParticipant: (channel: ApiConversation) => boolean;
  onJoinChannel: (channel: ApiConversation) => Promise<void>;
  onCreateChannel: () => void;
}

export function ChannelsList({ 
  channels, 
  joiningChannel, 
  isUserParticipant, 
  onJoinChannel, 
  onCreateChannel 
}: ChannelsListProps) {
  if (channels.length === 0) {
    return (
      <div className="text-center py-12">
        <Hash className="h-12 w-12 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No channels yet</h3>
        <p className="text-gray-500 mb-6">
          Create the first channel to start conversations with other users.
        </p>
        <Button onClick={onCreateChannel}>
          Create First Channel
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {channels.map((channel) => (
        <ChannelCard
          key={channel.id}
          channel={channel}
          isUserParticipant={isUserParticipant(channel)}
          isJoining={joiningChannel[channel.id] || false}
          onJoinChannel={onJoinChannel}
        />
      ))}
    </div>
  );
} 