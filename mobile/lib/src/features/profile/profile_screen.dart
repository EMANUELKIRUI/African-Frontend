import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../auth/auth_controller.dart';
import '../auth/auth_sheet.dart';

class ProfileScreen extends ConsumerWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final auth = ref.watch(authControllerProvider);

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 20),
      children: [
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Theme.of(context).colorScheme.surface,
            borderRadius: BorderRadius.circular(8),
            border: Border.all(color: Theme.of(context).colorScheme.outlineVariant),
          ),
          child: Row(
            children: [
              const CircleAvatar(radius: 28, child: Icon(Icons.person)),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(auth.displayName, style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w900)),
                    const SizedBox(height: 4),
                    Text(auth.isSignedIn ? 'Customer, seller, and business tools' : 'Demo mode'),
                  ],
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        _ActionTile(icon: Icons.storefront_outlined, title: 'Seller profile', subtitle: 'Verification, listings, livestream selling'),
        _ActionTile(icon: Icons.business_outlined, title: 'Business account', subtitle: 'Company users, hotels, services'),
        _ActionTile(icon: Icons.security_outlined, title: 'Security', subtitle: 'JWT session, wallet protection, escrow'),
        _ActionTile(icon: Icons.admin_panel_settings_outlined, title: 'Admin access', subtitle: 'Moderation and payment monitoring'),
        const SizedBox(height: 16),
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
        const SizedBox(height: 10),
        FilledButton(
          onPressed: () => ref.read(authControllerProvider.notifier).continueAsDemo(),
          child: Text(auth.isSignedIn ? 'Refresh demo session' : 'Continue as demo'),
        ),
      ],
    );
  }
}

class _ActionTile extends StatelessWidget {
  const _ActionTile({
    required this.icon,
    required this.title,
    required this.subtitle,
  });

  final IconData icon;
  final String title;
  final String subtitle;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: ListTile(
        tileColor: Theme.of(context).colorScheme.surface,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
        leading: Icon(icon),
        title: Text(title),
        subtitle: Text(subtitle),
        trailing: const Icon(Icons.chevron_right),
      ),
    );
  }
}
