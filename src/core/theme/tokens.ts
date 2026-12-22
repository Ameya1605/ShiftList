export const colors = {
  background: '#F6F5F1',
  surface: '#FFFFFF',
  surfaceMuted: '#EFEDE7',
  border: '#E3E0D8',
  ink: '#1B1D22',
  inkMuted: '#5F636B',
  inkSubtle: '#8E9198',
  accent: '#1F5F4A',
  accentPressed: '#174838',
  onAccent: '#FFFFFF',
  priorityHigh: '#B3402F',
  priorityMedium: '#B7791F',
  priorityLow: '#5B7088',
  danger: '#B3402F',
  dangerSurface: '#FBF3F1',
  scrim: 'rgba(27, 29, 34, 0.36)',
} as const;

export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  touchTarget: 48,
} as const;

export const radii = {
  control: 10,
  controlInner: 8,
  surface: 14,
  pill: 999,
} as const;

export const sizes = {
  checkboxCircle: 22,
  checkboxIcon: 14,
  priorityDot: 7,
  sheetHandleWidth: 36,
  sheetHandleHeight: 4,
  fabHeight: 48,
  chipMinHeight: 36,
  segmentMinHeight: 40,
  multilineMinHeight: 108,
  skeletonLineSm: 12,
  skeletonLineMd: 16,
  skeletonLineLg: 20,
  skeletonWidthShort: 96,
  skeletonWidthMedium: 160,
  skeletonWidthLong: 220,
  swipeActionWidth: 88,
  maxContentWidth: 560,
} as const;

export const hitSlops = {
  chip: { top: 6, bottom: 6, left: 4, right: 4 },
  segment: { top: 4, bottom: 4, left: 0, right: 0 },
  compact: { top: 8, bottom: 8, left: 8, right: 8 },
} as const;

export const opacities = {
  disabled: 0.48,
  pressed: 0.72,
  completedRow: 0.68,
} as const;

export const fontFamilies = {
  regular: 'DMSans_400Regular',
  medium: 'DMSans_500Medium',
  bold: 'DMSans_700Bold',
} as const;

export const typography = {
  display: {
    fontFamily: fontFamilies.bold,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.4,
  },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.2,
  },
  body: {
    fontFamily: fontFamilies.regular,
    fontSize: 16,
    lineHeight: 24,
  },
  bodyMedium: {
    fontFamily: fontFamilies.medium,
    fontSize: 16,
    lineHeight: 24,
  },
  label: {
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    lineHeight: 20,
  },
  labelRegular: {
    fontFamily: fontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  caption: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    lineHeight: 16,
  },
  captionMedium: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    lineHeight: 16,
  },
} as const;

export const tabularNums = {
  fontVariant: ['tabular-nums'] as 'tabular-nums'[],
};

export const iconTokens = {
  size: 20,
  strokeWidth: 1.75,
} as const;

export const borderWidths = {
  hairline: 1,
} as const;

export const shadows = {
  floating: {
    shadowColor: '#1B1D22',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
  },
  sheet: {
    shadowColor: '#1B1D22',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 8,
  },
} as const;
