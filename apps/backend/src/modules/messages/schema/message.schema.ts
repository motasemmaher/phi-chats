import { z } from 'zod';

export const createMessageSchema = z.object({
  body: z.string().min(1, 'Message body is required'),
  conversationId: z.string().min(1, 'Conversation ID is required'),
  participantId: z.string().min(1, 'Participant ID is required'),
  attributes: z.string().default('{}'),
  media: z.any().optional(),
});

export const getMessagesByConversationSchema = z.object({
  conversationId: z.string().min(1, 'Conversation ID is required'),
  limit: z.number().min(1).max(100).default(50),
  offset: z.number().min(0).default(0),
});

export const updateMessageSchema = z.object({
  body: z.string().min(1, 'Message body is required'),
  attributes: z.string().optional(),
});

export const deleteMessageSchema = z.object({
  messageId: z.string().min(1, 'Message ID is required'),
});

export type CreateMessageInput = z.infer<typeof createMessageSchema>;
export type GetMessagesByConversationInput = z.infer<typeof getMessagesByConversationSchema>;
export type UpdateMessageInput = z.infer<typeof updateMessageSchema>;
export type DeleteMessageInput = z.infer<typeof deleteMessageSchema>; 