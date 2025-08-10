import axiosInstance from "./axios.config";
import type { CreateUserRequest, ApiUser, ApiConversation } from "../types";

class ApiService {
  // User endpoints
  async createUser(userData: CreateUserRequest): Promise<{user: ApiUser} | ApiUser> {
    const response = await axiosInstance.post('/users', userData);
    return response.data;
  }

  async getUsers(): Promise<{ users: ApiUser[] }> {
    const response = await axiosInstance.get('/users');
    return response.data;
  }

  async getUserByIdentity(identity: string): Promise<ApiUser> {
    const response = await axiosInstance.get(`/users/${identity}`);
    return response.data;
  }

  async updateUser(id: string, userData: Partial<CreateUserRequest>): Promise<ApiUser> {
    const response = await axiosInstance.put(`/users/${id}`, userData);
    return response.data;
  }

  // Conversation endpoints
  async getPublicConversations(): Promise<{ channels: ApiConversation[] }> {
    const response = await axiosInstance.get('/channels');
    return response.data;
  }

  async getUserConversations(userId: string): Promise<{ conversations: ApiConversation[] }> {
    const response = await axiosInstance.get(`/users/${userId}/conversations`);
    return response.data;
  }

  async createConversation(data: {
    friendlyName?: string;
    uniqueName?: string;
    creatorId: string;
  }): Promise<ApiConversation> {
    const response = await axiosInstance.post('/channels', data);
    return response.data;
  }

  async joinConversation(conversationId: string, userId: string): Promise<any> {
    const response = await axiosInstance.post(`/channels/${conversationId}/join`, { userId });
    return response.data;
  }

  // 1v1 Chat endpoints
  async getOrCreate1v1Chat(userId1: string, userId2: string): Promise<ApiConversation> {
    const response = await axiosInstance.post('/chats/1v1', { userId1, userId2 });
    return response.data;
  }

  async ensureChannelExists(userId1: string, userId2: string): Promise<{
    success: boolean;
    message: string;
    chat: ApiConversation;
    error?: string;
  }> {
    const response = await axiosInstance.post('/chats/ensure-channel', { userId1, userId2 });
    return response.data;
  }

  async getChatsByUser(userId: string): Promise<{ chats: ApiConversation[] }> {
    const response = await axiosInstance.get(`/chats/user/${userId}`);
    return response.data;
  }

  async getChatById(chatId: string): Promise<ApiConversation> {
    const response = await axiosInstance.get(`/chats/${chatId}`);
    return response.data;
  }

  async getConversationById(conversationId: string): Promise<ApiConversation> {
    // This is an alias for getChatById for consistency
    return this.getChatById(conversationId);
  }

  // Message endpoints
  async sendMessage(data: {
    body: string;
    conversationId: string;
    participantId: string;
    attributes?: string;
    media?: any;
  }): Promise<any> {
    const response = await axiosInstance.post('/messages', data);
    return response.data;
  }

  async getMessagesByConversation(conversationId: string, limit = 50, offset = 0): Promise<{ messages: any[] }> {
    const response = await axiosInstance.get(`/messages/conversation/${conversationId}?limit=${limit}&offset=${offset}`);
    return response.data;
  }

  // Twilio integration endpoints
  async generateAccessToken(identity: string): Promise<{ token: string }> {
    const response = await axiosInstance.post('/auth/token', { identity });
    return response.data;
  }

  async syncUserWithTwilio(userId: string): Promise<any> {
    const response = await axiosInstance.post(`/twilio/sync-user/${userId}`);
    return response.data;
  }

  async getTwilioStatus(): Promise<{
    configured: boolean;
    features: {
      accessTokens: boolean;
      conversations: boolean;
      messaging: boolean;
    };
  }> {
    const response = await axiosInstance.get('/twilio/status');
    return response.data;
  }

  // Health check
  async healthCheck(): Promise<{ status: string; timestamp: string; version: string }> {
    const response = await axiosInstance.get('/test');
    return response.data;
  }
}

export const apiService = new ApiService(); 