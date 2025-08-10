import { Twilio } from 'twilio';
import { db } from '../database';
import { UserService } from './user.service';

// Initialize Twilio client
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const apiKey = process.env.TWILIO_API_KEY;
const apiSecret = process.env.TWILIO_API_SECRET;
let serviceSid = process.env.TWILIO_CONVERSATIONS_SERVICE_SID;

if (!accountSid || !authToken) {
  console.warn('⚠️  Twilio credentials not found. Twilio features will be disabled.');
}

const twilioClient = accountSid && authToken ? new Twilio(accountSid, authToken) : null;

// Initialize or create a default conversation service if needed
async function initializeConversationService() {
  if (!twilioClient || serviceSid) return serviceSid;

  try {
    console.log('🔧 No TWILIO_CONVERSATIONS_SERVICE_SID found, creating default service...');

    // Create a default conversation service
    const service = await twilioClient.conversations.v1.services.create({
      friendlyName: 'Phi Chats Service'
    });

    serviceSid = service.sid;
    console.log(`✅ Created Twilio Conversations Service: ${serviceSid}`);
    console.log(`📝 Add this to your .env file: TWILIO_CONVERSATIONS_SERVICE_SID=${serviceSid}`);

    return serviceSid;
  } catch (error) {
    console.error('❌ Failed to create Twilio Conversations Service:', error);
    return null;
  }
}

// Initialize service on startup
if (twilioClient && !serviceSid) {
  initializeConversationService().then(sid => {
    if (sid) serviceSid = sid;
  });
}

export class TwilioService {
  // Generate Access Token for a user
  static generateAccessToken(identity: string): string {
    if (!twilioClient || !apiKey || !apiSecret) {
      throw new Error('Twilio credentials not configured');
    }

    const { AccessToken } = require('twilio').jwt;
    const { ChatGrant } = AccessToken;

    // Create an access token which we will sign and return to the client
    const token = new AccessToken(
      accountSid!,
      apiKey,
      apiSecret,
      { identity }
    );

    // Create a "grant" which enables a client to use Conversations
    const chatGrant = new ChatGrant({
      serviceSid: serviceSid,
    });

    // Add the grant to the token
    token.addGrant(chatGrant);

    // Serialize the token to a JWT string
    return token.toJwt();
  }

  // Create or sync user with Twilio
  static async createOrSyncUser(userId: string) {
    if (!twilioClient || !serviceSid) {
      throw new Error('Twilio not configured');
    }

    try {
      const user = await db.user.findUnique({ where: { id: userId } });
      if (!user) throw new Error('User not found');

      let twilioUser;

      // Try to fetch existing Twilio user
      if (user.twilioSid) {
        try {
          twilioUser = await twilioClient.conversations.v1
            .services(serviceSid)
            .users(user.twilioSid)
            .fetch();
        } catch (error) {
          // User doesn't exist in Twilio, create new one
          twilioUser = null;
        }
      }

      // Create new Twilio user if doesn't exist
      if (!twilioUser) {
        try {
          twilioUser = await twilioClient.conversations.v1
            .services(serviceSid)
            .users
            .create({
              identity: user.identity,
              friendlyName: user.friendlyName,
              attributes: user.attributes,
            });
        } catch (createError: any) {
          // If user already exists with this identity, try to fetch it
          if (createError.code === 50301 || createError.message?.includes('already exists')) {
            try {
              const users = await twilioClient.conversations.v1
                .services(serviceSid)
                .users
                .list({ limit: 1000 });

              twilioUser = users.find(u => u.identity === user.identity);

              if (!twilioUser) {
                throw new Error(`User with identity ${user.identity} exists but cannot be found`);
              }
            } catch (fetchError) {
              console.error('Failed to fetch existing Twilio user:', fetchError);
              throw createError; // Re-throw original error
            }
          } else {
            throw createError; // Re-throw if it's not a duplicate error
          }
        }

        // Update local user with Twilio SID
        await db.user.update({
          where: { id: userId },
          data: { twilioSid: twilioUser.sid },
        });
      }

      return twilioUser;
    } catch (error) {
      console.error('Error creating/syncing Twilio user:', error);
      throw error;
    }
  }

  // Create conversation directly in Twilio with provided data
  static async createConversationDirect(data: {
    friendlyName?: string;
    uniqueName?: string;
    attributes?: Record<string, any>;
  }) {
    if (!TwilioService.isBasicConfigured()) {
      throw new Error('Twilio not configured for basic operations. Please set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_CONVERSATIONS_SERVICE_SID.');
    }

    try {
      if (!twilioClient) {
        throw new Error('Twilio client not available');
      }

      const twilioConversation = await twilioClient.conversations.v1
        .services(serviceSid!)
        .conversations
        .create({
          friendlyName: data.friendlyName || undefined,
          uniqueName: data.uniqueName || undefined,
          attributes: JSON.stringify(data.attributes || {}),
        });

      return twilioConversation;
    } catch (error) {
      console.error('Error creating Twilio conversation:', error);
      throw error;
    }
  }

  // Create conversation in Twilio
  static async createConversation(conversationId: string) {
    if (!twilioClient || !serviceSid) {
      throw new Error('Twilio not configured');
    }

    try {
      const conversation = await db.conversation.findUnique({
        where: { id: conversationId },
        include: { creator: true },
      });

      if (!conversation) throw new Error('Conversation not found');

      // Create conversation in Twilio
      const twilioConversation = await twilioClient.conversations.v1
        .services(serviceSid)
        .conversations
        .create({
          friendlyName: conversation.friendlyName || undefined,
          uniqueName: conversation.uniqueName || undefined,
          attributes: conversation.attributes,
        });

      // Update local conversation with Twilio SID
      await db.conversation.update({
        where: { id: conversationId },
        data: {
          twilioSid: twilioConversation.sid,
          chatServiceSid: serviceSid,
        },
      });

      return twilioConversation;
    } catch (error) {
      console.error('Error creating Twilio conversation:', error);
      throw error;
    }
  }

  // Add participant to Twilio conversation
  static async addParticipantToConversation(conversationId: string, userId: string) {
    if (!TwilioService.isBasicConfigured()) {
      throw new Error('Twilio not configured for basic operations');
    }

    try {
      if (!twilioClient || !serviceSid) {
        throw new Error('Twilio client or service not available');
      }

      const conversation = await db.conversation.findUnique({
        where: { id: conversationId },
      });

      const user = await db.user.findUnique({
        where: { id: userId },
      });

      if (!conversation || !user) {
        throw new Error('Conversation or user not found');
      }

      if (!conversation.twilioSid) {
        throw new Error('Conversation not synced with Twilio');
      }

      // Ensure user exists in Twilio
      await this.createOrSyncUser(userId);

      // Add participant to Twilio conversation
      const twilioParticipant = await twilioClient.conversations.v1
        .services(serviceSid)
        .conversations(conversation.twilioSid)
        .participants
        .create({
          identity: user.identity,
        });

      // Update local participant with Twilio SID
      await db.participant.updateMany({
        where: {
          conversationId,
          userId,
        },
        data: {
          twilioSid: twilioParticipant.sid,
          identity: user.identity,
        },
      });

      return twilioParticipant;
    } catch (error) {
      console.error('Error adding participant to Twilio conversation:', error);
      throw error;
    }
  }

  // Remove participant from Twilio conversation
  static async removeParticipantFromConversation(conversationId: string, userId: string) {
    if (!TwilioService.isBasicConfigured()) {
      throw new Error('Twilio not configured for basic operations');
    }

    try {
      if (!twilioClient || !serviceSid) {
        throw new Error('Twilio client or service not available');
      }

      const conversation = await db.conversation.findUnique({
        where: { id: conversationId },
      });

      const participant = await db.participant.findUnique({
        where: {
          userId_conversationId: {
            userId,
            conversationId,
          },
        },
      });

      if (!conversation || !participant) {
        throw new Error('Conversation or participant not found');
      }

      if (!conversation.twilioSid) {
        throw new Error('Conversation not synced with Twilio');
      }

      if (!participant.twilioSid || participant.twilioSid.startsWith('MB_')) {
        // Participant not synced with Twilio, just return
        return { success: true };
      }

      // Remove participant from Twilio conversation
      await twilioClient.conversations.v1
        .services(serviceSid)
        .conversations(conversation.twilioSid)
        .participants(participant.twilioSid)
        .remove();

      return { success: true };
    } catch (error) {
      console.error('Error removing participant from Twilio conversation:', error);
      throw error;
    }
  }

  // Send message via Twilio
  static async sendMessage(conversationId: string, participantId: string, body: string, mediaUrl?: string) {
    if (!twilioClient || !serviceSid) {
      throw new Error('Twilio not configured');
    }

    try {
      const conversation = await db.conversation.findUnique({
        where: { id: conversationId },
      });

      const participant = await db.participant.findUnique({
        where: { id: participantId },
        include: { user: true },
      });

      if (!conversation || !participant) {
        throw new Error('Conversation or participant not found');
      }

      if (!conversation.twilioSid) {
        throw new Error('Conversation not synced with Twilio');
      }

      // Send message via Twilio
      const messageData: any = {
        author: participant.user.identity,
        body,
      };

      if (mediaUrl) {
        messageData.mediaSid = mediaUrl; // This would be a Media SID
      }

      const twilioMessage = await twilioClient.conversations.v1
        .services(serviceSid)
        .conversations(conversation.twilioSid)
        .messages
        .create(messageData);

      // Store message in local database
      const localMessage = await db.message.create({
        data: {
          body,
          author: participant.user.identity,
          attributes: '{}',
          index: twilioMessage.index || 0,
          conversationId,
          participantId,
          twilioSid: twilioMessage.sid,
          accountSid: accountSid!,
          media: mediaUrl ? JSON.stringify([{ url: mediaUrl }]) : undefined,
        },
      });

      return {
        twilioMessage,
        localMessage: {
          ...localMessage,
          attributes: JSON.parse(localMessage.attributes),
        },
      };
    } catch (error) {
      console.error('Error sending message via Twilio:', error);
      throw error;
    }
  }

  // Sync conversation messages from Twilio
  static async syncConversationMessages(conversationId: string) {
    if (!twilioClient || !serviceSid) {
      throw new Error('Twilio not configured');
    }

    try {
      const conversation = await db.conversation.findUnique({
        where: { id: conversationId },
      });

      if (!conversation || !conversation.twilioSid) {
        throw new Error('Conversation not found or not synced with Twilio');
      }

      // Fetch messages from Twilio
      const twilioMessages = await twilioClient.conversations.v1
        .services(serviceSid)
        .conversations(conversation.twilioSid)
        .messages
        .list({ limit: 100 });

      // Sync each message to local database
      for (const message of twilioMessages) {
        const existingMessage = await db.message.findUnique({
          where: { twilioSid: message.sid },
        });

        if (!existingMessage) {
          // Find participant by author identity
          const participant = await db.participant.findFirst({
            where: {
              conversationId,
              identity: message.author,
            },
          });

          await db.message.create({
            data: {
              body: message.body || null,
              author: message.author,
              attributes: message.attributes || '{}',
              index: message.index || 0,
              conversationId,
              participantId: participant?.id || null,
              twilioSid: message.sid,
              accountSid: message.accountSid,
              media: message.media ? JSON.stringify(message.media) : undefined,
              createdAt: new Date(message.dateCreated),
              updatedAt: message.dateUpdated ? new Date(message.dateUpdated) : null,
            },
          });
        }
      }

      return twilioMessages.length;
    } catch (error) {
      console.error('Error syncing messages from Twilio:', error);
      throw error;
    }
  }

  // Check Twilio configuration
  static isConfigured(): boolean {
    return !!(accountSid && authToken && apiKey && apiSecret && serviceSid);
  }

  // Check if Twilio is configured for basic operations (conversations, participants)
  static isBasicConfigured(): boolean {
    return !!(accountSid && authToken && serviceSid);
  }

  // Get Twilio client (for direct access if needed)
  static getClient() {
    return twilioClient;
  }
} 