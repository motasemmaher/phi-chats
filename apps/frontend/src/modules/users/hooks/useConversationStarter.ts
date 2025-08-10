import { useNavigate } from 'react-router-dom';
import { useUser } from '../../core/contexts/UserContext';
import { useChat } from '../../core/contexts/ChatContext';
import { apiService } from '../../core/services/api';
import type { ApiUser } from '../../core/types';

export function useConversationStarter() {
  const navigate = useNavigate();
  const { user: currentUser } = useUser();
  const { joinConversation, isConnected } = useChat();

  const startConversation = async (user: ApiUser, setUserLoading: (userId: string, isLoading: boolean) => void) => {
    try {
      setUserLoading(user.id, true);
      
      if (!currentUser) {
        alert('Please log in to start a conversation');
        return;
      }

      // Use the new ensure-channel endpoint to create or get existing 1v1 chat
      const result = await apiService.ensureChannelExists(currentUser.id!, user.id);

      if (!result.success) {
        throw new Error(result.error || 'Failed to create channel');
      }

      const conversation = result.chat;

      // Try to join the conversation via Twilio if connected and Twilio SID is available
      if (isConnected && conversation.twilioSid && !conversation.twilioSid.startsWith('CH_')) {
        try {
          await joinConversation(conversation.twilioSid);
        } catch (twilioError) {
          console.warn('❌ Failed to join Twilio conversation, continuing with local chat:', twilioError);
        }
      }

      // Navigate to the chat using the conversation ID (not Twilio SID)
      // This ensures we can load the conversation even if Twilio is not available
      navigate(`/chat/${conversation.twilioSid}`);
    } catch (error) {
      console.error('❌ Failed to start conversation:', error);
      alert('Failed to start conversation. Please try again.');
    } finally {
      setUserLoading(user.id, false);
    }
  };

  return {
    startConversation
  };
} 