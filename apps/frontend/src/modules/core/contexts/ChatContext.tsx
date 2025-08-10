import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useUser } from './UserContext';
import { twilioService } from '../../chat/services/twilio';
import type { ChatConversation, ChatMessage, ChatParticipant } from '../../chat/types';
import { apiService } from '../services/api';
import { useToast } from '../../ui/contexts/ToastContext';
import { useNavigate } from 'react-router-dom';

interface ChatContextType {
  conversations: ChatConversation[];
  currentConversation: ChatConversation | null;
  messages: ChatMessage[];
  isConnected: boolean;
  isLoading: boolean;
  typingParticipants: ChatParticipant[];
  
  // Actions
  selectConversation: (conversationSid: string) => Promise<void>;
  sendMessage: (body: string, media?: File[]) => Promise<void>;
  joinConversation: (conversationSid: string) => Promise<void>;
  setTyping: () => Promise<void>;
  refreshConversations: () => Promise<void>;
  disconnect: () => Promise<void>;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const { user } = useUser();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [currentConversation, setCurrentConversation] = useState<ChatConversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [typingParticipants, setTypingParticipants] = useState<ChatParticipant[]>([]);
  const initializingRef = useRef(false);
  const lastInitializedIdentity = useRef<string | null>(null);
  const refreshTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastNotificationRef = useRef<Record<string, number>>({}); // Track last notification time per conversation

  // Helper function to show notification with spam prevention
  const showNotification = useCallback((conversation: ChatConversation, message: ChatMessage) => {
    const now = Date.now();
    const lastNotification = lastNotificationRef.current[conversation.sid] || 0;
    const timeSinceLastNotification = now - lastNotification;
    
    // Prevent showing notifications more frequently than every 3 seconds per conversation
    if (timeSinceLastNotification < 3000) {
      return;
    }
    
    const conversationName = conversation.friendlyName || conversation.uniqueName || 'Unknown';
    const messagePreview = message.body || (message.media && message.media.length > 0 ? '📎 Media' : 'Message');
    
    showToast({
      title: conversationName,
      message: `${message.author}: ${messagePreview}`,
      type: conversation.uniqueName ? 'channel' : 'user',
      duration: 5000,
      onClick: () => {
        // Navigate to the conversation
        navigate(`/chat/${conversation.sid}`);
      }
    });
    
    // Update last notification time
    lastNotificationRef.current[conversation.sid] = now;
  }, [showToast, navigate]);



  // Initialize chat when user is available - only depends on user identity
  useEffect(() => {
    const currentIdentity = user?.identity;
    
    // Only initialize if identity is new and different from last initialized
    if (!currentIdentity || currentIdentity === lastInitializedIdentity.current) {
      return;
    }
    
    const initialize = async () => {
      if (initializingRef.current) {
        return;
      }
      
      initializingRef.current = true;
      setIsLoading(true);
      
      try {
        await twilioService.initialize(currentIdentity);
        setIsConnected(true);
        lastInitializedIdentity.current = currentIdentity;
        
        // Load conversations directly without calling refreshConversations to avoid re-renders
        try {
          const chatConversations = await twilioService.getConversations();
          setConversations(chatConversations);
          
          // Set up global message listeners for all conversations to show notifications
          for (const conversation of chatConversations) {
            twilioService.onMessageReceived(conversation.sid, (message) => {
              // Only show notification if message is not from current user and not from current conversation
              if (message.author !== currentIdentity && conversation.sid !== currentConversation?.sid) {
                showNotification(conversation, message);
              }
            });
          }
        } catch (error) {
          console.error('❌ Failed to load conversations:', error);
          if (error instanceof Error && error.message.includes('not initialized')) {
            return;
          }
        }
        
      } catch (error) {
        console.error('❌ Failed to initialize chat:', error);
        setIsConnected(false);
        // Don't update lastInitializedIdentity on failure
      } finally {
        setIsLoading(false);
        initializingRef.current = false;
      }
    };

    initialize();
  }, [user?.identity, currentConversation?.sid, showNotification]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Clear any pending refresh timeout
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
      }
      disconnect();
    };
  }, []);

  const refreshConversations = useCallback(async () => {
    
    // Clear any existing timeout
    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current);
    }
    
    // Debounce the refresh to prevent rapid successive calls
    refreshTimeoutRef.current = setTimeout(async () => {
      try {
        const chatConversations = await twilioService.getConversations();
        
        // Only update state if conversations have actually changed
        setConversations(prevConversations => {
          // Simple comparison - if length is different or any conversation SID is different
          if (prevConversations.length !== chatConversations.length) {
            // Set up notification listeners for new conversations
            const newConversations = chatConversations.filter(conv => 
              !prevConversations.find(prev => prev.sid === conv.sid)
            );
            
            newConversations.forEach(conversation => {
              twilioService.onMessageReceived(conversation.sid, (message) => {
                // Only show notification if message is not from current user and not from current conversation
                if (message.author !== user?.identity && conversation.sid !== currentConversation?.sid) {
                  showNotification(conversation, message);
                }
              });
            });
            
            return chatConversations;
          }
          
          const hasChanges = prevConversations.some((prev, index) => 
            prev.sid !== chatConversations[index]?.sid
          );
          
          return hasChanges ? chatConversations : prevConversations;
        });
        
      } catch (error) {
        console.error('❌ Failed to refresh conversations:', error);
        // If error is due to no connection, that's expected - don't log as error
        if (error instanceof Error && error.message.includes('not initialized')) {
          return;
        }
      }
    }, 100); // 100ms debounce
  }, [user?.identity, currentConversation?.sid, showNotification]); // Add dependencies

  const selectConversation = async (conversationSid: string) => {
    setIsLoading(true);
    
    try {
      // Remove listeners for previous conversation
      if (currentConversation) {
        twilioService.removeMessageListener(currentConversation.sid);
        twilioService.removeTypingListener(currentConversation.sid);
      }
      
      setCurrentConversation(null);
      setMessages([]);
      setTypingParticipants([]);
      
      // First, try to get the conversation from local API to get the Twilio SID
      let localConversation = null;
      let twilioSid = null;
      
      try {
        localConversation = await apiService.getChatById(conversationSid);
        twilioSid = localConversation.twilioSid;
      } catch (apiError) {
        console.warn('❌ Failed to get conversation from local API:', apiError);
        // Continue with the original conversationSid as fallback
        twilioSid = conversationSid;
      }
      
      // Try to get conversation from Twilio using the Twilio SID
      let conversation: ChatConversation | null = null;
      try {
        conversation = await twilioService.getConversation(twilioSid);
      } catch (twilioError) {
        console.warn('❌ Failed to get conversation from Twilio, using local data:', twilioError);
        
        // Fallback to local API data
        if (localConversation) {
          
          const localMessages = await apiService.getMessagesByConversation(conversationSid);
          
          // Convert local conversation to ChatConversation format
          conversation = {
            sid: localConversation.id,
            uniqueName: localConversation.uniqueName,
            friendlyName: localConversation.friendlyName,
            attributes: localConversation.attributes ? JSON.parse(localConversation.attributes) : {},
            status: localConversation.state,
            participants: localConversation.participants?.map(p => ({
              sid: p.id,
              identity: p.identity,
              attributes: p.attributes ? JSON.parse(p.attributes) : {},
              isTyping: false
            })) || [],
            messages: localMessages.messages.map(m => ({
              id: m.id,
              body: m.body,
              author: m.author,
              timestamp: new Date(m.createdAt),
              index: m.index,
              media: m.media,
              attributes: m.attributes ? JSON.parse(m.attributes) : {}
            })),
            unreadMessagesCount: 0,
            lastMessage: localMessages.messages.length > 0 ? {
              id: localMessages.messages[0].id,
              body: localMessages.messages[0].body,
              author: localMessages.messages[0].author,
              timestamp: new Date(localMessages.messages[0].createdAt),
              index: localMessages.messages[0].index,
              media: localMessages.messages[0].media,
              attributes: localMessages.messages[0].attributes ? JSON.parse(localMessages.messages[0].attributes) : {}
            } : undefined
          };
          
        } else {
          throw new Error(`Conversation not found. ID: ${conversationSid}`);
        }
      }
      
      if (!conversation) {
        console.error('❌ No conversation found after trying both Twilio and local API');
        throw new Error('Conversation not found');
      }
      
      setCurrentConversation(conversation);
      
      // Load messages
      let conversationMessages: ChatMessage[] = [];
      try {
        conversationMessages = await twilioService.getMessages(twilioSid);
      } catch (twilioError) {
        console.warn('❌ Failed to get messages from Twilio, using local messages:', twilioError);
        
        // Use local messages as fallback
        if (localConversation) {
          const localMessages = await apiService.getMessagesByConversation(conversationSid);
          conversationMessages = localMessages.messages.map(m => ({
            id: m.id,
            body: m.body,
            author: m.author,
            timestamp: new Date(m.createdAt),
            index: m.index,
            media: m.media,
            attributes: m.attributes ? JSON.parse(m.attributes) : {}
          }));
        }
      }
      
      setMessages(conversationMessages);
      
      // Set up message listener for this conversation
      twilioService.onMessageReceived(twilioSid, (message) => {
        setMessages(prev => [...prev, message]);
      });
      
      // Set up typing listener for this conversation
      twilioService.onTypingChanged(twilioSid, (participant) => {
        setTypingParticipants(prev => {
          // Remove the participant if they're not typing
          if (!participant.isTyping) {
            return prev.filter(p => p.sid !== participant.sid);
          }
          
          // Add or update the participant if they are typing
          const existingIndex = prev.findIndex(p => p.sid === participant.sid);
          if (existingIndex >= 0) {
            const updated = [...prev];
            updated[existingIndex] = participant;
            return updated;
          } else {
            return [...prev, participant];
          }
        });
      });
      
    } catch (error) {
      console.error('❌ Failed to select conversation:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = useCallback(async (body: string, media?: File[]) => {
    if (!currentConversation) return;
    
    try {
      // Try to send via Twilio first
      await twilioService.sendMessage(currentConversation.sid, body, media);
      // Message will be added via the real-time listener
    } catch (error) {
      console.error('Failed to send message via Twilio, trying local API:', error);
      
      // Fallback to local API
      try {
        // Get the current user's participant ID for this conversation
        const participant = currentConversation.participants.find((p: ChatParticipant) => 
          p.identity === user?.identity
        );
        
        if (!participant) {
          throw new Error('User not found as participant in conversation');
        }
        
        // Send message via local API
        const message = await apiService.sendMessage({
          body,
          conversationId: currentConversation.sid,
          participantId: participant.sid,
          attributes: '{}',
          media: media ? media.map(f => ({ name: f.name, type: f.type })) : undefined
        });
        
        // Add message to local state
        setMessages(prev => [...prev, {
          id: message.id,
          body: message.body,
          author: message.author,
          timestamp: new Date(message.createdAt),
          index: message.index,
          media: message.media,
          attributes: message.attributes
        }]);
        
      } catch (apiError) {
        console.error('Failed to send message via local API:', apiError);
        throw apiError;
      }
    }
  }, [currentConversation, user?.identity]);

  const joinConversation = useCallback(async (conversationSid: string) => {
    if (!isConnected) return;
    
    try {
      // First get the conversation from local API to get the Twilio SID
      const localConversation = await apiService.getChatById(conversationSid);
      const twilioSid = localConversation.twilioSid;
      
      if (!twilioSid || twilioSid.startsWith('CH_')) {
        console.warn('No valid Twilio SID available for joining conversation');
        return;
      }
      
      await twilioService.joinConversation(twilioSid);
      // Refresh conversations to include the newly joined one
      const chatConversations = await twilioService.getConversations();
      setConversations(chatConversations);
    } catch (error) {
      console.error('Failed to join conversation:', error);
      throw error;
    }
  }, [isConnected]);

  const setTyping = useCallback(async () => {
    if (!currentConversation) return;
    
    try {
      await twilioService.setTyping(currentConversation.sid);
    } catch (error) {
      console.error('Failed to set typing indicator:', error);
    }
  }, [currentConversation]);

  const disconnect = useCallback(async () => {
    try {
      // Clear any pending refresh timeout
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
      }
      
      // Remove listeners for current conversation
      if (currentConversation) {
        twilioService.removeMessageListener(currentConversation.sid);
        twilioService.removeTypingListener(currentConversation.sid);
      }
      
      await twilioService.disconnect();
      setIsConnected(false);
      setConversations([]);
      setCurrentConversation(null);
      setMessages([]);
      setTypingParticipants([]);
    } catch (error) {
      console.error('Failed to disconnect:', error);
    }
  }, [currentConversation]);

  return (
    <ChatContext.Provider
      value={{
        conversations,
        currentConversation,
        messages,
        isConnected,
        isLoading,
        typingParticipants,
        selectConversation,
        sendMessage,
        joinConversation,
        setTyping,
        refreshConversations,
        disconnect,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
} 