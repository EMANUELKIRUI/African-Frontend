import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/network/api_providers.dart';
import '../../shared/sample_data.dart';

final hotelsProvider = FutureProvider<List<Map<String, dynamic>>>((ref) async {
  try {
    final client = ref.watch(apiClientProvider);
    final response = await client.get('/hotels', query: {'limit': 20});
    final items = response is Map ? response['items'] as List<dynamic>? : null;
    return items?.cast<Map<String, dynamic>>() ?? sampleHotels;
  } catch (_) {
    return sampleHotels;
  }
});
