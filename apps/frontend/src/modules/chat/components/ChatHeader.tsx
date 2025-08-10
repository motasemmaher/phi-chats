import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../ui/components/button';
import { Avatar, AvatarFallback, AvatarImage } from '../../ui/components/avatar';
import type { ChatConversation } from '../types';

interface ChatHeaderProps {
  conversation: ChatConversation | null;
}

export function ChatHeader({ conversation }: ChatHeaderProps) {
  const navigate = useNavigate();

  const getConversationTitle = () => {
    if (!conversation) return 'Chat';

    if (conversation.friendlyName) {
      return conversation.friendlyName;
    }

    if (conversation.uniqueName) {
      return conversation.uniqueName.replace(/^dm_/, '').replace(/_/g, ' ');
    }

    return 'Chat';
  };

  const getParticipantCount = () => {
    return conversation?.participants?.length || 0;
  };

  return (
    <div className="flex items-center justify-between p-4 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex items-center space-x-3">
        {/* Back button for mobile */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/channels')}
          className="md:hidden"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>

        {/* Conversation Avatar */}
        <Avatar className="h-10 w-10">
          <AvatarImage src="" alt={getConversationTitle()} />
          <AvatarFallback className="bg-primary/10 text-primary">
            {getConversationTitle().charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>

        {/* Conversation Info */}
        <div>
          <h1 className="font-semibold text-foreground">{getConversationTitle()}</h1>
          <p className="text-sm text-muted-foreground">
            {getParticipantCount()} participant{getParticipantCount() !== 1 ? 's' : ''}
          </p>
        </div>
      </div>
    </div>
  );
} 