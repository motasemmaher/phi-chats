import { z } from 'zod';

export const createChatSchema = z.object({
  participantIds: z.array(z.string()).min(2, 'At least 2 participants required').max(2, 'Only 2 participants allowed for 1v1 chat'),
  isPublic: z.boolean().default(false), // 1v1 chats are private by default
  attributes: z.string().default('{}'),
});

export const getChatsByUserSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
});

export const getChatByIdSchema = z.object({
  chatId: z.string().min(1, 'Chat ID is required'),
});

export const addParticipantSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
});

export type CreateChatInput = z.infer<typeof createChatSchema>;
export type GetChatsByUserInput = z.infer<typeof getChatsByUserSchema>;
export type GetChatByIdInput = z.infer<typeof getChatByIdSchema>;
export type AddParticipantInput = z.infer<typeof addParticipantSchema>; 