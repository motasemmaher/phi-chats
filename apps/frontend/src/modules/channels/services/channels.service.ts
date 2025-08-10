import { apiService } from '../../core/services/api';
import type { ApiConversation } from '../../core/types';

export interface CreateChannelRequest {
  name: string;
  description?: string;
  creatorId: string;
}

export interface JoinChannelRequest {
  conversationId: string;
  userId: string;
}

class ChannelsService {
  /**
   * Get all public conversations/channels
   */
  async getPublicChannels(): Promise<ApiConversation[]> {
    try {
      const response = await apiService.getPublicConversations();
      return response.channels;
    } catch (error) {
      console.error('Failed to fetch public channels:', error);
      throw new Error('Failed to load channels');
    }
  }

  /**
   * Create a new channel
   */
  async createChannel(data: CreateChannelRequest): Promise<ApiConversation> {
    try {
      const uniqueName = data.name.toLowerCase().replace(/[^a-z0-9]/g, '-');
      
      const newChannel = await apiService.createConversation({
        friendlyName: data.name.trim(),
        uniqueName: uniqueName,
        creatorId: data.creatorId,
      });
      
      return newChannel;
    } catch (error) {
      console.error('Failed to create channel:', error);
      throw new Error('Failed to create channel');
    }
  }

  /**
   * Join a channel
   */
  async joinChannel(data: JoinChannelRequest): Promise<void> {
    try {
      await apiService.joinConversation(data.conversationId, data.userId);
    } catch (error) {
      console.error('Failed to join channel:', error);
      throw new Error('Failed to join channel');
    }
  }

  /**
   * Get user's conversations
   */
  async getUserChannels(userId: string): Promise<ApiConversation[]> {
    try {
      const response = await apiService.getUserConversations(userId);
      return response.conversations;
    } catch (error) {
      console.error('Failed to fetch user channels:', error);
      throw new Error('Failed to load your channels');
    }
  }

  /**
   * Check if user is participant in a channel
   */
  isUserParticipant(channel: ApiConversation, userId: string): boolean {
    return channel.participants?.some(participant => 
      participant.userId === userId || participant.user?.id === userId
    ) || false;
  }
}

export const channelsService = new ChannelsService(); 