import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { ConversationType, Prisma } from "@prisma/client";
import { JwtUser } from "../../common/types/jwt-user.type";
import { PrismaService } from "../../prisma/prisma.service";
import { RedisService } from "../../redis/redis.service";
import { CreateConversationDto } from "./dto/create-conversation.dto";
import { MessageQueryDto } from "./dto/message-query.dto";
import { SendMessageDto } from "./dto/send-message.dto";

@Injectable()
export class MessagingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService
  ) {}

  getConversations(user: JwtUser) {
    return this.prisma.conversation.findMany({
      where: {
        tenantId: user.tenantId,
        members: { some: { userId: user.sub } }
      },
      include: {
        members: { include: { user: true } },
        messages: { take: 1, orderBy: { createdAt: "desc" } }
      },
      orderBy: { updatedAt: "desc" }
    });
  }

  async createConversation(user: JwtUser, dto: CreateConversationDto) {
    const memberIds = Array.from(new Set([user.sub, ...dto.memberIds]));
    if (dto.type === ConversationType.PRIVATE && memberIds.length !== 2) {
      throw new BadRequestException("Private conversations must have exactly two members.");
    }

    const tenantUsers = await this.prisma.user.count({
      where: {
        tenantId: user.tenantId,
        id: { in: memberIds }
      }
    });
    if (tenantUsers !== memberIds.length) {
      throw new ForbiddenException("All conversation members must belong to your tenant.");
    }

    return this.prisma.conversation.create({
      data: {
        tenantId: user.tenantId,
        type: dto.type,
        title: dto.type === ConversationType.GROUP ? dto.title : undefined,
        members: {
          create: memberIds.map((userId) => ({ userId }))
        }
      },
      include: { members: true }
    });
  }

  async getMessages(user: JwtUser, conversationId: string, query: MessageQueryDto) {
    await this.assertMember(user, conversationId);
    return this.prisma.message.findMany({
      where: { conversationId, deletedAt: null },
      include: { sender: true, readReceipts: true },
      orderBy: { createdAt: "desc" },
      skip: query.offset,
      take: query.limit
    });
  }

  async sendMessage(user: JwtUser, conversationId: string, dto: SendMessageDto) {
    await this.assertMember(user, conversationId);
    const message = await this.prisma.$transaction(async (tx) => {
      const created = await tx.message.create({
        data: {
          conversationId,
          senderId: user.sub,
          type: dto.type,
          body: dto.body,
          mediaUrl: dto.mediaUrl,
          durationSeconds: dto.durationSeconds,
          metadata: dto.metadata as Prisma.InputJsonObject | undefined
        },
        include: { sender: true }
      });
      await tx.conversation.update({
        where: { id: conversationId },
        data: { updatedAt: new Date() }
      });
      return created;
    });

    await this.redis.client.publish(
      "push-notifications",
      JSON.stringify({
        tenantId: user.tenantId,
        type: "message.created",
        conversationId,
        senderId: user.sub
      })
    );

    return message;
  }

  async markConversationRead(user: JwtUser, conversationId: string) {
    await this.assertMember(user, conversationId);
    const latest = await this.prisma.message.findFirst({
      where: { conversationId },
      orderBy: { createdAt: "desc" }
    });

    await this.prisma.conversationMember.update({
      where: { conversationId_userId: { conversationId, userId: user.sub } },
      data: { lastReadAt: new Date() }
    });

    if (latest) {
      await this.prisma.messageReadReceipt.upsert({
        where: { messageId_userId: { messageId: latest.id, userId: user.sub } },
        update: { readAt: new Date() },
        create: { messageId: latest.id, userId: user.sub }
      });
    }

    return { success: true };
  }

  async setPresence(userId: string, online: boolean) {
    const key = `presence:${userId}`;
    if (online) {
      await this.redis.client.set(key, "online", "EX", 60);
      return;
    }
    await this.redis.client.del(key);
  }

  async getPresence(user: JwtUser, userId: string) {
    const target = await this.prisma.user.findFirst({
      where: {
        id: userId,
        tenantId: user.tenantId
      },
      select: { id: true }
    });
    if (!target) throw new NotFoundException("User not found.");

    const value = await this.redis.client.get(`presence:${userId}`);
    return {
      userId,
      online: value === "online"
    };
  }

  async assertMember(user: JwtUser, conversationId: string) {
    const member = await this.prisma.conversationMember.findFirst({
      where: {
        conversationId,
        userId: user.sub,
        conversation: { tenantId: user.tenantId }
      }
    });
    if (!member) throw new ForbiddenException("You are not a member of this conversation.");
    return member;
  }

  async getConversationOrThrow(conversationId: string) {
    const conversation = await this.prisma.conversation.findUnique({ where: { id: conversationId } });
    if (!conversation) throw new NotFoundException("Conversation not found.");
    return conversation;
  }
}
