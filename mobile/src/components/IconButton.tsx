import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import type { ColorName } from '@/theme/colors';
import { useAppTheme } from '@/theme/ThemeProvider';

interface IconButtonProps {
  icon: LucideIcon;
  /** Lido pelo leitor de tela. */
  label: string;
  onPress: () => void;
  /** Versão elevada, usada sobre o mapa. */
  floating?: boolean;
  color?: ColorName;
  disabled?: boolean;
  children?: ReactNode;
}

export function IconButton({ icon: Icon, label, onPress, floating, color = 'fg', disabled, children }: IconButtonProps) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={4}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: floating ? colors.card : colors.bg2, borderColor: colors.border },
        floating && { boxShadow: colors.shadow },
        (pressed || disabled) && styles.faded,
      ]}>
      <Icon size={18} color={colors[color]} strokeWidth={1.9} />
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { width: 40, height: 40, borderRadius: 12, borderCurve: 'continuous', borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  faded: { opacity: 0.55 },
});
