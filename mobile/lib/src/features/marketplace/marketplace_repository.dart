import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/network/api_providers.dart';
import '../../shared/sample_data.dart';

final productsProvider = FutureProvider<List<Map<String, dynamic>>>((ref) async {
  try {
    final client = ref.watch(apiClientProvider);
    final response = await client.get('/marketplace/products', query: {'limit': 20});
    final items = response is Map ? response['items'] as List<dynamic>? : null;
    return items?.cast<Map<String, dynamic>>() ?? sampleProducts;
  } catch (_) {
    return sampleProducts;
  }
});

final categoriesProvider = FutureProvider<List<Map<String, dynamic>>>((ref) async {
  try {
    final client = ref.watch(apiClientProvider);
    final response = await client.get('/marketplace/categories');
    return (response as List<dynamic>).cast<Map<String, dynamic>>();
  } catch (_) {
    return [
      {'name': 'Electronics'},
      {'name': 'Homes'},
      {'name': 'Cars'},
      {'name': 'Services'},
    ];
  }
});
