import { Hono } from 'hono';
import { MessageController } from '../controllers/message.controller';

const messageRoutes = new Hono();

// Create a new message
messageRoutes.post('/', MessageController.createMessage);

// Get messages by conversation
messageRoutes.get('/conversation/:conversationId', MessageController.getMessagesByConversation);

// Get specific message by ID
messageRoutes.get('/:messageId', MessageController.getMessageById);

// Update message
messageRoutes.put('/:messageId', MessageController.updateMessage);

// Delete message
messageRoutes.delete('/:messageId', MessageController.deleteMessage);

// Get last message by conversation
messageRoutes.get('/conversation/:conversationId/last', MessageController.getLastMessageByConversation);

// Get message count by conversation
messageRoutes.get('/conversation/:conversationId/count', MessageController.getMessageCountByConversation);

// Update last read message
messageRoutes.patch('/participant/:participantId/read', MessageController.updateLastReadMessage);

// Sync messages from Twilio
messageRoutes.post('/conversation/:conversationId/sync-twilio', MessageController.syncMessagesFromTwilio);

export default messageRoutes; 