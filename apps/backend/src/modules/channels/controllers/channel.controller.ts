import { Context } from 'hono';
import { ChannelService } from '../services/channel.service';
import { createChannelSchema } from '../schema/channel.schema';

export class ChannelController {
  static async createChannel(c: Context) {
    try {
      const body = await c.req.json();
      const validatedData = createChannelSchema.parse(body);
      const channel = await ChannelService.createChannel(validatedData);
      return c.json(channel, 201);
    } catch (error) {
      if (error instanceof Error) {
        return c.json({ error: error.message }, 400);
      }
      return c.json({ error: 'Unknown error occurred' }, 500);
    }
  }

  static async getChannels(c: Context) {
    try {
      const channels = await ChannelService.getChannels();
      return c.json({ channels });
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
    }
  }

  static async getChannelById(c: Context) {
    try {
      const channelId = c.req.param('channelId');
      const channel = await ChannelService.getChannelById(channelId);
      if (!channel) {
        return c.json({ error: 'Channel not found' }, 404);
      }
      return c.json(channel);
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
    }
  }

  static async getChannelsByUser(c: Context) {
    try {
      const userId = c.req.param('userId');
      const channels = await ChannelService.getChannelsByUser(userId);
      return c.json({ channels });
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
    }
  }

  static async joinChannel(c: Context) {
    try {
      const channelId = c.req.param('channelId');
      const { userId } = await c.req.json();
      
      if (!userId) {
        return c.json({ error: 'userId is required' }, 400);
      }
      
      const participant = await ChannelService.joinChannel(channelId, userId);
      return c.json({ participant });
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 400);
    }
  }

  static async leaveChannel(c: Context) {
    try {
      const channelId = c.req.param('channelId');
      const { userId } = await c.req.json();
      
      if (!userId) {
        return c.json({ error: 'userId is required' }, 400);
      }
      
      const result = await ChannelService.leaveChannel(channelId, userId);
      return c.json(result);
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 400);
    }
  }

} 