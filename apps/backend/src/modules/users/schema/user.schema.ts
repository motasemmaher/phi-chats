import { z } from 'zod';

export const createUserSchema = z.object({
  identity: z.string().min(1, 'Identity is required'),
  friendlyName: z.string().min(1, 'Friendly name is required'),
  avatarUrl: z.string().url().optional(),
  isOnline: z.boolean().default(false),
  isNotifiable: z.boolean().default(false),
  attributes: z.string().default('{}'),
});

export const updateUserSchema = z.object({
  friendlyName: z.string().min(1, 'Friendly name is required').optional(),
  avatarUrl: z.string().url().optional(),
  isOnline: z.boolean().optional(),
  isNotifiable: z.boolean().optional(),
  attributes: z.string().optional(),
});

export const getUserByIdentitySchema = z.object({
  identity: z.string().min(1, 'Identity is required'),
});

export const updateUserByIdSchema = z.object({
  id: z.string().min(1, 'User ID is required'),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type GetUserByIdentityInput = z.infer<typeof getUserByIdentitySchema>;
export type UpdateUserByIdInput = z.infer<typeof updateUserByIdSchema>; 