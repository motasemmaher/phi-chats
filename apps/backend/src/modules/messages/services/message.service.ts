import { db } from '../../../database';
import { CreateMessageInput, UpdateMessageInput } from '../schema/message.schema';
import { TwilioService } from '../../../services/twilio.service';

export class MessageService {
  static async createMessage(data: CreateMessageInput) {
    // Get the next message index for this conversation
    const lastMessage = await db.message.findFirst({
      where: { conversationId: data.conversationId },
      orderBy: { index: 'desc' },
    });

    const nextIndex = (lastMessage?.index || 0) + 1;

    // Get participant and user info
    const participant = await db.participant.findUnique({
      where: { id: data.participantId },
      include: { user: true },
    });

    if (!participant) {
      throw new Error('Participant not found');
    }

    // Create message in local database first
    const message = await db.message.create({
      data: {
        body: data.body,
        conversationId: data.conversationId,
        participantId: data.participantId,
        author: participant.user.identity,
        attributes: data.attributes,
        index: nextIndex,
        media: data.media ? data.media : undefined,
        twilioSid: `IM_${Date.now()}_${data.conversationId}`,
        accountSid: 'AC_default',
      },
      include: {
        participant: {
          include: {
            user: true,
          },
        },
      },
    });

    // Update conversation's updatedAt timestamp
    await db.conversation.update({
      where: { id: data.conversationId },
      data: { updatedAt: new Date() },
    });

    // Send message via Twilio if configured
    if (TwilioService.isBasicConfigured()) {
      try {
        const twilioResult = await TwilioService.sendMessage(
          data.conversationId,
          data.participantId,
          data.body,
          data.media ? JSON.stringify(data.media) : undefined
        );

        // Update local message with real Twilio SID
        if (twilioResult.twilioMessage) {
          await db.message.update({
            where: { id: message.id },
            data: {
              twilioSid: twilioResult.twilioMessage.sid,
              index: twilioResult.twilioMessage.index || nextIndex,
            },
          });

          // Update the message object with the real Twilio SID
          message.twilioSid = twilioResult.twilioMessage.sid;
          message.index = twilioResult.twilioMessage.index || nextIndex;
        }
      } catch (twilioError) {
        console.error('Failed to send message via Twilio:', twilioError);
        // Continue with local message even if Twilio fails
      }
    }

    return message;
  }

  static async getMessagesByConversation(conversationId: string, limit = 50, offset = 0) {
    return await db.message.findMany({
      where: { conversationId },
      include: {
        participant: {
          include: {
            user: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });
  }

  static async getMessageById(messageId: string) {
    return await db.message.findUnique({
      where: { id: messageId },
      include: {
        participant: {
          include: {
            user: true,
          },
        },
      },
    });
  }

  static async updateMessage(messageId: string, data: UpdateMessageInput) {
    const message = await db.message.update({
      where: { id: messageId },
      data: {
        body: data.body,
        attributes: data.attributes,
        updatedAt: new Date(),
      },
      include: {
        participant: {
          include: {
            user: true,
          },
        },
      },
    });

    // Update message in Twilio if configured
    if (TwilioService.isBasicConfigured() && message.twilioSid && !message.twilioSid.startsWith('IM_')) {
      try {
        // Note: Twilio doesn't support message updates, so we might need to handle this differently
        console.log('Message updates not supported in Twilio Conversations API');
      } catch (twilioError) {
        console.error('Failed to update message in Twilio:', twilioError);
      }
    }

    return message;
  }

  static async deleteMessage(messageId: string) {
    const message = await db.message.findUnique({
      where: { id: messageId },
    });

    if (!message) {
      throw new Error('Message not found');
    }

    // Delete message from Twilio if configured
    if (TwilioService.isBasicConfigured() && message.twilioSid && !message.twilioSid.startsWith('IM_')) {
      try {
        // Note: Twilio doesn't support message deletion, so we might need to handle this differently
        console.log('Message deletion not supported in Twilio Conversations API');
      } catch (twilioError) {
        console.error('Failed to delete message in Twilio:', twilioError);
      }
    }

    return await db.message.delete({
      where: { id: messageId },
    });
  }

  static async getLastMessageByConversation(conversationId: string) {
    return await db.message.findFirst({
      where: { conversationId },
      orderBy: { createdAt: 'desc' },
      include: {
        participant: {
          include: {
            user: true,
          },
        },
      },
    });
  }

  static async getMessageCountByConversation(conversationId: string) {
    return await db.message.count({
      where: { conversationId },
    });
  }

  static async updateLastReadMessage(participantId: string, messageIndex: number) {
    return await db.participant.update({
      where: { id: participantId },
      data: {
        lastReadMessageIndex: messageIndex,
        lastReadTimestamp: new Date(),
      },
    });
  }

  static async syncMessagesFromTwilio(conversationId: string) {
    if (!TwilioService.isBasicConfigured()) {
      throw new Error('Twilio not configured');
    }

    try {
      const syncCount = await TwilioService.syncConversationMessages(conversationId);
      return { syncedMessages: syncCount };
    } catch (error) {
      console.error('Failed to sync messages from Twilio:', error);
      throw error;
    }
  }
} 