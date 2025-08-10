import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { useChat } from '../../core/contexts/ChatContext';
import { useUser } from '../../core/contexts/UserContext';

export function useChatPage() {
  const { conversationId } = useParams();
  const { user } = useUser();
  const {
    currentConversation,
    messages,
    isLoading,
    typingParticipants,
    selectConversation,
    isConnected
  } = useChat();

  const [isAtBottom, setIsAtBottom] = useState(true);

  // Load conversation when component mounts or conversationId changes
  useEffect(() => {
    if (conversationId && isConnected) {
      selectConversation(conversationId);
    }
  }, [conversationId, isConnected]);

  // Check if user is at bottom of messages
  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    const atBottom = Math.abs(scrollHeight - clientHeight - scrollTop) < 50;
    setIsAtBottom(atBottom);
  }, []);

  const handleScrollToBottom = useCallback(() => {
    setIsAtBottom(true);
  }, []);

  const getTypingUsers = useCallback(() => {
    return typingParticipants
      .filter(p => p.identity !== user?.identity)
      .map(p => p.identity || 'Someone');
  }, [typingParticipants, user?.identity]);

  return {
    // State
    conversationId,
    currentConversation,
    messages,
    isLoading,
    isAtBottom,
    isConnected,
    
    // Computed values
    typingUsers: getTypingUsers(),
    
    // Actions
    handleScroll,
    handleScrollToBottom,
  };
} 