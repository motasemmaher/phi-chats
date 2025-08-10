import { MessageInput } from '../components/MessageInput';
import {
  ChatHeader,
  MessagesArea,
  EmptyChatState,
  LoadingState,
  ConversationNotFound,
  TypingIndicator
} from '../components';
import { useChatPage } from '../hooks';

export function ChatPage() {
  const {
    conversationId,
    currentConversation,
    messages,
    isLoading,
    isAtBottom,
    isConnected,
    typingUsers,
    handleScroll,
    handleScrollToBottom,
  } = useChatPage();

  if (!conversationId) {
    return <EmptyChatState />;
  }

  if (isLoading) {
    return <LoadingState />;
  }

  if (!currentConversation) {
    return <ConversationNotFound />;
  }

  return (
    <div className="flex flex-col h-full bg-background overflow-auto">
      <ChatHeader conversation={currentConversation} />

      <MessagesArea
        messages={messages}
        isAtBottom={isAtBottom}
        onScroll={handleScroll}
        onScrollToBottom={handleScrollToBottom}
      />

      <TypingIndicator typingUsers={typingUsers} />


      <MessageInput
        disabled={!isConnected}
        placeholder={`Message ${currentConversation.friendlyName || currentConversation.uniqueName || 'Chat'}...`}
      />
    </div>
  );
} 