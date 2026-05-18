import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../shared/ui/listing_tile.dart';
import '../../shared/ui/section_header.dart';
import 'hotels_repository.dart';

class HotelsScreen extends ConsumerWidget {
  const HotelsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final hotels = ref.watch(hotelsProvider);

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 20),
      children: [
        SearchBar(
          leading: const Icon(Icons.search),
          hintText: 'Find hotels by city, amenity, or name',
          trailing: [
            IconButton(
              tooltip: 'Calendar',
              onPressed: () {},
              icon: const Icon(Icons.calendar_month_outlined),
            ),
          ],
        ),
        const SizedBox(height: 16),
        Row(
          children: [
            Expanded(child: _DateBox(label: 'Check-in', value: '18 May')),
            const SizedBox(width: 10),
            Expanded(child: _DateBox(label: 'Check-out', value: '20 May')),
          ],
        ),
        const SizedBox(height: 20),
        const SectionHeader(title: 'Available stays'),
        const SizedBox(height: 10),
        hotels.when(
          data: (items) => Column(
            children: [
              for (final hotel in items)
                Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: ListingTile(
                    title: (hotel['name'] as String?) ?? 'Hotel',
                    subtitle: '${hotel['city'] ?? 'Kenya'} · ${hotel['rating'] ?? '4.7'} rating',
                    price: hotel['price'] as num? ?? _roomPrice(hotel),
                    imageUrl: _hotelImage(hotel),
                    trailing: FilledButton(
                      onPressed: () {},
                      child: const Text('Book'),
                    ),
                  ),
                ),
            ],
          ),
          loading: () => const LinearProgressIndicator(),
          error: (_, __) => const Text('Hotels are unavailable.'),
        ),
      ],
    );
  }

  num _roomPrice(Map<String, dynamic> hotel) {
    final rooms = hotel['rooms'];
    if (rooms is List && rooms.isNotEmpty && rooms.first is Map) {
      return (rooms.first as Map)['basePrice'] as num? ?? 0;
    }
    return 0;
  }

  String _hotelImage(Map<String, dynamic> hotel) {
    final images = hotel['images'];
    if (images is List && images.isNotEmpty) return images.first as String;
    return (hotel['image'] as String?) ?? '';
  }
}

class _DateBox extends StatelessWidget {
  const _DateBox({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: scheme.outlineVariant),
        color: scheme.surface,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label, style: Theme.of(context).textTheme.labelMedium),
          const SizedBox(height: 4),
          Text(value, style: const TextStyle(fontWeight: FontWeight.w800)),
        ],
      ),
    );
  }
}
