import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';

import type { ColorName } from '@/theme/colors';
import { useAppTheme } from '@/theme/ThemeProvider';

interface IconTileProps {
  icon: LucideIcon;
  size: number;
  width?: number;
  iconSize?: number;
  bg?: ColorName;
  color?: ColorName;
}

export function IconTile({ icon: Icon, size, width = size, iconSize = 18, bg = 'bg2', color = 'fg2' }: IconTileProps) {
  const { colors } = useAppTheme();
  return (
    <View
      style={{ width, height: size, borderRadius: 10, borderCurve: 'continuous', backgroundColor: colors[bg], alignItems: 'center', justifyContent: 'center' }}>
      <Icon size={iconSize} color={colors[color]} strokeWidth={1.9} />
    </View>
  );
}
