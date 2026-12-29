import { router } from 'expo-router';
import { ChevronLeft, KeyRound, Layers, Locate, MessageSquareText, Minus, Phone, Plus, Route } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useDerivedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { IconButton } from '@/components/IconButton';
import { LiveDot } from '@/components/LiveDot';
import { StatRow } from '@/components/Stat';
import { Chip } from '@/components/StatusChip';
import { StylizedMap } from '@/components/StylizedMap';
import { Txt } from '@/components/Txt';
import type { Vehicle } from '@/data/mock';
import { comingSoon } from '@/lib/comingSoon';
import { formatElapsed, formatKm, shortModel } from '@/lib/format';
import { useNow } from '@/lib/useNow';
import { averageSpeed, liveDistance, useAppState, type ActiveTrip } from '@/state/AppState';
import { useAppTheme } from '@/theme/ThemeProvider';

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.5;

export default function MapScreen() {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { activeTrip, vehicles } = useAppState();
  const vehicle = vehicles.find((v) => v.id === activeTrip?.vehicleId);
  const live = Boolean(activeTrip && vehicle);

  const [zoom, setZoom] = useState(MIN_ZOOM);
  const scale = useDerivedValue(() => withTiming(zoom, { duration: 220 }));
  const mapStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg2, overflow: 'hidden' }}>
      <Animated.View style={[StyleSheet.absoluteFill, mapStyle]}>
        <StylizedMap pin={live} />
      </Animated.View>

      <View style={[styles.topBar, { top: insets.top + 12 }]}>
        <IconButton floating icon={ChevronLeft} label="Voltar ao início" onPress={() => router.navigate('/')} />
        <Card style={styles.livePill}>
          {live ? <LiveDot /> : <View style={[styles.idleDot, { backgroundColor: colors.fg3 }]} />}
          <Txt size={12} weight={700} color={live ? 'ok' : 'fg3'} style={{ letterSpacing: 0.7 }}>
            {live ? 'AO VIVO' : 'SEM SINAL'}
          </Txt>
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          <Txt size={12} weight={600} color="fg2">{live ? '1 veículo' : '0 veículos'}</Txt>
        </Card>
        <IconButton floating icon={Layers} label="Camadas do mapa" onPress={() => comingSoon('Camadas do mapa')} />
      </View>

      <View style={[styles.zoom, { top: insets.top + 76 }]}>
        <IconButton floating icon={Plus} label="Aproximar" disabled={zoom >= MAX_ZOOM} onPress={() => setZoom((z) => Math.min(MAX_ZOOM, z + 0.5))} />
        <IconButton floating icon={Minus} label="Afastar" disabled={zoom <= MIN_ZOOM} onPress={() => setZoom((z) => Math.max(MIN_ZOOM, z - 0.5))} />
        <IconButton floating icon={Locate} label="Centralizar" color="primary" onPress={() => setZoom(MIN_ZOOM)} />
      </View>

      <Card style={styles.sheet}>
        {activeTrip && vehicle ? (
          <LiveSheet trip={activeTrip} vehicle={vehicle} />
        ) : (
          <>
            <View style={{ gap: 4 }}>
              <Txt size={15} weight={700}>Nenhum veículo em uso</Txt>
              <Txt size={13} color="fg2" style={{ lineHeight: 19 }}>
                Faça check-out de um veículo para acompanhar a viagem em tempo real.
              </Txt>
            </View>
            <Button icon={KeyRound} label="Fazer check-out" onPress={() => router.push('/checkout')} />
          </>
        )}
      </Card>
    </View>
  );
}

function LiveSheet({ trip, vehicle }: { trip: ActiveTrip; vehicle: Vehicle }) {
  const now = useNow(1500);
  const elapsed = now - trip.startedAt;
  const distance = liveDistance(trip, now);
  const driver = vehicle.driver ?? '';

  return (
    <>
      <View style={styles.driverRow}>
        <Avatar name={driver} size={44} />
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <View style={styles.nameRow}>
            <Txt size={15} weight={700} numberOfLines={1} style={{ flexShrink: 1 }}>{driver}</Txt>
            <Chip label="Online" bg="okSoft" fg="ok" />
          </View>
          <Txt size={12} mono color="fg2" numberOfLines={1}>{`${shortModel(vehicle.model)} · ${vehicle.plate}`}</Txt>
        </View>
        <IconButton icon={Phone} label={`Ligar para ${driver}`} color="primary" onPress={() => comingSoon('Ligar para o motorista')} />
      </View>
      <StatRow
        items={[
          { label: 'Em uso', value: formatElapsed(elapsed) },
          { label: 'Distância', value: formatKm(distance) },
          { label: 'Vel. média', value: `${averageSpeed(distance, elapsed) ?? '—'} km/h` },
        ]}
      />
      <View style={styles.actions}>
        <Button
          variant="ghost"
          icon={Route}
          label="Ver rota"
          onPress={() => router.push({ pathname: '/trajeto/[id]', params: { id: trip.tripId } })}
          style={{ flex: 1 }}
        />
        <Button icon={MessageSquareText} label="Mensagem" onPress={() => comingSoon('Mensagem')} style={{ flex: 1 }} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  topBar: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' },
  livePill: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 40, paddingHorizontal: 12, borderRadius: 12 },
  idleDot: { width: 8, height: 8, borderRadius: 4 },
  separator: { width: 1, height: 16 },
  zoom: { position: 'absolute', right: 16, gap: 8 },
  sheet: { position: 'absolute', left: 12, right: 12, bottom: 16, padding: 16, gap: 14 },
  driverRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  actions: { flexDirection: 'row', gap: 8 },
});
