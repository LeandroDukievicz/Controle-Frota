import { Fuel } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { useAppTheme } from '@/theme/ThemeProvider';
import { Txt } from './Txt';

export function FuelGauge({ value }: { value: number }) {
  const { colors } = useAppTheme();
  return (
    <View accessible accessibilityLabel={`Combustível: ${value}%`} style={[styles.box, { backgroundColor: colors.bg2, borderColor: colors.border }]}>
      <Fuel size={16} color={colors.fg3} strokeWidth={2} />
      <Txt size={15} weight={600} num>
        {value}%
      </Txt>
      <View style={[styles.track, { backgroundColor: colors.border }]}>
        <View style={{ width: `${value}%`, height: '100%', borderRadius: 3, backgroundColor: value <= 15 ? colors.danger : colors.primary }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 50, paddingHorizontal: 14, borderWidth: 1, borderRadius: 12, borderCurve: 'continuous' },
  track: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden' },
});
