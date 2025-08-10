import { useRef, useEffect } from 'react';
import { MessageBubble } from './MessageBubble';
import { Button } from '../../ui/components/button';
import type { ChatMessage } from '../types';

interface MessagesAreaProps {
  messages: ChatMessage[];
  isAtBottom: boolean;
  onScroll: (e: React.UIEvent<HTMLDivElement>) => void;
  onScrollToBottom: () => void;
}

export function MessagesArea({ 
  messages, 
  isAtBottom, 
  onScroll, 
  onScrollToBottom 
}: MessagesAreaProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (isAtBottom && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isAtBottom]);

  const shouldGroupMessage = (index: number) => {
    if (index === 0) return false;

    const currentMessage = messages[index];
    const previousMessage = messages[index - 1];

    if (!currentMessage || !previousMessage) return false;

    // Group if same author and within 5 minutes
    const timeDiff = currentMessage.timestamp.getTime() - previousMessage.timestamp.getTime();
    const isSameAuthor = currentMessage.author === previousMessage.author;
    const isWithinTimeWindow = timeDiff < 5 * 60 * 1000; // 5 minutes

    return isSameAuthor && isWithinTimeWindow;
  };

  return (
    <div
      className="flex-1 overflow-y-auto space-y-2"
      onScroll={onScroll}
    >
      <div className='h-full overflow-y-auto p-4'>
        <div className="max-h-[1px] min-h-[300px]">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="text-4xl mb-4">👋</div>
                <h3 className="font-medium text-foreground mb-1">No messages yet</h3>
                <p className="text-sm text-muted-foreground">Be the first to send a message!</p>
              </div>
            </div>
          ) : (
            <>
              {messages.map((message, index) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  showAvatar={!shouldGroupMessage(index)}
                  isGrouped={shouldGroupMessage(index)}
                />
              ))}
            </>
          )}
          <div ref={messagesEndRef} className='h-4'/>
        </div>
      </div>

      {/* Scroll to bottom button */}
      {!isAtBottom && (
        <div className="absolute bottom-20 right-6 z-50">
          <Button
            size="sm"
            // variant="secondary"
            className="rounded-full shadow-lg"
            onClick={onScrollToBottom}
          >
            ↓
          </Button>
        </div>
      )}
    </div>
  );
} 