import { Client as ConversationsClient } from '@twilio/conversations';
import type { Conversation, Message, Participant } from '@twilio/conversations';
import { apiService } from '../../core/services/api';
import type { ChatMessage, ChatConversation, ChatParticipant } from '../types';

class TwilioService {
  private client: ConversationsClient | null = null;
  private conversations: Map<string, Conversation> = new Map();
  private messageListeners: Map<string, (message: ChatMessage) => void> = new Map();
  private conversationListeners: Map<string, (conversation: ChatConversation) => void> = new Map();
  private typingListeners: Map<string, (participant: ChatParticipant) => void> = new Map();

  async initialize(identity: string): Promise<void> {
    try {
      // Get access token from backend
      const { token } = await apiService.generateAccessToken(identity);

      // Create Twilio Conversations client
      this.client = new ConversationsClient(token);

      // Set up event listeners
      this.setupEventListeners();

    } catch (error) {
      console.error('Failed to initialize Twilio client:', error);
      throw error;
    }
  }

  private setupEventListeners(): void {
    if (!this.client) return;

    // Listen for new conversations
    this.client.on('conversationJoined', (conversation: Conversation) => {
      this.conversations.set(conversation.sid, conversation);
      this.setupConversationListeners(conversation);
    });

    // Listen for conversation updates
    this.client.on('conversationLeft', (conversation: Conversation) => {
      this.conversations.delete(conversation.sid);
    });

    // Listen for token expiration
    this.client.on('tokenAboutToExpire', async () => {
      // TODO: Implement token refresh
    });

    this.client.on('tokenExpired', () => {
      console.log('Token expired');
      // TODO: Handle token expiration
    });
  }

  private setupConversationListeners(conversation: Conversation): void {
    // Remove existing listeners to prevent duplicates
    conversation.removeAllListeners('messageAdded');
    conversation.removeAllListeners('typingStarted');
    conversation.removeAllListeners('typingEnded');

    // Listen for new messages
    conversation.on('messageAdded', async (message: Message) => {
      const chatMessage = await this.convertToChatMessage(message);
      const listener = this.messageListeners.get(conversation.sid);
      if (listener) {
        listener(chatMessage);
      }
    });

    // Listen for typing indicators
    conversation.on('typingStarted', (participant: Participant) => {
      const chatParticipant = this.convertToChatParticipant(participant, true);
      const listener = this.typingListeners.get(conversation.sid);
      if (listener) {
        listener(chatParticipant);
      }
    });

    conversation.on('typingEnded', (participant: Participant) => {
      const chatParticipant = this.convertToChatParticipant(participant, false);
      const listener = this.typingListeners.get(conversation.sid);
      if (listener) {
        listener(chatParticipant);
      }
    });

    // Listen for participant updates
    conversation.on('participantJoined', (participant: Participant) => {
      console.log('Participant joined:', participant.identity);
    });

    conversation.on('participantLeft', (participant: Participant) => {
      console.log('Participant left:', participant.identity);
    });
  }

  async getConversations(): Promise<ChatConversation[]> {
    if (!this.client) throw new Error('Client not initialized');

    try {
      const conversations = await this.client.getSubscribedConversations();
      const chatConversations: ChatConversation[] = [];

      for (const conversation of conversations.items) {
        this.conversations.set(conversation.sid, conversation);
        this.setupConversationListeners(conversation);

        const chatConversation = await this.convertToChatConversation(conversation);
        chatConversations.push(chatConversation);
      }

      return chatConversations;
    } catch (error) {
      console.error('Failed to get conversations:', error);
      throw error;
    }
  }

  async getConversation(sid: string): Promise<ChatConversation | null> {
    if (!this.client) throw new Error('Client not initialized');

    try {
      let conversation = this.conversations.get(sid);

      if (!conversation) {
        conversation = await this.client.getConversationBySid(sid);
        this.conversations.set(sid, conversation);
        this.setupConversationListeners(conversation);
      }

      return await this.convertToChatConversation(conversation);
    } catch (error) {
      console.error('Failed to get conversation:', error);
      return null;
    }
  }

  async sendMessage(conversationSid: string, body: string, media?: File[]): Promise<void> {
    const conversation = this.conversations.get(conversationSid);
    if (!conversation) throw new Error('Conversation not found');

    try {
      if (media && media.length > 0) {
        // Handle media messages
        for (const file of media) {
          const formData = new FormData();
          formData.append('media', file);
          await conversation.sendMessage(formData);
        }
      } else {
        // Send text message
        await conversation.sendMessage(body);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      throw error;
    }
  }

  async getMessages(conversationSid: string, limit = 30): Promise<ChatMessage[]> {
    const conversation = this.conversations.get(conversationSid);
    if (!conversation) throw new Error('Conversation not found');

    try {
      const messages = await conversation.getMessages(limit);
      return Promise.all(messages.items.map(msg => this.convertToChatMessage(msg)));
    } catch (error) {
      console.error('Failed to get messages:', error);
      throw error;
    }
  }

  async joinConversation(conversationSid: string): Promise<void> {
    if (!this.client) throw new Error('Client not initialized');

    try {
      const conversation = await this.client.getConversationBySid(conversationSid);

      // Since backend already added user as participant, just connect to conversation
      // No need to call conversation.join() as user is already a participant
      this.conversations.set(conversationSid, conversation);
      this.setupConversationListeners(conversation);
    } catch (error) {
      console.error('Failed to connect to conversation:', error);
      throw error;
    }
  }

  async setTyping(conversationSid: string): Promise<void> {
    const conversation = this.conversations.get(conversationSid);
    if (!conversation) return;

    try {
      await conversation.typing();
    } catch (error) {
      console.error('Failed to set typing indicator:', error);
    }
  }

  // Event subscription methods
  onMessageReceived(conversationSid: string, callback: (message: ChatMessage) => void): void {
    this.messageListeners.set(conversationSid, callback);
  }

  onConversationUpdated(conversationSid: string, callback: (conversation: ChatConversation) => void): void {
    this.conversationListeners.set(conversationSid, callback);
  }

  onTypingChanged(conversationSid: string, callback: (participant: ChatParticipant) => void): void {
    this.typingListeners.set(conversationSid, callback);
  }

  // Cleanup methods
  removeMessageListener(conversationSid: string): void {
    this.messageListeners.delete(conversationSid);
  }

  removeConversationListener(conversationSid: string): void {
    this.conversationListeners.delete(conversationSid);
  }

  removeTypingListener(conversationSid: string): void {
    this.typingListeners.delete(conversationSid);
  }

  // Helper methods
  private async convertToChatMessage(message: Message): Promise<ChatMessage> {
    // Process media attachments and get their URLs
    const media = [];
    if (message.attachedMedia && message.attachedMedia.length > 0) {
      for (const attachment of message.attachedMedia) {
        try {
          // Get the temporary URL for the media
          const url = await attachment.getContentTemporaryUrl();
          media.push({
            url,
            contentType: attachment.contentType,
            filename: attachment.filename,
            size: attachment.size,
            sid: attachment.sid,
          });
        } catch (error) {
          console.error('Failed to get media URL:', error);
          // Add placeholder if URL fetch fails
          media.push({
            url: '',
            contentType: attachment.contentType,
            filename: attachment.filename,
            size: attachment.size,
            sid: attachment.sid,
          });
        }
      }
    }

    return {
      id: message.sid,
      body: message.body || undefined,
      author: message.author || undefined,
      timestamp: message.dateCreated || new Date(),
      index: message.index,
      media,
      attributes: (message.attributes as Record<string, any>) || {},
    };
  }

  private async convertToChatConversation(conversation: Conversation): Promise<ChatConversation> {
    const participants = await conversation.getParticipants();
    const messages = await conversation.getMessages(1); // Get last message
    const unreadCount = await conversation.getUnreadMessagesCount();

    return {
      sid: conversation.sid,
      uniqueName: conversation.uniqueName || undefined,
      friendlyName: conversation.friendlyName || undefined,
      attributes: (conversation.attributes as Record<string, any>) || {},
      status: conversation.status,
      participants: participants.map(p => this.convertToChatParticipant(p, false)),
      messages: await Promise.all(messages.items.map(msg => this.convertToChatMessage(msg))),
      unreadMessagesCount: unreadCount || 0,
      lastMessage: messages.items.length > 0 ? await this.convertToChatMessage(messages.items[0]) : undefined,
    };
  }

  private convertToChatParticipant(participant: Participant, isTyping: boolean): ChatParticipant {
    return {
      sid: participant.sid,
      identity: participant.identity || undefined,
      attributes: (participant.attributes as Record<string, any>) || {},
      isTyping,
      lastReadMessageIndex: participant.lastReadMessageIndex || undefined,
    };
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.shutdown();
      this.client = null;
      this.conversations.clear();
      this.messageListeners.clear();
      this.conversationListeners.clear();
      this.typingListeners.clear();
    }
  }
}

export const twilioService = new TwilioService(); 