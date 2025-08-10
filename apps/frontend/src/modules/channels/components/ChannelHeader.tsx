import { Hash, Plus } from 'lucide-react';
import { Button } from '../../ui/components/button';

interface ChannelHeaderProps {
  onCreateChannel: () => void;
}

export function ChannelHeader({ onCreateChannel }: ChannelHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center">
          <Hash className="h-6 w-6 mr-2" />
          Channels
        </h1>
        <p className="text-gray-600 mt-1">
          Join public channels to chat with other users
        </p>
      </div>
      <Button 
        onClick={onCreateChannel}
        className="flex items-center space-x-2"
      >
        <Plus className="h-4 w-4" />
        <span>Create Channel</span>
      </Button>
    </div>
  );
} 