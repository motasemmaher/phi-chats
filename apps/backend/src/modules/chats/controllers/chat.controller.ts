import { Context } from 'hono';
import { ChatService } from '../services/chat.service';
import { createChatSchema } from '../schema/chat.schema';

export class ChatController {
  static async createChat(c: Context) {
    try {
      const body = await c.req.json();
      const validatedData = createChatSchema.parse(body);
      const chat = await ChatService.createChat(validatedData);
      return c.json(chat, 201);
    } catch (error) {
      if (error instanceof Error) {
        return c.json({ error: error.message }, 400);
      }
      return c.json({ error: 'Unknown error occurred' }, 500);
    }
  }

  static async getChatsByUser(c: Context) {
    try {
      const userId = c.req.param('userId');
      const chats = await ChatService.getChatsByUser(userId);
      return c.json({ chats });
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
    }
  }

  static async getChatById(c: Context) {
    try {
      const chatId = c.req.param('chatId');
      const chat = await ChatService.getChatById(chatId);
      if (!chat) {
        return c.json({ error: 'Chat not found' }, 404);
      }
      return c.json(chat);
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
    }
  }

  static async getOrCreate1v1Chat(c: Context) {
    try {
      const { userId1, userId2 } = await c.req.json();
      
      if (!userId1 || !userId2) {
        return c.json({ error: 'Both userId1 and userId2 are required' }, 400);
      }

      const chat = await ChatService.getOrCreate1v1Chat(userId1, userId2);
      return c.json(chat);
    } catch (error) {
      if (error instanceof Error) {
        return c.json({ error: error.message }, 400);
      }
      return c.json({ error: 'Unknown error occurred' }, 500);
    }
  }

  static async getUsersForChat(c: Context) {
    try {
      const chatId = c.req.param('chatId');
      const currentUserId = c.req.param('userId');
      
      if (!currentUserId) {
        return c.json({ error: 'Current user ID is required' }, 400);
      }

      const users = await ChatService.getUsersForChat(chatId, currentUserId);
      return c.json({ users: Array.isArray(users) ? users : [users].filter(Boolean) });
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
    }
  }

  static async ensureChannelExists(c: Context) {
    try {
      const { userId1, userId2 } = await c.req.json();
      
      if (!userId1 || !userId2) {
        return c.json({ error: 'Both userId1 and userId2 are required' }, 400);
      }

      if (userId1 === userId2) {
        return c.json({ error: 'Cannot create channel between the same user' }, 400);
      }

      const chat = await ChatService.getOrCreate1v1Chat(userId1, userId2);
      
      return c.json({
        success: true,
        message: chat.participants.length > 0 ? 'Channel found or created successfully' : 'Channel created successfully',
        chat: {
          id: chat.id,
          uniqueName: chat.uniqueName,
          twilioSid: chat.twilioSid,
          participants: chat.participants.map(p => ({
            id: p.user.id,
            identity: p.user.identity,
            friendlyName: p.user.friendlyName,
          })),
          createdAt: chat.createdAt,
          updatedAt: chat.updatedAt,
        }
      });
    } catch (error) {
      console.error('❌ Error in ensureChannelExists:', error);
      if (error instanceof Error) {
        return c.json({ 
          success: false,
          error: error.message 
        }, 400);
      }
      return c.json({ 
        success: false,
        error: 'Unknown error occurred' 
      }, 500);
    }
  }
} 