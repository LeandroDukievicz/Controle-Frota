import { StyleSheet, View } from 'react-native';

import { useAppTheme } from '@/theme/ThemeProvider';
import { Txt } from './Txt';

export function Stat({ label, value }: { label: string; value: string }) {
  const { colors } = useAppTheme();
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`} style={[styles.stat, { backgroundColor: colors.bg2, borderColor: colors.border }]}>
      <Txt size={11} weight={600} color="fg3" numberOfLines={1}>
        {label}
      </Txt>
      <Txt size={15} weight={700} num numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Txt>
    </View>
  );
}

export function StatRow({ items }: { items: { label: string; value: string }[] }) {
  return (
    <View style={styles.row}>
      {items.map((item) => (
        <Stat key={item.label} {...item} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, minWidth: 0, gap: 2, borderWidth: 1, borderRadius: 12, borderCurve: 'continuous', paddingHorizontal: 10, paddingVertical: 10 },
});
