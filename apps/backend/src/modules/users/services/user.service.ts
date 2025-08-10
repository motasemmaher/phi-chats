import { db } from '../../../database';
import { CreateUserInput, UpdateUserInput } from '../schema/user.schema';

export class UserService {
  static async createUser(data: CreateUserInput) {
    try {
      const user = await db.user.create({
        data: {
          identity: data.identity,
          friendlyName: data.friendlyName,
          avatarUrl: data.avatarUrl,
          isOnline: data.isOnline,
          isNotifiable: data.isNotifiable,
          attributes: data.attributes,
        },
      });
      return user;
    } catch (error) {
      if (error instanceof Error && error.message.includes('Unique constraint failed')) {
        throw new Error('User with this identity already exists');
      }
      throw error;
    }
  }

  static async getUsers() {
    return await db.user.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  static async getUserById(id: string) {
    return await db.user.findUnique({
      where: { id },
    });
  }

  static async getUserByIdentity(identity: string) {
    return await db.user.findUnique({
      where: { identity },
    });
  }

  static async updateUser(id: string, data: UpdateUserInput) {
    return await db.user.update({
      where: { id },
      data,
    });
  }

  static async deleteUser(id: string) {
    return await db.user.delete({
      where: { id },
    });
  }

  static async updateUserOnlineStatus(id: string, isOnline: boolean) {
    return await db.user.update({
      where: { id },
      data: { isOnline },
    });
  }


} 