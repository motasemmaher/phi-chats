import { Hono } from 'hono';
import { ChatController } from '../controllers/chat.controller';

const chatRoutes = new Hono();

// Create a new 1v1 chat
chatRoutes.post('/', ChatController.createChat);

// Get or create 1v1 chat between two users
chatRoutes.post('/1v1', ChatController.getOrCreate1v1Chat);

// Ensure channel exists between two users (create if doesn't exist)
chatRoutes.post('/ensure-channel', ChatController.ensureChannelExists);

// Get chats by user (sorted by last message date, then creation date)
chatRoutes.get('/user/:userId', ChatController.getChatsByUser);

// Get specific chat by ID
chatRoutes.get('/:chatId', ChatController.getChatById);

// Get users for a specific chat (excluding current user)
chatRoutes.get('/:chatId/users/:userId', ChatController.getUsersForChat);

export default chatRoutes; 