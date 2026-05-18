import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../shared/ui/metric_tile.dart';
import '../../shared/ui/section_header.dart';
import '../marketplace/marketplace_repository.dart';
import '../payments/payments_repository.dart';
import '../shell/main_shell.dart';

class HomeScreen extends ConsumerWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final wallet = ref.watch(walletProvider);
    final products = ref.watch(productsProvider);

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 20),
      children: [
        Container(
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            color: Theme.of(context).colorScheme.primaryContainer,
            borderRadius: BorderRadius.circular(8),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('African super marketplace', style: Theme.of(context).textTheme.labelLarge),
              const SizedBox(height: 8),
              Text(
                'Buy, book, stream, chat, and pay with escrow from one mobile app.',
                style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w900),
              ),
              const SizedBox(height: 14),
              FilledButton.icon(
                onPressed: () => ref.read(activeTabProvider.notifier).state = 2,
                icon: const Icon(Icons.storefront),
                label: const Text('Explore'),
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        Wrap(
          runSpacing: 10,
          spacing: 10,
          children: [
            SizedBox(
              width: MediaQuery.sizeOf(context).width / 2 - 21,
              child: wallet.when(
                data: (data) => MetricTile(
                  label: 'Wallet',
                  value: 'KES ${data['balance']}',
                  icon: Icons.account_balance_wallet,
                  color: Colors.teal,
                ),
                loading: () => const MetricTile(label: 'Wallet', value: 'Loading', icon: Icons.account_balance_wallet, color: Colors.teal),
                error: (_, __) => const MetricTile(label: 'Wallet', value: 'Offline', icon: Icons.account_balance_wallet, color: Colors.teal),
              ),
            ),
            SizedBox(
              width: MediaQuery.sizeOf(context).width / 2 - 21,
              child: const MetricTile(label: 'Escrow', value: 'KES 15,400', icon: Icons.verified_user_outlined, color: Colors.green),
            ),
            SizedBox(
              width: MediaQuery.sizeOf(context).width / 2 - 21,
              child: const MetricTile(label: 'Bookings', value: '8 active', icon: Icons.event_available_outlined, color: Colors.indigo),
            ),
            SizedBox(
              width: MediaQuery.sizeOf(context).width / 2 - 21,
              child: const MetricTile(label: 'Live', value: '98.7K', icon: Icons.live_tv_outlined, color: Colors.deepOrange),
            ),
          ],
        ),
        const SizedBox(height: 20),
        const SectionHeader(title: 'Recommended now'),
        const SizedBox(height: 10),
        products.when(
          data: (items) => Column(
            children: [
              for (final item in items.take(3))
                Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: _QuickListing(item: item),
                ),
            ],
          ),
          loading: () => const LinearProgressIndicator(),
          error: (_, __) => const Text('Recommendations are unavailable.'),
        ),
      ],
    );
  }
}

class _QuickListing extends StatelessWidget {
  const _QuickListing({required this.item});

  final Map<String, dynamic> item;

  @override
  Widget build(BuildContext context) {
    return ListTile(
      tileColor: Theme.of(context).colorScheme.surface,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
      leading: ClipRRect(
        borderRadius: BorderRadius.circular(8),
        child: Image.network(
          _imageFor(item),
          width: 54,
          height: 54,
          fit: BoxFit.cover,
          errorBuilder: (_, __, ___) => const Icon(Icons.image_outlined),
        ),
      ),
      title: Text((item['title'] as String?) ?? 'Marketplace listing', maxLines: 1),
      subtitle: Text((item['location'] as String?) ?? 'Nearby'),
      trailing: const Icon(Icons.chevron_right),
    );
  }

  String _imageFor(Map<String, dynamic> item) {
    final media = item['media'];
    if (media is List && media.isNotEmpty && media.first is Map) {
      return ((media.first as Map)['url'] as String?) ?? '';
    }
    return (item['image'] as String?) ?? '';
  }
}
