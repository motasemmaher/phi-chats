import { Context } from 'hono';
import { UserService } from '../services/user.service';
import { createUserSchema, updateUserSchema } from '../schema/user.schema';

export class UserController {
  static async createUser(c: Context) {
    try {
      const body = await c.req.json();
      const validatedData = createUserSchema.parse(body);
      const user = await UserService.createUser(validatedData);
      return c.json(user, 201);
    } catch (error) {
      if (error instanceof Error) {
        return c.json({ error: error.message }, 400);
      }
      return c.json({ error: 'Unknown error occurred' }, 500);
    }
  }

  static async getUsers(c: Context) {
    try {
      const users = await UserService.getUsers();
      return c.json({ users });
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
    }
  }

  static async getUserById(c: Context) {
    try {
      const id = c.req.param('id');
      const user = await UserService.getUserById(id);
      if (!user) {
        return c.json({ error: 'User not found' }, 404);
      }
      return c.json(user);
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
    }
  }

  static async getUserByIdentity(c: Context) {
    try {
      const identity = c.req.param('identity');
      const user = await UserService.getUserByIdentity(identity);
      if (!user) {
        return c.json({ error: 'User not found' }, 404);
      }
      return c.json(user);
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
    }
  }

  static async updateUser(c: Context) {
    try {
      const id = c.req.param('id');
      const body = await c.req.json();
      const validatedData = updateUserSchema.parse(body);
      const user = await UserService.updateUser(id, validatedData);
      return c.json(user);
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 400);
    }
  }

  static async deleteUser(c: Context) {
    try {
      const id = c.req.param('id');
      const user = await UserService.deleteUser(id);
      return c.json({ message: 'User deleted successfully', user });
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
    }
  }

  static async updateOnlineStatus(c: Context) {
    try {
      const id = c.req.param('id');
      const { isOnline } = await c.req.json();
      const user = await UserService.updateUserOnlineStatus(id, isOnline);
      return c.json(user);
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 400);
    }
  }


} 