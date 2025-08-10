// Chat-specific types
export interface ChatMessage {
  id: string;
  body?: string;
  author?: string;
  timestamp: Date;
  index: number;
  media?: any[];
  attributes?: Record<string, any>;
}

export interface ChatConversation {
  sid: string;
  uniqueName?: string;
  friendlyName?: string;
  attributes?: Record<string, any>;
  status: string;
  participants: ChatParticipant[];
  messages: ChatMessage[];
  unreadMessagesCount: number;
  lastMessage?: ChatMessage;
}

export interface ChatParticipant {
  sid: string;
  identity?: string;
  attributes?: Record<string, any>;
  isTyping: boolean;
  lastReadMessageIndex?: number;
} 