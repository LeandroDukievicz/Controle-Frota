import type { LucideIcon } from 'lucide-react-native';
import { ActivityIndicator, Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import type { ColorName } from '@/theme/colors';
import { useAppTheme } from '@/theme/ThemeProvider';
import { Txt } from './Txt';

type Variant = 'primary' | 'ghost' | 'danger';

const VARIANT: Record<Variant, { bg: ColorName; fg: ColorName; border: ColorName }> = {
  primary: { bg: 'primary', fg: 'primaryFg', border: 'primary' },
  ghost: { bg: 'bg2', fg: 'fg', border: 'border' },
  danger: { bg: 'danger', fg: 'dangerFg', border: 'danger' },
};

interface ButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  label: string;
  icon?: LucideIcon;
  iconRight?: LucideIcon;
  variant?: Variant;
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Button({ label, icon: Icon, iconRight: IconRight, variant = 'primary', size = 'md', loading, disabled, style, ...props }: ButtonProps) {
  const { colors } = useAppTheme();
  const v = VARIANT[variant];
  const fg = colors[v.fg];
  const iconSize = size === 'sm' ? 14 : 18;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: Boolean(disabled || loading), busy: loading }}
      disabled={disabled || loading}
      hitSlop={size === 'sm' ? 6 : undefined}
      {...props}
      style={({ pressed }) => [
        styles.base,
        styles[size],
        { backgroundColor: colors[v.bg], borderColor: colors[v.border] },
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {Icon && <Icon size={iconSize} color={fg} strokeWidth={2} />}
          <Txt size={size === 'sm' ? 12 : size === 'lg' ? 16 : 15} weight={600} color={v.fg} numberOfLines={1} adjustsFontSizeToFit style={styles.label}>
            {label}
          </Txt>
          {IconRight && <IconRight size={iconSize} color={fg} strokeWidth={2} />}
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1, borderRadius: 14, borderCurve: 'continuous' },
  sm: { minHeight: 36, paddingHorizontal: 12, gap: 6 },
  md: { minHeight: 50, paddingHorizontal: 12 },
  lg: { minHeight: 56, paddingHorizontal: 18 },
  label: { flexShrink: 1 },
  pressed: { opacity: 0.8, transform: [{ scale: 0.985 }] },
  disabled: { opacity: 0.5 },
});
