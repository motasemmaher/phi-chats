import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../../core/contexts/UserContext';
import { channelsService } from '../services/channels.service';
import type { ApiConversation } from '../../core/types';

interface CreateChannelData {
  name: string;
  description?: string;
}

export function useChannels() {
  const navigate = useNavigate();
  const { user: currentUser } = useUser();
  const [channels, setChannels] = useState<ApiConversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [joiningChannel, setJoiningChannel] = useState<Record<string, boolean>>({});

  // Load channels on mount
  const loadChannels = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const channels = await channelsService.getPublicChannels();
      setChannels(channels);
    } catch (error) {
      console.error('Failed to load channels:', error);
      setError(error instanceof Error ? error.message : 'Failed to load channels. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Create new channel
  const createChannel = useCallback(async (data: CreateChannelData) => {
    if (!currentUser?.id) {
      throw new Error('User not authenticated');
    }

    try {
      const newChannel = await channelsService.createChannel({
        ...data,
        creatorId: currentUser.id,
      });
      
      setChannels(prev => [newChannel, ...prev]);
      return newChannel;
    } catch (error) {
      console.error('Failed to create channel:', error);
      throw error;
    }
  }, [currentUser?.id]);

  // Join channel
  const joinChannel = useCallback(async (channel: ApiConversation) => {
    if (!currentUser?.id) {
      throw new Error('User not authenticated');
    }

    try {
      setJoiningChannel(prev => ({ ...prev, [channel.id]: true }));
      
      // Add user as participant via backend - this handles Twilio sync
      await channelsService.joinChannel({
        conversationId: channel.id,
        userId: currentUser.id,
      });
      
      // Navigate to chat - Twilio connection will automatically connect to conversation
      navigate(`/chat/${channel.twilioSid}`);
    } catch (error) {
      console.error('Failed to join channel:', error);
      // Even if there's an error, try to navigate to the chat
      // The user might already be a participant
      navigate(`/chat/${channel.twilioSid}`);
    } finally {
      setJoiningChannel(prev => {
        const { [channel.id]: _, ...rest } = prev;
        return rest;
      });
    }
  }, [currentUser?.id, navigate]);

  // Check if user is already a participant in a channel
  const isUserParticipant = useCallback((channel: ApiConversation) => {
    return channelsService.isUserParticipant(channel, currentUser?.id || '');
  }, [currentUser?.id]);

  // Refresh channels
  const refreshChannels = useCallback(() => {
    loadChannels();
  }, [loadChannels]);

  // Load channels on mount
  useEffect(() => {
    loadChannels();
  }, []);

  return {
    // State
    channels,
    loading,
    error,
    joiningChannel,
    
    // Actions
    createChannel,
    joinChannel,
    refreshChannels,
    isUserParticipant,
  };
} 