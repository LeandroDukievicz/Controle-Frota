import { Text, type TextProps } from 'react-native';

import type { ColorName } from '@/theme/colors';
import { useAppTheme } from '@/theme/ThemeProvider';

const INTER = {
  400: 'Inter_400Regular',
  500: 'Inter_500Medium',
  600: 'Inter_600SemiBold',
  700: 'Inter_700Bold',
  800: 'Inter_800ExtraBold',
} as const;

export interface TxtProps extends TextProps {
  size?: number;
  weight?: keyof typeof INTER;
  color?: ColorName;
  /** JetBrains Mono, para placas e hodômetro. */
  mono?: boolean;
  /** Algarismos de largura fixa, para valores que mudam ao vivo. */
  num?: boolean;
}

export function Txt({ size = 14, weight = 400, color = 'fg', mono, num, style, ...props }: TxtProps) {
  const { colors } = useAppTheme();
  const fontFamily = mono ? (weight >= 700 ? 'JetBrainsMono_700Bold' : 'JetBrainsMono_600SemiBold') : INTER[weight];
  return (
    <Text
      {...props}
      style={[{ fontFamily, fontSize: size, color: colors[color] }, num && { fontVariant: ['tabular-nums'] }, style]}
    />
  );
}
