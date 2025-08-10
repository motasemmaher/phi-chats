// Shared API types
export interface CreateUserRequest {
  identity: string;
  friendlyName: string;
  avatarUrl?: string;
}

export interface ApiUser {
  id: string;
  identity: string;
  friendlyName: string;
  avatarUrl?: string;
  isOnline: boolean;
  attributes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiConversation {
  id: string;
  friendlyName?: string;
  uniqueName?: string;
  attributes: string;
  state: string;
  createdAt: string;
  updatedAt: string;
  creatorId?: string;
  twilioSid: string;
  creator?: ApiUser;
  participants?: Array<{
    id: string;
    userId: string;
    conversationId: string;
    identity: string;
    attributes: string;
    roleSid?: string;
    twilioSid?: string;
    user: ApiUser;
  }>;
  _count?: {
    participants: number;
    messages: number;
  };
}

// User context types
export interface User {
  id?: string;
  identity: string;
  friendlyName: string;
  avatarUrl?: string;
  isOnline?: boolean;
}

// Common utility types
export interface ApiResponse<T> {
  data: T;
  message?: string;
  error?: string;
} 