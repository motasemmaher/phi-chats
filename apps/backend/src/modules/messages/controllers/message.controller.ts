import { Context } from 'hono';
import { MessageService } from '../services/message.service';
import { createMessageSchema, updateMessageSchema } from '../schema/message.schema';

export class MessageController {
  static async createMessage(c: Context) {
    try {
      const body = await c.req.json();
      const validatedData = createMessageSchema.parse(body);
      const message = await MessageService.createMessage(validatedData);
      return c.json(message, 201);
    } catch (error) {
      if (error instanceof Error) {
        return c.json({ error: error.message }, 400);
      }
      return c.json({ error: 'Unknown error occurred' }, 500);
    }
  }

  static async getMessagesByConversation(c: Context) {
    try {
      const conversationId = c.req.param('conversationId');
      const limit = parseInt(c.req.query('limit') || '50');
      const offset = parseInt(c.req.query('offset') || '0');
      
      const messages = await MessageService.getMessagesByConversation(conversationId, limit, offset);
      return c.json({ messages });
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
    }
  }

  static async getMessageById(c: Context) {
    try {
      const messageId = c.req.param('messageId');
      const message = await MessageService.getMessageById(messageId);
      if (!message) {
        return c.json({ error: 'Message not found' }, 404);
      }
      return c.json(message);
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
    }
  }

  static async updateMessage(c: Context) {
    try {
      const messageId = c.req.param('messageId');
      const body = await c.req.json();
      const validatedData = updateMessageSchema.parse(body);
      const message = await MessageService.updateMessage(messageId, validatedData);
      return c.json(message);
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 400);
    }
  }

  static async deleteMessage(c: Context) {
    try {
      const messageId = c.req.param('messageId');
      await MessageService.deleteMessage(messageId);
      return c.json({ message: 'Message deleted successfully' });
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
    }
  }

  static async getLastMessageByConversation(c: Context) {
    try {
      const conversationId = c.req.param('conversationId');
      const message = await MessageService.getLastMessageByConversation(conversationId);
      return c.json({ message });
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
    }
  }

  static async getMessageCountByConversation(c: Context) {
    try {
      const conversationId = c.req.param('conversationId');
      const count = await MessageService.getMessageCountByConversation(conversationId);
      return c.json({ count });
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
    }
  }

  static async updateLastReadMessage(c: Context) {
    try {
      const participantId = c.req.param('participantId');
      const { messageIndex } = await c.req.json();
      
      if (typeof messageIndex !== 'number') {
        return c.json({ error: 'messageIndex must be a number' }, 400);
      }
      
      const participant = await MessageService.updateLastReadMessage(participantId, messageIndex);
      return c.json({ participant });
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 400);
    }
  }

  static async syncMessagesFromTwilio(c: Context) {
    try {
      const conversationId = c.req.param('conversationId');
      const result = await MessageService.syncMessagesFromTwilio(conversationId);
      return c.json(result);
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
    }
  }
} 