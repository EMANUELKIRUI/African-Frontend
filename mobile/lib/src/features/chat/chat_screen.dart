import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../messaging/messaging_repository.dart';

class ChatScreen extends ConsumerWidget {
  const ChatScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final conversations = ref.watch(conversationsProvider);

    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 8, 16, 12),
          child: SearchBar(
            leading: const Icon(Icons.search),
            hintText: 'Search chats, orders, support',
            trailing: [
              IconButton(
                tooltip: 'New group',
                onPressed: () {},
                icon: const Icon(Icons.group_add_outlined),
              ),
            ],
          ),
        ),
        Expanded(
          child: conversations.when(
            data: (items) => ListView.separated(
              padding: const EdgeInsets.fromLTRB(16, 0, 16, 20),
              itemCount: items.length,
              separatorBuilder: (_, __) => const SizedBox(height: 10),
              itemBuilder: (context, index) {
                final item = items[index];
                return ListTile(
                  tileColor: Theme.of(context).colorScheme.surface,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                  leading: CircleAvatar(
                    child: Text('${index + 1}'),
                  ),
                  title: Text((item['title'] as String?) ?? 'Conversation'),
                  subtitle: Text(_preview(item), maxLines: 1, overflow: TextOverflow.ellipsis),
                  trailing: const Icon(Icons.chevron_right),
                  onTap: () => showModalBottomSheet(
                    context: context,
                    showDragHandle: true,
                    builder: (_) => _ConversationSheet(title: (item['title'] as String?) ?? 'Conversation'),
                  ),
                );
              },
            ),
            loading: () => const Center(child: CircularProgressIndicator()),
            error: (_, __) => const Center(child: Text('Chat is unavailable.')),
          ),
        ),
      ],
    );
  }

  String _preview(Map<String, dynamic> item) {
    final messages = item['messages'];
    if (messages is List && messages.isNotEmpty && messages.first is Map) {
      return ((messages.first as Map)['body'] as String?) ?? 'Voice note or media';
    }
    return 'Tap to open secure messaging';
  }
}

class _ConversationSheet extends StatelessWidget {
  const _ConversationSheet({required this.title});

  final String title;

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(title, style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800)),
            const SizedBox(height: 16),
            const Align(
              alignment: Alignment.centerLeft,
              child: _Bubble(text: 'Is this listing still available?'),
            ),
            const Align(
              alignment: Alignment.centerRight,
              child: _Bubble(text: 'Yes. You can pay with escrow today.'),
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                IconButton.filledTonal(
                  tooltip: 'Voice note',
                  onPressed: () {},
                  icon: const Icon(Icons.mic_none),
                ),
                const SizedBox(width: 8),
                const Expanded(
                  child: TextField(
                    decoration: InputDecoration(hintText: 'Message'),
                  ),
                ),
                const SizedBox(width: 8),
                IconButton.filled(
                  tooltip: 'Send',
                  onPressed: () {},
                  icon: const Icon(Icons.send),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _Bubble extends StatelessWidget {
  const _Bubble({required this.text});

  final String text;

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.all(12),
      constraints: const BoxConstraints(maxWidth: 280),
      decoration: BoxDecoration(
        color: Theme.of(context).colorScheme.surfaceContainerHighest,
        borderRadius: BorderRadius.circular(8),
      ),
      child: Text(text),
    );
  }
}
