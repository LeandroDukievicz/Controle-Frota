import { router } from 'expo-router';
import { CircleCheck, Navigation, TriangleAlert, Truck, WifiOff, type LucideIcon } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AlertRow } from '@/components/AlertRow';
import { Card } from '@/components/Card';
import { IconTile } from '@/components/IconTile';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SectionHead } from '@/components/Section';
import { Segmented } from '@/components/Segmented';
import { StatusChip } from '@/components/StatusChip';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Txt } from '@/components/Txt';
import { FLEET_UTILIZATION, type UtilizationRange, type VehicleStatus } from '@/data/mock';
import { comingSoon } from '@/lib/comingSoon';
import { shortModel } from '@/lib/format';
import { useAppState } from '@/state/AppState';
import type { ColorName } from '@/theme/colors';
import { useAppTheme } from '@/theme/ThemeProvider';

const RANGES = [
  ['7d', '7d'],
  ['30d', '30d'],
  ['90d', '90d'],
] as const satisfies readonly (readonly [UtilizationRange, string])[];

export default function FleetScreen() {
  const insets = useSafeAreaInsets();
  const { vehicles, alerts } = useAppState();
  const count = (status: VehicleStatus) => vehicles.filter((v) => v.status === status).length;
  const critical = alerts.filter((a) => a.severity === 'high').length;

  return (
    <View style={{ flex: 1, paddingTop: insets.top }}>
      <ScreenHeader title="Painel da frota" subtitle="Visão gestor · Maringá-PR" right={<ThemeToggle />} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.kpis}>
          <View style={styles.kpiRow}>
            <Kpi label="Em uso" value={count('in-use')} icon={Navigation} color="info" bg="infoSoft" />
            <Kpi label="Disponíveis" value={count('available')} icon={CircleCheck} color="ok" bg="okSoft" />
          </View>
          <View style={styles.kpiRow}>
            <Kpi label="Offline" value={count('offline')} icon={WifiOff} color="danger" bg="dangerSoft" note={count('offline') ? 'ATENÇÃO' : undefined} />
            <Kpi label="Alertas críticos" value={critical} icon={TriangleAlert} color="warn" bg="warnSoft" />
          </View>
        </View>

        <Utilization />

        <SectionHead label={`Veículos (${vehicles.length})`} action={{ label: 'Filtrar', onPress: () => comingSoon('Filtrar veículos') }} />
        <View style={styles.list}>
          {vehicles.map((v) => (
            <Card key={v.id} style={styles.vehicle}>
              <IconTile icon={Truck} size={36} />
              <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                <Txt size={13} color="fg2" numberOfLines={1}>
                  <Txt size={13} mono weight={700}>{v.plate}</Txt>
                  {` · ${shortModel(v.model)}`}
                </Txt>
                <Txt size={11} color="fg3" numberOfLines={1}>{v.driver ? `Com ${v.driver}` : `Sem motorista · ${v.color}`}</Txt>
              </View>
              <StatusChip status={v.status} />
            </Card>
          ))}
        </View>

        <SectionHead label="Alertas recentes" action={{ label: 'Ver todos', onPress: () => router.navigate('/alertas') }} />
        <View style={styles.list}>
          {alerts.slice(0, 2).map((a) => <AlertRow key={a.id} alert={a} />)}
          {alerts.length === 0 && (
            <Card style={styles.empty}>
              <Txt size={13} color="fg3">Nenhum alerta ativo.</Txt>
            </Card>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function Kpi({ label, value, icon, color, bg, note }: { label: string; value: number; icon: LucideIcon; color: ColorName; bg: ColorName; note?: string }) {
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`} style={{ flex: 1 }}>
      <Card style={styles.kpi}>
        <View style={styles.kpiHead}>
          <IconTile icon={icon} size={32} iconSize={16} color={color} bg={bg} />
          {note && <Txt size={10} weight={700} color={color} style={styles.caps}>{note}</Txt>}
        </View>
        <Txt size={11} weight={600} color="fg3" numberOfLines={1} style={styles.kpiLabel}>{label.toUpperCase()}</Txt>
        <Txt size={28} weight={700} num>{value}</Txt>
      </Card>
    </View>
  );
}

function Utilization() {
  const { colors } = useAppTheme();
  const [range, setRange] = useState<UtilizationRange>('7d');
  const { current, deltaPp, bars } = FLEET_UTILIZATION[range];

  return (
    <Card style={styles.chart}>
      <View style={styles.chartHead}>
        <View style={{ gap: 4, flexShrink: 1 }}>
          <Txt size={12} weight={600} color="fg3">UTILIZAÇÃO DA FROTA</Txt>
          <View style={styles.chartValue}>
            <Txt size={24} weight={700} num>{current}%</Txt>
            <Txt size={12} weight={600} color="ok">{`↑ ${deltaPp} pp`}</Txt>
          </View>
        </View>
        <Segmented options={RANGES} value={range} onChange={setRange} />
      </View>
      <View accessible accessibilityRole="image" accessibilityLabel={`Utilização da frota: ${bars.map((b) => `${b.value}%`).join(', ')}`} style={styles.bars}>
        {bars.map((bar, i) => (
          <View key={i} style={styles.barCol}>
            <View style={styles.barTrack}>
              <View style={{ height: `${bar.value}%`, borderRadius: 4, backgroundColor: i === bars.length - 1 ? colors.primary : colors.primarySoft }} />
            </View>
            <Txt size={10} weight={600} color="fg3">{bar.label}</Txt>
          </View>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingBottom: 24 },
  kpis: { gap: 10 },
  kpiRow: { flexDirection: 'row', gap: 10 },
  kpi: { padding: 14 },
  kpiHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kpiLabel: { marginTop: 10, letterSpacing: 0.6 },
  caps: { letterSpacing: 0.4 },
  chart: { marginTop: 14, padding: 16, gap: 14 },
  chartHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  chartValue: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  bars: { flexDirection: 'row', gap: 6, height: 84 },
  barCol: { flex: 1, alignItems: 'center', gap: 4 },
  barTrack: { flex: 1, width: '100%', justifyContent: 'flex-end' },
  list: { gap: 8 },
  vehicle: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  empty: { padding: 20, alignItems: 'center' },
});
