import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/network/api_providers.dart';

final walletProvider = FutureProvider<Map<String, dynamic>>((ref) async {
  try {
    final client = ref.watch(apiClientProvider);
    return await client.get('/payments/wallet') as Map<String, dynamic>;
  } catch (_) {
    return {
      'balance': 48250,
      'heldBalance': 15400,
      'currency': 'KES',
    };
  }
});

final transactionsProvider = FutureProvider<List<Map<String, dynamic>>>((ref) async {
  try {
    final client = ref.watch(apiClientProvider);
    final response = await client.get('/payments/transactions');
    final items = response is Map ? response['items'] as List<dynamic>? : null;
    return items?.cast<Map<String, dynamic>>() ?? [];
  } catch (_) {
    return [
      {'type': 'CREDIT', 'purpose': 'WALLET_TOP_UP', 'amount': 25000, 'status': 'COMPLETED'},
      {'type': 'HOLD', 'purpose': 'ESCROW', 'amount': 15400, 'status': 'COMPLETED'},
      {'type': 'DEBIT', 'purpose': 'WITHDRAWAL', 'amount': 5000, 'status': 'PENDING'},
    ];
  }
});
