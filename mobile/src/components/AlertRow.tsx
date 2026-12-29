import { Check, Gauge, MapPin, RouteOff, ShieldAlert, WifiOff, Wrench, type LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import type { Alert, AlertType, Severity } from '@/data/mock';
import type { ColorName } from '@/theme/colors';
import { useAppTheme } from '@/theme/ThemeProvider';
import { Button } from './Button';
import { Card } from './Card';
import { IconTile } from './IconTile';
import { Txt } from './Txt';

const META: Record<AlertType, { icon: LucideIcon; color: ColorName; bg: ColorName }> = {
  offline: { icon: WifiOff, color: 'danger', bg: 'dangerSoft' },
  route: { icon: RouteOff, color: 'warn', bg: 'warnSoft' },
  geofence: { icon: ShieldAlert, color: 'warn', bg: 'warnSoft' },
  maintenance: { icon: Wrench, color: 'info', bg: 'infoSoft' },
  speed: { icon: Gauge, color: 'warn', bg: 'warnSoft' },
};
const SEVERITY: Record<Severity, { color: ColorName; label: string }> = {
  high: { color: 'danger', label: 'Crítico' },
  med: { color: 'warn', label: 'Médio' },
  low: { color: 'info', label: 'Baixo' },
};

/** Sem `actions`, vira a versão compacta usada no painel da frota. */
export function AlertRow({ alert, actions }: { alert: Alert; actions?: { onMap: () => void; onAcknowledge: () => void } }) {
  const { colors } = useAppTheme();
  const severity = SEVERITY[alert.severity];
  return (
    <Card style={styles.card}>
      <IconTile {...META[alert.type]} size={38} />
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <View accessible accessibilityLabel={`Prioridade: ${severity.label}`} style={[styles.dot, { backgroundColor: colors[severity.color] }]} />
          <Txt weight={700} style={styles.title}>
            {alert.title}
          </Txt>
          <Txt size={11} color="fg3">
            {alert.time}
          </Txt>
        </View>
        <Txt size={12} color="fg3">
          {alert.subtitle}
        </Txt>
        {actions && (
          <View style={styles.actions}>
            <Button size="sm" variant="ghost" icon={MapPin} label="Ver mapa" onPress={actions.onMap} />
            <Button size="sm" variant="ghost" icon={Check} label="Reconhecer" onPress={actions.onAcknowledge} />
          </View>
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', gap: 12, padding: 14 },
  body: { flex: 1, minWidth: 0, gap: 4 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  title: { flex: 1 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
});
