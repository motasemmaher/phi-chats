import { z } from 'zod';

export const createChannelSchema = z.object({
  friendlyName: z.string().min(1, 'Channel name is required'),
  uniqueName: z.string().min(1, 'Unique name is required'),
  creatorId: z.string().min(1, 'Creator ID is required'),
  attributes: z.string().default('{}'),
});

export const joinChannelSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
});

export const getChannelByIdSchema = z.object({
  channelId: z.string().min(1, 'Channel ID is required'),
});

export const getChannelsByUserSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
});

export type CreateChannelInput = z.infer<typeof createChannelSchema>;
export type JoinChannelInput = z.infer<typeof joinChannelSchema>;
export type GetChannelByIdInput = z.infer<typeof getChannelByIdSchema>;
export type GetChannelsByUserInput = z.infer<typeof getChannelsByUserSchema>; 