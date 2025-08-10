import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { connectDB } from './database';
import { TwilioService } from './services/twilio.service';
import { userRoutes } from './modules/users';
import { chatRoutes } from './modules/chats';
import { channelRoutes } from './modules/channels';
import { messageRoutes } from './modules/messages';

const app = new Hono();

// Middleware
app.use('*', logger());
app.use('*', cors({
  origin: ['http://localhost:4200', 'http://localhost:3000'],
  credentials: true,
}));

// Health check endpoint
app.get('/health', (c) => {
  return c.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// API routes
const api = app.basePath('/api');

api.get('/test', (c) => {
  return c.json({ 
    message: 'Backend is running with Hono and Prisma!',
    timestamp: new Date().toISOString()
  });
});

// Mount modular routes
api.route('/users', userRoutes);
api.route('/chats', chatRoutes);
api.route('/channels', channelRoutes);
api.route('/messages', messageRoutes);



api.get('/users/:userId/conversations', async (c) => {
  try {
    const userId = c.req.param('userId');
    // Redirect to user's chats and channels
    return c.redirect(`/api/chats/user/${userId}`);
  } catch (error) {
    return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
  }
});

// Join conversation endpoint - adds user as participant and syncs with Twilio
api.post('/conversations/:conversationId/join', async (c) => {
  try {
    const conversationId = c.req.param('conversationId');
    const { userId } = await c.req.json();
    
    if (!userId) {
      return c.json({ error: 'userId is required' }, 400);
    }
    
    // Redirect to channel join endpoint
    return c.redirect(`/api/channels/${conversationId}/join`);
  } catch (error) {
    console.error('Failed to join conversation:', error);
    return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
  }
});

// Twilio integration routes
api.post('/auth/token', async (c) => {
  try {
    const { identity } = await c.req.json();
    
    if (!identity) {
      return c.json({ error: 'Identity is required' }, 400);
    }

    if (!TwilioService.isConfigured()) {
      return c.json({ error: 'Twilio not configured' }, 503);
    }

    const token = TwilioService.generateAccessToken(identity);
    return c.json({ token });
  } catch (error) {
    return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
  }
});

api.post('/twilio/sync-user/:userId', async (c) => {
  try {
    const userId = c.req.param('userId');
    
    if (!TwilioService.isConfigured()) {
      return c.json({ error: 'Twilio not configured' }, 503);
    }

    const twilioUser = await TwilioService.createOrSyncUser(userId);
    return c.json({ twilioUser });
  } catch (error) {
    return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
  }
});

api.post('/twilio/sync-conversation/:conversationId', async (c) => {
  try {
    const conversationId = c.req.param('conversationId');
    
    if (!TwilioService.isConfigured()) {
      return c.json({ error: 'Twilio not configured' }, 503);
    }

    const twilioConversation = await TwilioService.createConversation(conversationId);
    return c.json({ twilioConversation });
  } catch (error) {
    return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
  }
});

api.get('/twilio/status', async (c) => {
  return c.json({ 
    configured: TwilioService.isConfigured(),
    features: {
      accessTokens: TwilioService.isConfigured(),
      conversations: TwilioService.isConfigured(),
      messaging: TwilioService.isConfigured(),
    }
  });
});

const port = 3001;

// Initialize database and start server
async function startServer() {
  try {
    await connectDB();
    
    console.log(`🚀 Hono backend server starting on port ${port}`);
    console.log(`📡 Health check: http://localhost:${port}/health`);
    console.log(`🔗 API: http://localhost:${port}/api`);
    console.log(`📚 Database: SQLite with Prisma ORM`);
    console.log(`💬 Twilio: ${TwilioService.isConfigured() ? '✅ Configured' : '⚠️  Not configured'}`);
    
    serve({
      fetch: app.fetch,
      port,
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

export default app; 