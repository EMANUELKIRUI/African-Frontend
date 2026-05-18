import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import { JwtUser } from "../../common/types/jwt-user.type";
import { SendMessageDto } from "./dto/send-message.dto";
import { MessagingService } from "./messaging.service";

type AuthSocket = Socket & { user?: JwtUser };

@WebSocketGateway({ namespace: "messaging", cors: { origin: true, credentials: true } })
export class MessagingGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly messagingService: MessagingService
  ) {}

  async handleConnection(client: AuthSocket) {
    const token = this.extractToken(client);
    if (!token) return client.disconnect(true);

    try {
      client.user = await this.jwt.verifyAsync<JwtUser>(token, {
        secret: this.config.get<string>("JWT_ACCESS_SECRET")
      });
      await this.messagingService.setPresence(client.user.sub, true);
      client.join(`user:${client.user.sub}`);
      this.server.emit("presence.updated", { userId: client.user.sub, online: true });
    } catch {
      client.disconnect(true);
    }
  }

  async handleDisconnect(client: AuthSocket) {
    if (!client.user) return;
    await this.messagingService.setPresence(client.user.sub, false);
    this.server.emit("presence.updated", { userId: client.user.sub, online: false });
  }

  @SubscribeMessage("conversation.join")
  async joinConversation(@ConnectedSocket() client: AuthSocket, @MessageBody() body: { conversationId: string }) {
    if (!client.user) return;
    await this.messagingService.assertMember(client.user, body.conversationId);
    await client.join(`conversation:${body.conversationId}`);
    return { joined: true };
  }

  @SubscribeMessage("message.send")
  async sendMessage(
    @ConnectedSocket() client: AuthSocket,
    @MessageBody() body: { conversationId: string; message: SendMessageDto }
  ) {
    if (!client.user) return;
    const message = await this.messagingService.sendMessage(client.user, body.conversationId, body.message);
    this.server.to(`conversation:${body.conversationId}`).emit("message.received", message);
    return message;
  }

  @SubscribeMessage("typing.start")
  async typingStart(@ConnectedSocket() client: AuthSocket, @MessageBody() body: { conversationId: string }) {
    if (!client.user) return;
    await this.messagingService.assertMember(client.user, body.conversationId);
    client.to(`conversation:${body.conversationId}`).emit("typing.started", {
      conversationId: body.conversationId,
      userId: client.user.sub
    });
  }

  @SubscribeMessage("typing.stop")
  async typingStop(@ConnectedSocket() client: AuthSocket, @MessageBody() body: { conversationId: string }) {
    if (!client.user) return;
    client.to(`conversation:${body.conversationId}`).emit("typing.stopped", {
      conversationId: body.conversationId,
      userId: client.user.sub
    });
  }

  @SubscribeMessage("message.read")
  async messageRead(@ConnectedSocket() client: AuthSocket, @MessageBody() body: { conversationId: string }) {
    if (!client.user) return;
    await this.messagingService.markConversationRead(client.user, body.conversationId);
    this.server.to(`conversation:${body.conversationId}`).emit("message.read", {
      conversationId: body.conversationId,
      userId: client.user.sub,
      readAt: new Date().toISOString()
    });
  }

  private extractToken(client: Socket) {
    const authToken = client.handshake.auth?.token;
    const header = client.handshake.headers.authorization;
    if (typeof authToken === "string") return authToken;
    if (typeof header === "string" && header.startsWith("Bearer ")) return header.slice(7);
    return null;
  }
}
