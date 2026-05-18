import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../shared/ui/listing_tile.dart';
import '../../shared/ui/section_header.dart';
import 'marketplace_repository.dart';

class MarketplaceScreen extends ConsumerWidget {
  const MarketplaceScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final products = ref.watch(productsProvider);
    final categories = ref.watch(categoriesProvider);

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 20),
      children: [
        SearchBar(
          leading: const Icon(Icons.search),
          hintText: 'Search products, services, cars, rentals',
          trailing: [
            IconButton(
              tooltip: 'Filters',
              onPressed: () {},
              icon: const Icon(Icons.tune),
            ),
          ],
        ),
        const SizedBox(height: 16),
        categories.when(
          data: (items) => SizedBox(
            height: 40,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              itemCount: items.length,
              separatorBuilder: (_, __) => const SizedBox(width: 8),
              itemBuilder: (context, index) => FilterChip(
                selected: index == 0,
                onSelected: (_) {},
                label: Text((items[index]['name'] as String?) ?? 'Category'),
              ),
            ),
          ),
          loading: () => const LinearProgressIndicator(),
          error: (_, __) => const SizedBox.shrink(),
        ),
        const SizedBox(height: 20),
        SectionHeader(
          title: 'Featured listings',
          action: IconButton(
            tooltip: 'Sort',
            onPressed: () {},
            icon: const Icon(Icons.swap_vert),
          ),
        ),
        const SizedBox(height: 10),
        products.when(
          data: (items) => Column(
            children: [
              for (final product in items)
                Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: ListingTile(
                    title: (product['title'] as String?) ?? 'Product',
                    subtitle: (product['location'] as String?) ?? 'Seller nearby',
                    price: product['price'] as num? ?? 0,
                    imageUrl: _imageFor(product),
                    trailing: IconButton(
                      tooltip: 'Wishlist',
                      onPressed: () {},
                      icon: const Icon(Icons.favorite_border),
                    ),
                  ),
                ),
            ],
          ),
          loading: () => const LinearProgressIndicator(),
          error: (_, __) => const Text('Marketplace is unavailable.'),
        ),
      ],
    );
  }

  String _imageFor(Map<String, dynamic> product) {
    final media = product['media'];
    if (media is List && media.isNotEmpty && media.first is Map) {
      return ((media.first as Map)['url'] as String?) ?? '';
    }
    return (product['image'] as String?) ?? '';
  }
}
