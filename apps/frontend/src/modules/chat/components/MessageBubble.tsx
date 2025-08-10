import { format } from 'date-fns';
import { useUser } from '../../core/contexts/UserContext';
import { getInitials } from '../../core/utils';
import { Avatar, AvatarFallback, AvatarImage } from '../../ui/components/avatar';
import type { ChatMessage } from '../types';

interface MessageBubbleProps {
  message: ChatMessage;
  showAvatar?: boolean;
  isGrouped?: boolean;
}

export function MessageBubble({ message, showAvatar = true, isGrouped = false }: MessageBubbleProps) {
  const { user } = useUser();
  const isOwnMessage = message.author === user?.identity;



  const formatTime = (timestamp: Date) => {
    return format(timestamp, 'HH:mm');
  };

  return (
    <div className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} mb-1`}>
      <div className={`flex ${isOwnMessage ? 'flex-row-reverse' : 'flex-row'} items-end space-x-2 max-w-[70%]`}>
        {/* Avatar */}
        {showAvatar && !isOwnMessage && (
          <Avatar className="h-8 w-8 flex-shrink-0">
            <AvatarImage src="" alt={message.author} />
            <AvatarFallback className="text-xs bg-muted text-muted-foreground">
              {message.author ? getInitials(message.author) : '?'}
            </AvatarFallback>
          </Avatar>
        )}
        
        {/* Message Content */}
        <div
          className={`
            relative px-3 py-2 rounded-lg shadow-sm
            ${isOwnMessage 
              ? 'bg-primary text-primary-foreground ml-auto' 
              : 'bg-background border border-border'
            }
            ${isGrouped 
              ? (isOwnMessage ? 'rounded-tr-sm' : 'rounded-tl-sm')
              : ''
            }
          `}
        >
          {/* Author name for group chats */}
          {!isOwnMessage && message.author && !isGrouped && (
            <div className="text-xs font-medium text-primary mb-1">
              {message.author}
            </div>
          )}
          
          {/* Message body */}
          {message.body && (
            <div className="text-sm whitespace-pre-wrap break-words">
              {message.body}
            </div>
          )}
          
          {/* Media attachments */}
          {message.media && message.media.length > 0 && (
            <div className="mt-2 space-y-2">
              {message.media.map((media, index) => (
                <div key={index} className="rounded-md overflow-hidden">
                  {media.contentType?.startsWith('image/') ? (
                    <img
                      src={media.url}
                      alt="Shared image"
                      className="max-w-full h-auto rounded-md"
                    />
                  ) : media.contentType?.startsWith('video/') ? (
                    <video
                      src={media.url}
                      controls
                      className="max-w-full h-auto rounded-md"
                    />
                  ) : (
                    <div className="p-3 bg-muted rounded-md">
                      <div className="text-sm font-medium">{media.filename}</div>
                      <div className="text-xs text-muted-foreground">{media.size} bytes</div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
          
          {/* Timestamp */}
          <div
            className={`
              text-xs mt-1 
              ${isOwnMessage 
                ? 'text-primary-foreground/70' 
                : 'text-muted-foreground'
              }
            `}
          >
            {formatTime(message.timestamp)}
          </div>
          
          {/* Message tail */}
          <div
            className={`
              absolute top-0 w-3 h-3
              ${isOwnMessage 
                ? 'right-0 transform translate-x-1 bg-primary' 
                : 'left-0 transform -translate-x-1 bg-background border-l border-t border-border'
              }
              ${isGrouped ? 'hidden' : 'block'}
            `}
            style={{
              clipPath: isOwnMessage 
                ? 'polygon(0 0, 100% 0, 0 100%)' 
                : 'polygon(100% 0, 100% 100%, 0 0)'
            }}
          />
        </div>
        
        {/* Spacer for own messages to align with other side */}
        {showAvatar && isOwnMessage && (
          <div className="w-8 flex-shrink-0" />
        )}
      </div>
    </div>
  );
} 