import { db } from '../database';
import { z } from 'zod';

// Validation schemas
export const CreateUserSchema = z.object({
  identity: z.string().min(1).max(256),
  friendlyName: z.string().min(1).max(256),
  avatarUrl: z.string().url().optional(),
  attributes: z.record(z.string(), z.any()).optional(),
});

export const UpdateUserSchema = z.object({
  friendlyName: z.string().min(1).max(256).optional(),
  avatarUrl: z.string().url().optional(),
  attributes: z.record(z.string(), z.any()).optional(),
  isOnline: z.boolean().optional(),
});

export type CreateUserInput = z.infer<typeof CreateUserSchema>;
export type UpdateUserInput = z.infer<typeof UpdateUserSchema>;

export class UserService {
  // Create a new user
  static async createUser(input: CreateUserInput) {
    const validated = CreateUserSchema.parse(input);
    
    const user = await db.user.create({
      data: {
        identity: validated.identity,
        friendlyName: validated.friendlyName,
        avatarUrl: validated.avatarUrl,
        attributes: JSON.stringify(validated.attributes || {}),
      },
    });

    return {
      ...user,
      attributes: JSON.parse(user.attributes),
    };
  }

  // Get user by identity
  static async getUserByIdentity(identity: string) {
    const user = await db.user.findUnique({
      where: { identity },
      include: {
        participations: {
          include: {
            conversation: true,
          },
        },
      },
    });

    if (!user) return null;

    return {
      ...user,
      attributes: JSON.parse(user.attributes),
    };
  }

  // Get user by ID
  static async getUserById(id: string) {
    const user = await db.user.findUnique({
      where: { id },
      include: {
        participations: {
          include: {
            conversation: true,
          },
        },
      },
    });

    if (!user) return null;

    return {
      ...user,
      attributes: JSON.parse(user.attributes),
    };
  }

  // Update user
  static async updateUser(id: string, input: UpdateUserInput) {
    const validated = UpdateUserSchema.parse(input);
    
    const user = await db.user.update({
      where: { id },
      data: {
        ...validated,
        attributes: validated.attributes ? JSON.stringify(validated.attributes) : undefined,
      },
    });

    return {
      ...user,
      attributes: JSON.parse(user.attributes),
    };
  }

  // Get all users
  static async getUsers() {
    const users = await db.user.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return users.map(user => ({
      ...user,
      attributes: JSON.parse(user.attributes),
    }));
  }

  // Delete user
  static async deleteUser(id: string) {
    return await db.user.delete({
      where: { id },
    });
  }

  // Update user online status
  static async updateOnlineStatus(identity: string, isOnline: boolean) {
    return await db.user.update({
      where: { identity },
      data: { isOnline },
    });
  }
} 