import { Body, Controller, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtUser } from "../../common/types/jwt-user.type";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { CreateConversationDto } from "./dto/create-conversation.dto";
import { MessageQueryDto } from "./dto/message-query.dto";
import { SendMessageDto } from "./dto/send-message.dto";
import { MessagingService } from "./messaging.service";

@ApiBearerAuth()
@ApiTags("messaging")
@UseGuards(JwtAuthGuard)
@Controller("messaging")
export class MessagingController {
  constructor(private readonly messagingService: MessagingService) {}

  @Get("conversations")
  getConversations(@CurrentUser() user: JwtUser) {
    return this.messagingService.getConversations(user);
  }

  @Post("conversations")
  createConversation(@CurrentUser() user: JwtUser, @Body() dto: CreateConversationDto) {
    return this.messagingService.createConversation(user, dto);
  }

  @Get("conversations/:id/messages")
  getMessages(@CurrentUser() user: JwtUser, @Param("id") id: string, @Query() query: MessageQueryDto) {
    return this.messagingService.getMessages(user, id, query);
  }

  @Post("conversations/:id/messages")
  sendMessage(@CurrentUser() user: JwtUser, @Param("id") id: string, @Body() dto: SendMessageDto) {
    return this.messagingService.sendMessage(user, id, dto);
  }

  @Post("conversations/:id/read")
  markRead(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    return this.messagingService.markConversationRead(user, id);
  }

  @Get("presence/:userId")
  getPresence(@CurrentUser() user: JwtUser, @Param("userId") userId: string) {
    return this.messagingService.getPresence(user, userId);
  }
}
