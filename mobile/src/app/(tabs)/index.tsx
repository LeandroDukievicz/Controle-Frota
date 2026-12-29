import { router, type Href } from 'expo-router';
import { Bell, Calendar, Fuel, History, KeyRound, Map as MapIcon, MapPin, Square, Truck, Wrench, type LucideIcon } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { IconButton } from '@/components/IconButton';
import { IconTile } from '@/components/IconTile';
import { LiveDot } from '@/components/LiveDot';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SectionHead } from '@/components/Section';
import { StatRow } from '@/components/Stat';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Txt } from '@/components/Txt';
import { CURRENT_USER, RESERVATIONS, type Vehicle } from '@/data/mock';
import { comingSoon } from '@/lib/comingSoon';
import { formatElapsed, formatKm } from '@/lib/format';
import { useNow } from '@/lib/useNow';
import { liveDistance, useAppState, type ActiveTrip } from '@/state/AppState';
import { useAppTheme } from '@/theme/ThemeProvider';

const SHORTCUTS: { icon: LucideIcon; label: string; href?: Href }[] = [
  { icon: MapIcon, label: 'Mapa', href: '/mapa' },
  { icon: History, label: 'Trajetos', href: '/historico' },
  { icon: Fuel, label: 'Combustível' },
  { icon: Wrench, label: 'Manutenção' },
];

export default function HomeScreen() {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { activeTrip, vehicles, alerts } = useAppState();

  const activeVehicle = vehicles.find((v) => v.id === activeTrip?.vehicleId);
  const reserved = vehicles.find((v) => v.id === RESERVATIONS[0].vehicleId && v.status === 'available');

  return (
    <View style={{ flex: 1, paddingTop: insets.top }}>
      <ScreenHeader
        title={
          <>
            Olá, <Txt size={20} weight={700} color="primary">{CURRENT_USER.firstName}</Txt>
          </>
        }
        subtitle={CURRENT_USER.branch}
        right={
          <>
            <ThemeToggle />
            <IconButton icon={Bell} label={`Alertas: ${alerts.length} ativos`} onPress={() => router.navigate('/alertas')}>
              {alerts.length > 0 && <View style={[styles.badge, { backgroundColor: colors.danger, borderColor: colors.bg2 }]} />}
            </IconButton>
          </>
        }
      />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Card style={styles.hero}>
          {activeTrip && activeVehicle ? <InUse trip={activeTrip} vehicle={activeVehicle} /> : <Idle vehicle={reserved} />}
        </Card>

        <SectionHead label="Atalhos" />
        <View style={styles.shortcuts}>
          {SHORTCUTS.map(({ icon, label, href }) => (
            <Pressable
              key={label}
              accessibilityRole="button"
              accessibilityLabel={label}
              onPress={() => (href ? router.navigate(href) : comingSoon(label))}
              style={({ pressed }) => [styles.shortcutWrap, pressed && { opacity: 0.8 }]}>
              <Card style={styles.shortcut}>
                <IconTile icon={icon} size={36} bg="primarySoft" color="primarySoftFg" />
                <Txt size={11} weight={600} color="fg2" numberOfLines={1} adjustsFontSizeToFit>
                  {label}
                </Txt>
              </Card>
            </Pressable>
          ))}
        </View>

        <SectionHead label="Próximas reservas" action={{ label: 'Ver todas', onPress: () => comingSoon('Reservas') }} />
        <View style={styles.list}>
          {RESERVATIONS.map((r) => (
            <Card key={r.id} style={styles.reservation}>
              <IconTile icon={Calendar} size={44} />
              <View style={styles.reservationBody}>
                <Txt size={13} weight={700}>{r.when}</Txt>
                <Txt size={12} color="fg3" numberOfLines={1}>{r.purpose}</Txt>
                <Txt size={11} mono color="fg2" numberOfLines={1}>{r.vehicle}</Txt>
              </View>
            </Card>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

function VehicleHeading({ vehicle }: { vehicle: Vehicle }) {
  return (
    <View style={styles.vehicle}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt size={18} weight={700}>{vehicle.model}</Txt>
        <Txt size={13} mono color="fg2">{`${vehicle.plate} · ${vehicle.color}`}</Txt>
      </View>
      <IconTile icon={Truck} size={44} width={64} iconSize={26} color="fg3" />
    </View>
  );
}

function InUse({ trip, vehicle }: { trip: ActiveTrip; vehicle: Vehicle }) {
  const now = useNow(1500);
  return (
    <>
      <View style={styles.status}>
        <LiveDot />
        <Txt size={11} weight={700} color="ok" style={styles.statusLabel}>EM USO · AO VIVO</Txt>
      </View>
      <VehicleHeading vehicle={vehicle} />
      <StatRow
        items={[
          { label: 'Em uso', value: formatElapsed(now - trip.startedAt) },
          { label: 'Distância', value: formatKm(liveDistance(trip, now)) },
          { label: 'Combust.', value: `${vehicle.fuel}%` },
        ]}
      />
      <View style={styles.actions}>
        <Button variant="ghost" icon={MapPin} label="Ver no mapa" onPress={() => router.navigate('/mapa')} style={{ flex: 1 }} />
        <Button variant="danger" icon={Square} label="Encerrar" onPress={() => router.push('/checkin')} style={{ flex: 1 }} />
      </View>
    </>
  );
}

function Idle({ vehicle }: { vehicle?: Vehicle }) {
  const { colors } = useAppTheme();
  return (
    <>
      <View style={styles.status}>
        <View style={[styles.idleDot, { backgroundColor: colors.fg3 }]} />
        <Txt size={11} weight={700} color="fg3" style={styles.statusLabel}>
          {vehicle ? 'VEÍCULO RESERVADO' : 'SEM VEÍCULO'}
        </Txt>
      </View>
      {vehicle && <VehicleHeading vehicle={vehicle} />}
      <Txt size={13} color="fg2" style={{ lineHeight: 19 }}>
        Você está sem veículo ativo. Faça check-out para iniciar uma viagem.
      </Txt>
      <Button
        size="lg"
        icon={KeyRound}
        label="Fazer check-out"
        onPress={() => router.push({ pathname: '/checkout', params: vehicle ? { veiculo: vehicle.id } : {} })}
      />
    </>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingBottom: 24 },
  badge: { position: 'absolute', top: 8, right: 8, width: 10, height: 10, borderRadius: 5, borderWidth: 2 },
  hero: { padding: 18, gap: 14 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusLabel: { letterSpacing: 0.7 },
  idleDot: { width: 8, height: 8, borderRadius: 4 },
  vehicle: { flexDirection: 'row', gap: 10 },
  actions: { flexDirection: 'row', gap: 8 },
  shortcuts: { flexDirection: 'row', gap: 10 },
  shortcutWrap: { flex: 1 },
  shortcut: { alignItems: 'center', gap: 6, paddingVertical: 14, paddingHorizontal: 4 },
  list: { gap: 10 },
  reservation: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  reservationBody: { flex: 1, minWidth: 0, gap: 2 },
});
