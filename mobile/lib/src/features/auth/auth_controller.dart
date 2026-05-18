import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/network/api_client.dart';

final authControllerProvider = StateNotifierProvider<AuthController, AuthState>((ref) {
  return AuthController();
});

class AuthController extends StateNotifier<AuthState> {
  AuthController() : super(AuthState.guest());

  Future<void> login({
    required String phone,
    required String password,
    String tenantSlug = 'kenya',
  }) async {
    final client = ApiClient();
    final response = await client.post('/auth/login', body: {
      'phone': phone,
      'password': password,
      'tenantSlug': tenantSlug,
    }) as Map<String, dynamic>;
    state = AuthState(
      accessToken: response['accessToken'] as String?,
      refreshToken: response['refreshToken'] as String?,
      user: response['user'] as Map<String, dynamic>?,
    );
  }

  Future<void> register({
    required String fullName,
    required String phone,
    required String password,
    String? email,
    String tenantSlug = 'kenya',
  }) async {
    final client = ApiClient();
    final response = await client.post('/auth/register', body: {
      'fullName': fullName,
      'phone': phone,
      'password': password,
      'email': email,
      'tenantSlug': tenantSlug,
    }) as Map<String, dynamic>;
    state = AuthState(
      accessToken: response['accessToken'] as String?,
      refreshToken: response['refreshToken'] as String?,
      user: response['user'] as Map<String, dynamic>?,
    );
  }

  void continueAsDemo() {
    state = AuthState(
      accessToken: null,
      refreshToken: null,
      user: {
        'fullName': 'Amina Njeri',
        'phone': '+254700000000',
        'roles': ['CUSTOMER', 'SELLER'],
      },
    );
  }

  void logout() => state = AuthState.guest();
}

class AuthState {
  const AuthState({
    required this.accessToken,
    required this.refreshToken,
    required this.user,
  });

  factory AuthState.guest() => const AuthState(
        accessToken: null,
        refreshToken: null,
        user: null,
      );

  final String? accessToken;
  final String? refreshToken;
  final Map<String, dynamic>? user;

  bool get isSignedIn => user != null;
  String get displayName => (user?['fullName'] as String?) ?? 'Guest';
}
