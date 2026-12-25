import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class CadenceColors {
  static const Color surface = Color(0xFF141414);
  static const Color surfacePanel = Color(0xFF191919);
  static const Color surfaceCard = Color(0xFF1F1F1F);
  static const Color surfaceHover = Color(0xFF262626);
  static const Color surfacePill = Color(0xFF2B2B2B);
  static const Color borderSubtle = Color(0xFF2B2B2B);
  static const Color borderInput = Color(0xFF383838);

  static const Color textPrimary = Color(0xFFF3F4F6);
  static const Color textSecondary = Color(0xFFA1A1AA);

  static const Color accentBlue = Color(0xFF60A5FA);
  static const Color accentPurple = Color(0xFF7C3AED);
  static const Color accentGreen = Color(0xFF1E824C);
  static const Color accentPink = Color(0xFFF472B6);

  static const Color habitOrange = Color(0xFFF84B00);
  static const Color habitPurple = Color(0xFF9C27B0);
  static const Color habitGreen = Color(0xFF43A047);
  static const Color habitBlue = Color(0xFF0389F0);
  static const Color habitAmber = Color(0xFFF5AC00);

  static const List<Color> habitPalette = [
    habitOrange,
    habitPurple,
    habitGreen,
    habitBlue,
    habitAmber,
  ];
}

ThemeData buildCadenceTheme() {
  final base = ThemeData.dark(useMaterial3: true);
  return base.copyWith(
    scaffoldBackgroundColor: CadenceColors.surface,
    colorScheme: const ColorScheme.dark(
      surface: CadenceColors.surface,
      primary: CadenceColors.accentPurple,
      secondary: CadenceColors.accentBlue,
      onSurface: CadenceColors.textPrimary,
    ),
    textTheme: GoogleFonts.plusJakartaSansTextTheme(base.textTheme).apply(
      bodyColor: CadenceColors.textPrimary,
      displayColor: CadenceColors.textPrimary,
    ),
    dividerColor: CadenceColors.borderSubtle,
    dialogTheme: DialogThemeData(
      backgroundColor: CadenceColors.surfaceCard,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12),
        side: const BorderSide(color: CadenceColors.borderSubtle),
      ),
    ),
    bottomSheetTheme: const BottomSheetThemeData(
      backgroundColor: CadenceColors.surfaceCard,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(18)),
      ),
    ),
  );
}
