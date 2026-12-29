import { Circle, MapPin } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { useAppTheme } from '@/theme/ThemeProvider';
import { Txt } from './Txt';

export function RouteLine({ kind, text, highlight }: { kind: 'from' | 'to'; text: string; highlight?: boolean }) {
  const { colors } = useAppTheme();
  const Icon = kind === 'from' ? Circle : MapPin;
  const color = highlight ? 'warn' : kind === 'from' ? 'fg3' : 'fg2';
  return (
    <View style={styles.row} accessible accessibilityLabel={`${kind === 'from' ? 'Origem' : 'Destino'}: ${text}`}>
      <Icon size={12} strokeWidth={2} color={colors[color]} />
      <Txt size={12} weight={highlight ? 700 : 500} color={color} numberOfLines={1} style={styles.text}>
        {text}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  text: { flex: 1 },
});
