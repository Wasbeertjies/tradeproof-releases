import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#2B2118',
    textSecondary: '#6E5F52',
    background: '#FBF7F0',
    card: '#FFFFFF',
    border: '#E7DDCF',
    tint: '#6B8F3A',
    tintText: '#FFFFFF',
    accent: '#C2702E',
    danger: '#B3261E',
    warning: '#9A6B00',
    chip: '#F1E9DC',
  },
  dark: {
    text: '#F3ECE2',
    textSecondary: '#B9AC9C',
    background: '#16120E',
    card: '#221C16',
    border: '#3A3128',
    tint: '#9DC45F',
    tintText: '#16120E',
    accent: '#E39A55',
    danger: '#F2B8B5',
    warning: '#E8C26A',
    chip: '#2E261E',
  },
} as const;

export type Palette = { [K in keyof typeof Colors.light]: string };

export const Spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const Radius = { sm: 8, md: 12, lg: 16 } as const;

export const MonoFont = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' });
