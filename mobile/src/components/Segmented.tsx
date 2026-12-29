import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { useAppTheme } from '@/theme/ThemeProvider';
import { Txt } from './Txt';

interface OptionsProps<T extends string> {
  options: readonly (readonly [T, string])[];
  value: T;
  onChange: (value: T) => void;
}

export function Segmented<T extends string>({ options, value, onChange }: OptionsProps<T>) {
  const { colors } = useAppTheme();
  return (
    <View accessibilityRole="tablist" style={[styles.seg, { backgroundColor: colors.bg2, borderColor: colors.border }]}>
      {options.map(([id, label]) => {
        const active = id === value;
        return (
          <Pressable
            key={id}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            hitSlop={{ top: 8, bottom: 8 }}
            onPress={() => onChange(id)}
            style={[styles.segItem, active && { backgroundColor: colors.card, boxShadow: '0 1px 2px rgba(0, 0, 0, 0.08)' }]}>
            <Txt size={12} weight={600} color={active ? 'fg' : 'fg2'}>
              {label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

export function FilterPills<T extends string>({ options, value, onChange }: OptionsProps<T>) {
  const { colors } = useAppTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pillScroll} contentContainerStyle={styles.pills}>
      {options.map(([id, label]) => {
        const active = id === value;
        return (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            hitSlop={{ top: 8, bottom: 8 }}
            onPress={() => onChange(id)}
            style={[styles.pill, { backgroundColor: active ? colors.primary : colors.bg2, borderColor: active ? colors.primary : colors.border }]}>
            <Txt size={12} weight={600} color={active ? 'primaryFg' : 'fg2'}>
              {label}
            </Txt>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  seg: { flexDirection: 'row', alignSelf: 'flex-start', padding: 3, borderWidth: 1, borderRadius: 10, borderCurve: 'continuous' },
  segItem: { paddingHorizontal: 11, paddingVertical: 6, borderRadius: 7, borderCurve: 'continuous' },
  pillScroll: { flexGrow: 0, flexShrink: 0 },
  pills: { gap: 8, paddingHorizontal: 20, paddingBottom: 12 },
  pill: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
});
