import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../features/auth/auth_controller.dart';
import 'api_client.dart';

final apiClientProvider = Provider<ApiClient>((ref) {
  final token = ref.watch(authControllerProvider).accessToken;
  return ApiClient(token: token);
});
