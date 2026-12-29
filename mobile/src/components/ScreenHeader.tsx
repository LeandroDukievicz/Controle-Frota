import { ChevronLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { IconButton } from './IconButton';
import { Txt } from './Txt';

export function ScreenHeader({ title, subtitle, onBack, right }: { title: ReactNode; subtitle?: string; onBack?: () => void; right?: ReactNode }) {
  return (
    <View style={styles.header}>
      {onBack && <IconButton icon={ChevronLeft} label="Voltar" onPress={onBack} />}
      <View style={styles.titles}>
        <Txt size={20} weight={700} accessibilityRole="header" numberOfLines={1} style={styles.title}>
          {title}
        </Txt>
        {subtitle && (
          <Txt size={13} color="fg3" numberOfLines={1}>
            {subtitle}
          </Txt>
        )}
      </View>
      {right && <View style={styles.right}>{right}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12 },
  titles: { flex: 1, minWidth: 0, gap: 2 },
  title: { letterSpacing: -0.2 },
  right: { flexDirection: 'row', gap: 8 },
});
