import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:video_player/video_player.dart';

import 'videos_repository.dart';

class VideoFeedScreen extends ConsumerWidget {
  const VideoFeedScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final feed = ref.watch(videoFeedProvider);

    return feed.when(
      data: (videos) => PageView.builder(
        scrollDirection: Axis.vertical,
        itemCount: videos.length,
        itemBuilder: (context, index) => _VideoPage(video: videos[index]),
      ),
      loading: () => const Center(child: CircularProgressIndicator()),
      error: (_, __) => const Center(child: Text('Video feed is unavailable.')),
    );
  }
}

class _VideoPage extends StatefulWidget {
  const _VideoPage({required this.video});

  final Map<String, dynamic> video;

  @override
  State<_VideoPage> createState() => _VideoPageState();
}

class _VideoPageState extends State<_VideoPage> {
  VideoPlayerController? _controller;

  @override
  void initState() {
    super.initState();
    final url = _playbackUrl(widget.video);
    if (url == null) return;

    final controller = VideoPlayerController.networkUrl(Uri.parse(url));
    _controller = controller;
    controller
      ..setLooping(true)
      ..setVolume(0);
    controller.initialize().then((_) {
      if (!mounted) return;
      setState(() {});
      controller.play();
    });
  }

  @override
  void dispose() {
    _controller?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final image = _imageFor(widget.video);
    final controller = _controller;
    return Stack(
      fit: StackFit.expand,
      children: [
        if (controller != null && controller.value.isInitialized)
          FittedBox(
            fit: BoxFit.cover,
            child: SizedBox(
              width: controller.value.size.width,
              height: controller.value.size.height,
              child: VideoPlayer(controller),
            ),
          )
        else
          Image.network(
            image,
            fit: BoxFit.cover,
            errorBuilder: (_, __, ___) => Container(color: Theme.of(context).colorScheme.surfaceContainerHighest),
          ),
        DecoratedBox(
          decoration: BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topCenter,
              end: Alignment.bottomCenter,
              colors: [Colors.black.withOpacity(0.08), Colors.black.withOpacity(0.75)],
            ),
          ),
        ),
        SafeArea(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Expanded(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.end,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        '@${_creatorName(widget.video)}',
                        style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w900),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        (widget.video['caption'] as String?) ?? 'Live marketplace story',
                        style: const TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.w600),
                      ),
                      const SizedBox(height: 12),
                      FilledButton.icon(
                        onPressed: () {},
                        icon: const Icon(Icons.shopping_bag_outlined),
                        label: const Text('Shop'),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 14),
                Column(
                  mainAxisAlignment: MainAxisAlignment.end,
                  children: [
                    _FeedAction(icon: Icons.favorite, label: '${widget.video['likes'] ?? '2.4K'}'),
                    _FeedAction(icon: Icons.mode_comment_outlined, label: '321'),
                    _FeedAction(icon: Icons.ios_share, label: 'Share'),
                    _FeedAction(icon: Icons.live_tv_outlined, label: 'Live'),
                  ],
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }

  String _imageFor(Map<String, dynamic> video) {
    final playback = video['playback'];
    if (playback is Map && playback['thumbnail'] is String) return playback['thumbnail'] as String;
    return (video['image'] as String?) ?? (video['thumbnailUrl'] as String?) ?? '';
  }

  String? _playbackUrl(Map<String, dynamic> video) {
    final playback = video['playback'];
    if (playback is Map && playback['hls'] is String) return playback['hls'] as String;
    if (video['videoUrl'] is String) return video['videoUrl'] as String;
    return null;
  }

  String _creatorName(Map<String, dynamic> video) {
    final creator = video['creator'];
    if (creator is Map && creator['fullName'] is String) return creator['fullName'] as String;
    if (creator is String) return creator;
    return 'creator';
  }
}

class _FeedAction extends StatelessWidget {
  const _FeedAction({required this.icon, required this.label});

  final IconData icon;
  final String label;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(top: 18),
      child: Column(
        children: [
          IconButton.filled(
            onPressed: () {},
            icon: Icon(icon),
          ),
          Text(label, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700)),
        ],
      ),
    );
  }
}
