import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/network/api_providers.dart';

final conversationsProvider = FutureProvider<List<Map<String, dynamic>>>((ref) async {
  try {
    final client = ref.watch(apiClientProvider);
    final response = await client.get('/messaging/conversations');
    return (response as List<dynamic>).cast<Map<String, dynamic>>();
  } catch (_) {
    return [
      {
        'title': 'Samsung order',
        'type': 'ORDER',
        'messages': [
          {'body': 'Can you deliver to Westlands today?'}
        ],
      },
      {
        'title': 'Mara View booking',
        'type': 'PRIVATE',
        'messages': [
          {'body': 'Your room is held pending M-PESA payment.'}
        ],
      },
    ];
  }
});
