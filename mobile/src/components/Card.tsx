import { View, type ViewProps } from 'react-native';

import { useAppTheme } from '@/theme/ThemeProvider';

export function Card({ style, ...props }: ViewProps) {
  const { colors } = useAppTheme();
  return (
    <View
      {...props}
      style={[
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderWidth: 1,
          borderRadius: 16,
          borderCurve: 'continuous',
          boxShadow: colors.shadow,
        },
        style,
      ]}
    />
  );
}
