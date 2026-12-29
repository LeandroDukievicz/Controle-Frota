import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import type { ColorName } from '@/theme/colors';
import { useAppTheme } from '@/theme/ThemeProvider';

/** Ponto que pulsa. O Reanimated respeita "reduzir movimento" do sistema. */
export function LiveDot({ size = 8, color = 'ok', scale = 2.4 }: { size?: number; color?: ColorName; scale?: number }) {
  const { colors } = useAppTheme();
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.set(withRepeat(withTiming(1, { duration: 1600 }), -1));
  }, [progress]);

  const pulse = useAnimatedStyle(() => ({
    opacity: 0.55 * (1 - progress.get()),
    transform: [{ scale: 1 + progress.get() * (scale - 1) }],
  }));

  const dot = { width: size, height: size, borderRadius: size / 2, backgroundColor: colors[color] };
  return (
    <View style={{ width: size, height: size }}>
      <Animated.View style={[dot, { position: 'absolute' }, pulse]} />
      <View style={dot} />
    </View>
  );
}
