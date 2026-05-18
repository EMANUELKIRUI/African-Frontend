import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'auth_controller.dart';

enum AuthSheetMode { login, register }

Future<void> showAuthSheet(BuildContext context, {required AuthSheetMode mode}) {
  return showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    showDragHandle: true,
    builder: (_) => _AuthSheet(initialMode: mode),
  );
}

class _AuthSheet extends ConsumerStatefulWidget {
  const _AuthSheet({required this.initialMode});

  final AuthSheetMode initialMode;

  @override
  ConsumerState<_AuthSheet> createState() => _AuthSheetState();
}

class _AuthSheetState extends ConsumerState<_AuthSheet> {
  final _fullName = TextEditingController();
  final _email = TextEditingController();
  final _phone = TextEditingController(text: '+254700000000');
  final _password = TextEditingController(text: 'strong-password-123');
  late AuthSheetMode _mode = widget.initialMode;
  bool _loading = false;
  String? _error;

  bool get _isRegister => _mode == AuthSheetMode.register;

  @override
  void dispose() {
    _fullName.dispose();
    _email.dispose();
    _phone.dispose();
    _password.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final title = _isRegister ? 'Create account' : 'Welcome back';
    final action = _isRegister ? 'Register' : 'Login';
    final switchText = _isRegister ? 'Already have an account?' : 'New to SokoLink?';
    final switchAction = _isRegister ? 'Login' : 'Register';

    return SafeArea(
      child: Padding(
        padding: EdgeInsets.only(
          left: 16,
          right: 16,
          bottom: MediaQuery.viewInsetsOf(context).bottom + 16,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(title, style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w900)),
            const SizedBox(height: 6),
            Text(
              _isRegister
                  ? 'Use your phone number to buy, sell, book, chat, and pay securely.'
                  : 'Access your wallet, bookings, chats, and seller tools.',
              style: Theme.of(context).textTheme.bodyMedium,
            ),
            const SizedBox(height: 16),
            if (_isRegister) ...[
              TextField(
                controller: _fullName,
                textInputAction: TextInputAction.next,
                decoration: const InputDecoration(labelText: 'Full name'),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: _email,
                keyboardType: TextInputType.emailAddress,
                textInputAction: TextInputAction.next,
                decoration: const InputDecoration(labelText: 'Email optional'),
              ),
              const SizedBox(height: 10),
            ],
            TextField(
              controller: _phone,
              keyboardType: TextInputType.phone,
              textInputAction: TextInputAction.next,
              decoration: const InputDecoration(labelText: 'Phone number'),
            ),
            const SizedBox(height: 10),
            TextField(
              controller: _password,
              obscureText: true,
              decoration: const InputDecoration(labelText: 'Password'),
            ),
            if (_error != null) ...[
              const SizedBox(height: 10),
              Text(_error!, style: TextStyle(color: Theme.of(context).colorScheme.error)),
            ],
            const SizedBox(height: 16),
            SizedBox(
              width: double.infinity,
              child: FilledButton(
                onPressed: _loading ? null : _submit,
                child: Text(_loading ? 'Please wait' : action),
              ),
            ),
            const SizedBox(height: 8),
            Center(
              child: TextButton(
                onPressed: _loading
                    ? null
                    : () {
                        setState(() {
                          _mode = _isRegister ? AuthSheetMode.login : AuthSheetMode.register;
                          _error = null;
                        });
                      },
                child: Text('$switchText $switchAction'),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _submit() async {
    setState(() {
      _loading = true;
      _error = null;
    });

    try {
      final controller = ref.read(authControllerProvider.notifier);
      if (_isRegister) {
        await controller.register(
          fullName: _fullName.text.trim().isEmpty ? 'SokoLink User' : _fullName.text.trim(),
          phone: _phone.text.trim(),
          password: _password.text,
          email: _email.text.trim().isEmpty ? null : _email.text.trim(),
        );
      } else {
        await controller.login(
          phone: _phone.text.trim(),
          password: _password.text,
        );
      }
      if (mounted) Navigator.pop(context);
    } catch (error) {
      setState(() => _error = '$error');
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }
}
