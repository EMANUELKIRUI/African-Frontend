import 'package:flutter/material.dart';

class AppTheme {
  static const _seed = Color(0xFF0F7C73);
  static const _ink = Color(0xFF111827);

  static ThemeData light() {
    final scheme = ColorScheme.fromSeed(seedColor: _seed);
    return _base(scheme).copyWith(
      scaffoldBackgroundColor: const Color(0xFFF6F8FB),
      navigationBarTheme: _navigationBarTheme(scheme),
    );
  }

  static ThemeData dark() {
    final scheme = ColorScheme.fromSeed(
      seedColor: _seed,
      brightness: Brightness.dark,
    );
    return _base(scheme).copyWith(
      scaffoldBackgroundColor: const Color(0xFF0F141C),
      navigationBarTheme: _navigationBarTheme(scheme),
    );
  }

  static ThemeData _base(ColorScheme scheme) {
    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      textTheme: Typography.blackMountainView.apply(
        bodyColor: scheme.brightness == Brightness.dark ? Colors.white : _ink,
        displayColor: scheme.brightness == Brightness.dark ? Colors.white : _ink,
      ),
      cardTheme: CardTheme(
        elevation: 0,
        margin: EdgeInsets.zero,
        color: scheme.surface,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(8),
          side: BorderSide(color: scheme.outlineVariant),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(8),
          borderSide: BorderSide.none,
        ),
      ),
    );
  }

  static NavigationBarThemeData _navigationBarTheme(ColorScheme scheme) {
    return NavigationBarThemeData(
      height: 72,
      indicatorShape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
      labelTextStyle: MaterialStateProperty.resolveWith(
        (states) => TextStyle(
          fontSize: 11,
          fontWeight: states.contains(MaterialState.selected) ? FontWeight.w700 : FontWeight.w500,
        ),
      ),
      iconTheme: MaterialStateProperty.resolveWith(
        (states) => IconThemeData(
          color: states.contains(MaterialState.selected) ? scheme.primary : scheme.onSurfaceVariant,
        ),
      ),
    );
  }
}
