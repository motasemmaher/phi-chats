import { db } from '../../../database';
import { CreateChannelInput } from '../schema/channel.schema';
import { TwilioService } from '../../../services/twilio.service';

export class ChannelService {
  static async createChannel(data: CreateChannelInput) {
    try {
      // Check if channel with unique name already exists
      const existingChannel = await db.conversation.findUnique({
        where: { uniqueName: data.uniqueName },
      });

      if (existingChannel) {
        throw new Error('Channel with this unique name already exists');
      }

      // Create new channel (conversation) in local database first
      const channel = await db.conversation.create({
        data: {
          friendlyName: data.friendlyName,
          uniqueName: data.uniqueName,
          creatorId: data.creatorId,
          attributes: data.attributes,
          state: 'ACTIVE',
          twilioSid: `CH_${Date.now()}`, // Temporary SID
          chatServiceSid: 'IS_default',
          messagingServiceSid: 'MG_default',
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

      // Create channel in Twilio if Twilio is configured
      if (TwilioService.isBasicConfigured()) {
        try {
          const twilioConversation = await TwilioService.createConversationDirect({
            friendlyName: data.friendlyName,
            uniqueName: data.uniqueName,
            attributes: data.attributes ? JSON.parse(data.attributes) : {},
          });

          // Update local channel with real Twilio SID
          await db.conversation.update({
            where: { id: channel.id },
            data: {
              twilioSid: twilioConversation.sid,
              chatServiceSid: twilioConversation.chatServiceSid,
            },
          });

          // Update the channel object with the real Twilio SID
          channel.twilioSid = twilioConversation.sid;
          channel.chatServiceSid = twilioConversation.chatServiceSid;
        } catch (twilioError) {
          console.error('❌ Failed to create channel in Twilio:', twilioError);
          // Continue with local creation even if Twilio fails
        }
      }

      // Add creator as first participant
      await db.participant.create({
        data: {
          userId: data.creatorId,
          conversationId: channel.id,
          identity: data.creatorId,
          attributes: '{}',
          roleSid: 'RL_admin', // Creator is admin
          twilioSid: `MB_${Date.now()}_${data.creatorId}`,
        },
      });

      // Add creator to Twilio conversation if Twilio is configured and we have a real Twilio SID
      if (TwilioService.isBasicConfigured() && channel.twilioSid && !channel.twilioSid.startsWith('CH_')) {
        try {
          await TwilioService.addParticipantToConversation(channel.id, data.creatorId);
        } catch {
          console.error('Failed to add creator to Twilio conversation');
        }
      } 

      // Return the channel with participants
      return await db.conversation.findUnique({
        where: { id: channel.id },
        include: {
          creator: true,
          participants: {
            include: {
              user: true,
            },
          },
        },
      });
    } catch (error) {
      if (error instanceof Error && error.message.includes('Unique constraint failed')) {
        throw new Error('Channel with this unique name already exists');
      }
      throw error;
    }
  }

  static async getChannels() {
    return await db.conversation.findMany({
      where: {
        uniqueName: {
          not: {
            startsWith: '1v1_',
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
        _count: {
          select: {
            participants: true,
            messages: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async getChannelById(channelId: string) {
    return await db.conversation.findUnique({
      where: { id: channelId },
      include: {
        creator: true,
        participants: {
          include: {
            user: true,
          },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 50,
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

  static async getChannelsByUser(userId: string) {
    const participations = await db.participant.findMany({
      where: { userId },
      include: {
        conversation: {
          include: {
            creator: true,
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

    return participations
      .map(p => p.conversation)
      .filter(conv => conv && !conv.uniqueName?.startsWith('1v1_'))
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }

  static async joinChannel(channelId: string, userId: string) {
    // Check if user is already a participant
    const existingParticipant = await db.participant.findUnique({
      where: {
        userId_conversationId: {
          userId,
          conversationId: channelId,
        },
      },
      include: {
        user: true,
      },
    });

    if (existingParticipant) {
      // User is already a participant, return the existing participant data
      return existingParticipant;
    }

    // Check if channel exists and is not a 1v1 chat
    const channel = await db.conversation.findUnique({
      where: { id: channelId },
    });

    if (!channel) {
      throw new Error('Channel not found');
    }

    if (channel.uniqueName?.startsWith('1v1_')) {
      throw new Error('Cannot join a 1v1 chat as a channel');
    }

    // Create participant in local database
    const participant = await db.participant.create({
      data: {
        userId,
        conversationId: channelId,
        identity: userId,
        attributes: '{}',
        roleSid: 'RL_member', // Default role for new members
        twilioSid: `MB_${Date.now()}_${userId}`,
      },
      include: {
        user: true,
      },
    });

    // Add participant to Twilio conversation if Twilio is configured
    if (TwilioService.isBasicConfigured() && channel.twilioSid && !channel.twilioSid.startsWith('CH_')) {
      try {
        await TwilioService.addParticipantToConversation(channelId, userId);
      } catch (twilioError) {
        console.error('Failed to add participant to Twilio conversation:', twilioError);
        // Continue even if Twilio participant creation fails
      }
    }

    return participant;
  }

  static async leaveChannel(channelId: string, userId: string) {
    // Check if user is a participant
    const existingParticipant = await db.participant.findUnique({
      where: {
        userId_conversationId: {
          userId,
          conversationId: channelId,
        },
      },
      include: {
        conversation: true,
      },
    });

    if (!existingParticipant) {
      throw new Error('User is not a participant in this channel');
    }

    // Check if channel exists and is not a 1v1 chat
    if (existingParticipant.conversation.uniqueName?.startsWith('1v1_')) {
      throw new Error('Cannot leave a 1v1 chat');
    }

    // Check if user is the creator (prevent creator from leaving)
    if (existingParticipant.conversation.creatorId === userId) {
      throw new Error('Channel creator cannot leave the channel');
    }

    // Remove participant from Twilio conversation if Twilio is configured
    if (TwilioService.isBasicConfigured() && existingParticipant.conversation.twilioSid && !existingParticipant.conversation.twilioSid.startsWith('CH_')) {
      try {
        await TwilioService.removeParticipantFromConversation(channelId, userId);
      } catch (twilioError) {
        console.error('Failed to remove participant from Twilio conversation:', twilioError);
        // Continue even if Twilio participant removal fails
      }
    }

    // Remove participant from local database
    await db.participant.delete({
      where: {
        userId_conversationId: {
          userId,
          conversationId: channelId,
        },
      },
    });

    return { success: true, message: 'Successfully left the channel' };
  }

} 