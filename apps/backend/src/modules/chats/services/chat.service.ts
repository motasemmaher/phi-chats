import { db } from '../../../database';
import { CreateChatInput } from '../schema/chat.schema';
import { TwilioService } from '../../../services/twilio.service';

export class ChatService {
  static async createChat(data: CreateChatInput) {
    // Create a unique conversation name for 1v1 chat
    const sortedIds = data.participantIds.sort();
    const uniqueName = `1v1_${sortedIds.join('_')}`;    
    // Check if chat already exists - this ensures the same chat ID is shared between users
    const existingChat = await db.conversation.findUnique({
      where: { uniqueName },
      include: {
        participants: {
          include: {
            user: true,
          },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    if (existingChat) {
      return existingChat;
    }
    // Create new conversation in local database first
    const conversation = await db.conversation.create({
      data: {
        friendlyName: `Chat between ${data.participantIds.join(' and ')}`,
        uniqueName,
        attributes: JSON.stringify({
          ...JSON.parse(data.attributes),
          isPublic: data.isPublic,
          type: '1v1',
        }),
        state: 'ACTIVE',
        twilioSid: `CH_${Date.now()}`, // Temporary SID
        chatServiceSid: 'IS_default',
        messagingServiceSid: 'MG_default',
      },
    });

    // Create conversation in Twilio if Twilio is configured
    if (TwilioService.isBasicConfigured()) {
      try {
        const twilioConversation = await TwilioService.createConversationDirect({
          friendlyName: `Chat between ${data.participantIds.join(' and ')}`,
          uniqueName,
          attributes: {
            ...JSON.parse(data.attributes),
            isPublic: data.isPublic,
            type: '1v1',
          },
        });

        // Update local conversation with real Twilio SID
        await db.conversation.update({
          where: { id: conversation.id },
          data: {
            twilioSid: twilioConversation.sid,
            chatServiceSid: twilioConversation.chatServiceSid,
          },
        });

        // Update the conversation object with the real Twilio SID
        conversation.twilioSid = twilioConversation.sid;
        conversation.chatServiceSid = twilioConversation.chatServiceSid;
        
      } catch (twilioError) {
        console.error('❌ Failed to create chat in Twilio:', twilioError);
        // Continue with local creation even if Twilio fails
      }
    }

    // Add participants to the shared conversation
    for (const userId of data.participantIds) {
      await db.participant.create({
        data: {
          userId,
          conversationId: conversation.id,
          identity: userId,
          attributes: '{}',
          twilioSid: `MB_${Date.now()}_${userId}`,
        },
      });
    }

    // Add participants to Twilio conversation if Twilio is configured and we have a real Twilio SID
    if (TwilioService.isBasicConfigured() && conversation.twilioSid && !conversation.twilioSid.startsWith('CH_')) {
      for (const userId of data.participantIds) {
        try {
          await TwilioService.addParticipantToConversation(conversation.id, userId);
        } catch (twilioError) {
          console.error(`❌ Failed to add participant ${userId} to Twilio conversation:`, twilioError);
          // Continue even if Twilio participant creation fails
        }
      }
    }

    // Return the conversation with participants
    const finalConversation = await db.conversation.findUnique({
      where: { id: conversation.id },
      include: {
        participants: {
          include: {
            user: true,
          },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    return finalConversation;
  }

  static async getChatsByUser(userId: string) {
    // Get all conversations where user is a participant
    const participations = await db.participant.findMany({
      where: { userId },
      include: {
        conversation: {
          include: {
            participants: {
              include: {
                user: true,
              },
            },
            messages: {
              orderBy: { createdAt: 'desc' },
              take: 1,
            },
          },
        },
      },
    });

    // Extract conversations and filter for 1v1 chats only
    const conversations = participations
      .map(p => p.conversation)
      .filter(conv => conv.uniqueName?.startsWith('1v1_'))
      .map(conv => {
        // Get the other participant (not the current user)
        const otherParticipant = conv.participants.find(p => p.userId !== userId);
        return {
          ...conv,
          otherParticipant: otherParticipant?.user || null,
        };
      })
      .sort((a, b) => {
        const aLastMessage = a.messages[0];
        const bLastMessage = b.messages[0];
        
        // First sort by last message date (most recent first)
        if (aLastMessage && bLastMessage) {
          const aTime = new Date(aLastMessage.createdAt).getTime();
          const bTime = new Date(bLastMessage.createdAt).getTime();
          if (aTime !== bTime) {
            return bTime - aTime;
          }
        } else if (aLastMessage) {
          return -1; // a has messages, b doesn't
        } else if (bLastMessage) {
          return 1; // b has messages, a doesn't
        }
        
        // If no messages or same message time, sort by conversation creation date
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });

    return conversations;
  }

  static async getChatById(chatId: string) {
    return await db.conversation.findUnique({
      where: { twilioSid: chatId },
      include: {
        participants: {
          include: {
            user: true,
          },
        },
        messages: {
          orderBy: { createdAt: 'asc' },
          include: {
            participant: {
              include: {
                user: true,
              },
            },
          },
        },
      },
    });
  }

  static async getOrCreate1v1Chat(userId1: string, userId2: string) {
    // Ensure we have exactly 2 unique users
    const participantIds = [...new Set([userId1, userId2])];
    if (participantIds.length !== 2) {
      throw new Error('Must provide exactly 2 different users for 1v1 chat');
    }

    // Validate that both users exist
    const users = await db.user.findMany({
      where: { id: { in: participantIds } },
    });

    if (users.length !== 2) {
      const foundUserIds = users.map(u => u.id);
      const missingUserIds = participantIds.filter(id => !foundUserIds.includes(id));
      throw new Error(`Users not found: ${missingUserIds.join(', ')}`);
    }

    // Check if chat already exists
    const sortedIds = participantIds.sort();
    const uniqueName = `1v1_${sortedIds.join('_')}`;
    
    const existingChat = await db.conversation.findUnique({
      where: { uniqueName },
      include: {
        participants: {
          include: {
            user: true,
          },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    if (existingChat) {
      return existingChat;
    }

    // Create new 1v1 chat
    try {
      const newChat = await this.createChat({
        participantIds,
        isPublic: false, // 1v1 chats are always private
        attributes: JSON.stringify({
          type: '1v1',
          createdBy: 'system',
          participants: participantIds,
        }),
      });

      if (!newChat) {
        throw new Error('Failed to create chat - no chat returned');
      }

      return newChat;
    } catch (error) {
      throw new Error(`Failed to create chat: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static async getUsersForChat(chatId: string, currentUserId: string) {
    const conversation = await db.conversation.findUnique({
      where: { id: chatId },
      include: {
        participants: {
          include: {
            user: true,
          },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    if (!conversation) {
      throw new Error('Chat not found');
    }

    // For 1v1 chats, return the other participant
    if (conversation.uniqueName?.startsWith('1v1_')) {
      const otherParticipant = conversation.participants.find(p => p.userId !== currentUserId);
      return otherParticipant?.user || null;
    }

    // For group chats, return all participants except current user
    return conversation.participants
      .filter(p => p.userId !== currentUserId)
      .map(p => p.user);
  }
} 