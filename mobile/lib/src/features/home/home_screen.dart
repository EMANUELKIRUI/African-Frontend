import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../shared/ui/metric_tile.dart';
import '../../shared/ui/section_header.dart';
import '../auth/auth_controller.dart';
import '../auth/auth_sheet.dart';
import '../marketplace/marketplace_repository.dart';
import '../payments/payments_repository.dart';
import '../shell/main_shell.dart';

class HomeScreen extends ConsumerWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final wallet = ref.watch(walletProvider);
    final products = ref.watch(productsProvider);
    final auth = ref.watch(authControllerProvider);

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
              if (!auth.isSignedIn) ...[
                const SizedBox(height: 10),
                Row(
                  children: [
                    Expanded(
                      child: FilledButton.icon(
                        onPressed: () => showAuthSheet(context, mode: AuthSheetMode.register),
                        icon: const Icon(Icons.person_add_alt_1),
                        label: const Text('Register'),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: () => showAuthSheet(context, mode: AuthSheetMode.login),
                        icon: const Icon(Icons.login),
                        label: const Text('Login'),
                      ),
                    ),
                  ],
                ),
              ],
            ],
          ),
        ),
        const SizedBox(height: 16),
        const SectionHeader(title: 'Start here'),
        const SizedBox(height: 10),
        GridView.count(
          crossAxisCount: 4,
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          mainAxisSpacing: 10,
          crossAxisSpacing: 10,
          childAspectRatio: 0.78,
          children: [
            _QuickAction(
              icon: Icons.storefront,
              label: 'Shop',
              onTap: () => ref.read(activeTabProvider.notifier).state = 2,
            ),
            _QuickAction(
              icon: Icons.hotel,
              label: 'Book',
              onTap: () => ref.read(activeTabProvider.notifier).state = 3,
            ),
            _QuickAction(
              icon: Icons.play_circle,
              label: 'Watch',
              onTap: () => ref.read(activeTabProvider.notifier).state = 1,
            ),
            _QuickAction(
              icon: Icons.account_balance_wallet,
              label: 'Pay',
              onTap: () => ref.read(activeTabProvider.notifier).state = 5,
            ),
          ],
        ),
        const SizedBox(height: 18),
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

class _QuickAction extends StatelessWidget {
  const _QuickAction({
    required this.icon,
    required this.label,
    required this.onTap,
  });

  final IconData icon;
  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(8),
      child: Ink(
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 10),
        decoration: BoxDecoration(
          color: scheme.surface,
          borderRadius: BorderRadius.circular(8),
          border: Border.all(color: scheme.outlineVariant),
        ),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(icon, color: scheme.primary),
            const SizedBox(height: 8),
            Text(label, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w800)),
          ],
        ),
      ),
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
