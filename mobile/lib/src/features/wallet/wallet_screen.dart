import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../shared/ui/money.dart';
import '../../shared/ui/section_header.dart';
import '../payments/payments_repository.dart';

class WalletScreen extends ConsumerWidget {
  const WalletScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final wallet = ref.watch(walletProvider);
    final transactions = ref.watch(transactionsProvider);

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 20),
      children: [
        wallet.when(
          data: (data) => Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              color: Theme.of(context).colorScheme.primary,
              borderRadius: BorderRadius.circular(8),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('Available balance', style: TextStyle(color: Colors.white70)),
                const SizedBox(height: 8),
                Text(
                  money(num.tryParse('${data['balance']}') ?? 0),
                  style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                        color: Colors.white,
                        fontWeight: FontWeight.w900,
                      ),
                ),
                const SizedBox(height: 6),
                Text('Held in escrow: ${money(num.tryParse('${data['heldBalance']}') ?? 0)}',
                    style: const TextStyle(color: Colors.white70)),
              ],
            ),
          ),
          loading: () => const LinearProgressIndicator(),
          error: (_, __) => const Text('Wallet is unavailable.'),
        ),
        const SizedBox(height: 14),
        Row(
          children: [
            Expanded(
              child: FilledButton.icon(
                onPressed: () {},
                icon: const Icon(Icons.phone_android),
                label: const Text('M-PESA'),
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: OutlinedButton.icon(
                onPressed: () {},
                icon: const Icon(Icons.lock_outline),
                label: const Text('Escrow'),
              ),
            ),
          ],
        ),
        const SizedBox(height: 20),
        const SectionHeader(title: 'Transactions'),
        const SizedBox(height: 10),
        transactions.when(
          data: (items) => Column(
            children: [
              for (final item in items)
                ListTile(
                  contentPadding: const EdgeInsets.symmetric(horizontal: 12),
                  tileColor: Theme.of(context).colorScheme.surface,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                  leading: const Icon(Icons.receipt_long_outlined),
                  title: Text('${item['purpose'] ?? 'PAYMENT'}'),
                  subtitle: Text('${item['status'] ?? 'PENDING'}'),
                  trailing: Text(money(item['amount'] as num? ?? 0), style: const TextStyle(fontWeight: FontWeight.w800)),
                ),
            ],
          ),
          loading: () => const LinearProgressIndicator(),
          error: (_, __) => const Text('Transactions are unavailable.'),
        ),
      ],
    );
  }
}
