import { Hono } from 'hono';
import { ChannelController } from '../controllers/channel.controller';

const channelRoutes = new Hono();

// Create a new channel
channelRoutes.post('/', ChannelController.createChannel);

// Get all channels
channelRoutes.get('/', ChannelController.getChannels);

// Get channels by user
channelRoutes.get('/user/:userId', ChannelController.getChannelsByUser);

// Get specific channel by ID
channelRoutes.get('/:channelId', ChannelController.getChannelById);

// Join channel
channelRoutes.post('/:channelId/join', ChannelController.joinChannel);

// Leave channel
channelRoutes.post('/:channelId/leave', ChannelController.leaveChannel);

export default channelRoutes; 