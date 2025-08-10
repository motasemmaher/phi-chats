import { db } from '../database';
import { z } from 'zod';
import { TwilioService } from './twilio.service';

// Define enum inline
enum ConversationState {
  INITIALIZING = 'INITIALIZING',
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  CLOSED = 'CLOSED'
}

// Validation schemas
export const CreateConversationSchema = z.object({
  friendlyName: z.string().min(1).max(256).optional(),
  uniqueName: z.string().min(1).max(256).optional(),
  attributes: z.record(z.string(), z.any()).optional(),
  creatorId: z.string(),
});

export const UpdateConversationSchema = z.object({
  friendlyName: z.string().min(1).max(256).optional(),
  attributes: z.record(z.string(), z.any()).optional(),
  state: z.nativeEnum(ConversationState).optional(),
});

export type CreateConversationInput = z.infer<typeof CreateConversationSchema>;
export type UpdateConversationInput = z.infer<typeof UpdateConversationSchema>;

export class ConversationService {
  // Create a new conversation
  static async createConversation(input: CreateConversationInput) {
    const validated = CreateConversationSchema.parse(input);
    
    // Create conversation in Twilio first (if Twilio is configured)
    let twilioSid: string;
    
    if (TwilioService.isConfigured()) {
      try {
        const twilioConversation = await TwilioService.createConversationDirect({
          friendlyName: validated.friendlyName,
          uniqueName: validated.uniqueName,
          attributes: validated.attributes || {},
        });
        twilioSid = twilioConversation.sid;
      } catch (error) {
        console.error('Failed to create Twilio conversation:', error);
        // Fall back to generating a temporary SID
        twilioSid = `CH${Math.random().toString(36).substring(2, 34)}`;
      }
    } else {
      // Generate temporary SID if Twilio is not configured
      twilioSid = `CH${Math.random().toString(36).substring(2, 34)}`;
    }
    
    const conversation = await db.conversation.create({
      data: {
        friendlyName: validated.friendlyName,
        uniqueName: validated.uniqueName,
        attributes: JSON.stringify(validated.attributes || {}),
        creatorId: validated.creatorId,
        twilioSid: twilioSid,
      },
      include: {
        creator: true,
        participants: {
          include: {
            user: true,
          },
        },
        _count: {
          select: {
            messages: true,
            participants: true,
          },
        },
      },
    });

    // Auto-add creator as participant
    const participant = await db.participant.create({
      data: {
        userId: validated.creatorId,
        conversationId: conversation.id,
        identity: conversation.creator?.identity,
        roleSid: 'admin',
      },
    });

    // Add creator as participant in Twilio (if configured)
    if (TwilioService.isConfigured() && conversation.creator?.identity) {
      try {
        await TwilioService.addParticipantToConversation(
          conversation.id,
          validated.creatorId
        );
      } catch (error) {
        console.error('Failed to add creator to Twilio conversation:', error);
        // Continue without failing the whole operation
      }
    }

    // Fetch the updated conversation with participants
    const updatedConversation = await db.conversation.findUnique({
      where: { id: conversation.id },
      include: {
        creator: true,
        participants: {
          include: {
            user: true,
          },
        },
        _count: {
          select: {
            messages: true,
            participants: true,
          },
        },
      },
    });

    if (!updatedConversation) {
      throw new Error('Failed to fetch updated conversation');
    }

    return {
      ...updatedConversation,
      attributes: JSON.parse(updatedConversation.attributes),
    };
  }

  // Get conversation by ID
  static async getConversationById(id: string) {
    const conversation = await db.conversation.findUnique({
      where: { id },
      include: {
        creator: true,
        participants: {
          include: {
            user: true,
          },
        },
        messages: {
          orderBy: { index: 'desc' },
          take: 50,
          include: {
            participant: {
              include: {
                user: true,
              },
            },
          },
        },
        _count: {
          select: {
            messages: true,
            participants: true,
          },
        },
      },
    });

    if (!conversation) return null;

    return {
      ...conversation,
      attributes: JSON.parse(conversation.attributes),
      messages: conversation.messages.map(msg => ({
        ...msg,
        attributes: JSON.parse(msg.attributes),
      })),
    };
  }

  // Get conversations for a user
  static async getUserConversations(userId: string) {
    const conversations = await db.conversation.findMany({
      where: {
        participants: {
          some: {
            userId,
          },
        },
      },
      include: {
        creator: true,
        participants: {
          include: {
            user: true,
          },
        },
        messages: {
          orderBy: { index: 'desc' },
          take: 1, // Latest message only
          include: {
            participant: {
              include: {
                user: true,
              },
            },
          },
        },
        _count: {
          select: {
            messages: true,
            participants: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    return conversations.map(conversation => ({
      ...conversation,
      attributes: JSON.parse(conversation.attributes),
      messages: conversation.messages.map(msg => ({
        ...msg,
        attributes: JSON.parse(msg.attributes),
      })),
    }));
  }

  // Get all public conversations
  static async getPublicConversations() {
    const conversations = await db.conversation.findMany({
      where: {
        state: ConversationState.ACTIVE,
      },
      include: {
        creator: true,
        participants: {
          include: {
            user: true,
          },
        },
        messages: {
          orderBy: { index: 'desc' },
          take: 1,
          include: {
            participant: {
              include: {
                user: true,
              },
            },
          },
        },
        _count: {
          select: {
            messages: true,
            participants: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    return conversations.map(conversation => ({
      ...conversation,
      attributes: JSON.parse(conversation.attributes),
      messages: conversation.messages.map(msg => ({
        ...msg,
        attributes: JSON.parse(msg.attributes),
      })),
    }));
  }

  // Update conversation
  static async updateConversation(id: string, input: UpdateConversationInput) {
    const validated = UpdateConversationSchema.parse(input);
    
    const conversation = await db.conversation.update({
      where: { id },
      data: {
        ...validated,
        attributes: validated.attributes ? JSON.stringify(validated.attributes) : undefined,
      },
      include: {
        creator: true,
        participants: {
          include: {
            user: true,
          },
        },
      },
    });

    return {
      ...conversation,
      attributes: JSON.parse(conversation.attributes),
    };
  }

  // Delete conversation
  static async deleteConversation(id: string) {
    return await db.conversation.delete({
      where: { id },
    });
  }

  // Add participant to conversation
  static async addParticipant(conversationId: string, userId: string) {
    const user = await db.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error('User not found');

    // Ensure user is synced with Twilio first
    await TwilioService.createOrSyncUser(userId);

    // Check if participant already exists using findFirst
    const existingParticipant = await db.participant.findFirst({
      where: {
        userId,
        conversationId,
      },
      include: {
        user: true,
        conversation: true,
      },
    });

    if (existingParticipant) {
      // User is already a participant, return the existing record
      return existingParticipant;
    }

    // Try to create participant, handle unique constraint error
    try {
      const participant = await db.participant.create({
        data: {
          userId,
          conversationId,
          identity: user.identity,
        },
        include: {
          user: true,
          conversation: true,
        },
      });

      // Sync with Twilio
      try {
        await TwilioService.addParticipantToConversation(conversationId, userId);
      } catch (error) {
        console.error('Failed to sync participant with Twilio:', error);
        // Continue without failing - participant is added locally
      }

      return participant;
    } catch (error: any) {
      // If unique constraint error, fetch and return existing participant
      if (error.code === 'P2002') {
        const existingParticipant = await db.participant.findFirst({
          where: {
            userId,
            conversationId,
          },
          include: {
            user: true,
            conversation: true,
          },
        });
        
        if (existingParticipant) {
          return existingParticipant;
        }
      }
      
      // Re-throw if it's not a unique constraint error or if we can't find the existing participant
      throw error;
    }
  }

  // Remove participant from conversation
  static async removeParticipant(conversationId: string, userId: string) {
    return await db.participant.delete({
      where: {
        userId_conversationId: {
          userId,
          conversationId,
        },
      },
    });
  }
} 