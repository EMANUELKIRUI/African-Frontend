import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/network/api_providers.dart';
import '../../shared/sample_data.dart';

final videoFeedProvider = FutureProvider<List<Map<String, dynamic>>>((ref) async {
  try {
    final client = ref.watch(apiClientProvider);
    final response = await client.get('/videos/feed', query: {'limit': 10});
    final items = response is Map ? response['items'] as List<dynamic>? : null;
    return items?.cast<Map<String, dynamic>>() ?? sampleVideos;
  } catch (_) {
    return sampleVideos;
  }
});
