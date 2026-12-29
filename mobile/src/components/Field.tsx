import type { LucideIcon } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { alpha } from '@/theme/colors';
import { useAppTheme } from '@/theme/ThemeProvider';
import { Txt } from './Txt';

export function FieldLabel({ children, hint }: { children: string; hint?: string }) {
  return (
    <View style={styles.labelRow}>
      <Txt size={12} weight={700} color="fg2">
        {children}
      </Txt>
      {hint && (
        <Txt size={12} weight={500} color="fg3" num>
          {hint}
        </Txt>
      )}
    </View>
  );
}

export function FieldError({ children }: { children?: string | false }) {
  if (!children) return null;
  return (
    <Txt size={12} weight={500} color="danger" accessibilityLiveRegion="polite" style={styles.error}>
      {children}
    </Txt>
  );
}

interface FieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  icon?: LucideIcon;
  error?: string | false;
  mono?: boolean;
  trailing?: ReactNode;
}

export function Field({ label, icon: Icon, error, mono, trailing, multiline, maxLength, value, onFocus, onBlur, ...props }: FieldProps) {
  const { colors, dark } = useAppTheme();
  const [focused, setFocused] = useState(false);
  const borderColor = error ? colors.danger : focused ? colors.primary : colors.border;

  return (
    <View>
      <FieldLabel hint={multiline && maxLength ? `${value?.length ?? 0}/${maxLength}` : undefined}>{label}</FieldLabel>
      <View
        style={[
          styles.box,
          { backgroundColor: colors.bg2, borderColor },
          focused && { boxShadow: `0 0 0 3px ${alpha(error ? colors.danger : colors.primary, 0.18)}` },
        ]}>
        {Icon && <Icon size={18} color={colors.fg3} strokeWidth={1.75} />}
        <TextInput
          accessibilityLabel={label}
          keyboardAppearance={dark ? 'dark' : 'light'}
          placeholderTextColor={colors.fg3}
          selectionColor={colors.primary}
          multiline={multiline}
          maxLength={maxLength}
          value={value}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...props}
          style={[
            styles.input,
            { color: colors.fg, fontFamily: mono ? 'JetBrainsMono_600SemiBold' : 'Inter_400Regular' },
            multiline && styles.multiline,
          ]}
        />
        {trailing}
      </View>
      <FieldError>{error}</FieldError>
    </View>
  );
}

const styles = StyleSheet.create({
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  error: { marginTop: 6 },
  box: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 50, paddingHorizontal: 14, borderWidth: 1, borderRadius: 12, borderCurve: 'continuous' },
  input: { flex: 1, minWidth: 0, minHeight: 48, padding: 0, fontSize: 15, outlineWidth: 0 },
  multiline: { minHeight: 104, paddingVertical: 12, lineHeight: 22, textAlignVertical: 'top' },
});
