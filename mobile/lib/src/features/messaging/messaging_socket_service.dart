import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:socket_io_client/socket_io_client.dart' as io;

import '../../core/config/app_config.dart';
import '../auth/auth_controller.dart';

final messagingSocketProvider = Provider<MessagingSocketService>((ref) {
  final token = ref.watch(authControllerProvider).accessToken;
  return MessagingSocketService(token: token);
});

class MessagingSocketService {
  MessagingSocketService({required this.token});

  final String? token;
  io.Socket? _socket;

  io.Socket connect() {
    final existing = _socket;
    if (existing != null && existing.connected) return existing;

    final socket = io.io(
      '${AppConfig.socketBaseUrl}/messaging',
      io.OptionBuilder()
          .setTransports(['websocket'])
          .disableAutoConnect()
          .setAuth({'token': token})
          .build(),
    );
    socket.connect();
    _socket = socket;
    return socket;
  }

  void joinConversation(String conversationId) {
    connect().emit('conversation.join', {'conversationId': conversationId});
  }

  void sendMessage(String conversationId, String body) {
    connect().emit('message.send', {
      'conversationId': conversationId,
      'message': {'type': 'TEXT', 'body': body},
    });
  }

  void startTyping(String conversationId) {
    connect().emit('typing.start', {'conversationId': conversationId});
  }

  void markRead(String conversationId) {
    connect().emit('message.read', {'conversationId': conversationId});
  }

  void dispose() {
    _socket?.dispose();
    _socket = null;
  }
}
