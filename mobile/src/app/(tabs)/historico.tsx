import { router } from 'expo-router';
import { Calendar, SlidersHorizontal } from 'lucide-react-native';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/Avatar';
import { Card } from '@/components/Card';
import { IconButton } from '@/components/IconButton';
import { RouteLine } from '@/components/RouteLine';
import { ScreenHeader } from '@/components/ScreenHeader';
import { FilterPills } from '@/components/Segmented';
import { StatusChip } from '@/components/StatusChip';
import { Txt } from '@/components/Txt';
import type { Trip, TripStatus } from '@/data/mock';
import { comingSoon } from '@/lib/comingSoon';
import { formatElapsed, formatKm } from '@/lib/format';
import { useNow } from '@/lib/useNow';
import { liveDistance, useAppState, type ActiveTrip } from '@/state/AppState';
import { useAppTheme } from '@/theme/ThemeProvider';

type Filter = 'all' | TripStatus;

const FILTERS = [
  ['all', 'Todos'],
  ['in-progress', 'Em andamento'],
  ['completed', 'Concluídos'],
  ['suspicious', 'Suspeitos'],
] as const satisfies readonly (readonly [Filter, string])[];

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const { trips, activeTrip } = useAppState();
  const [filter, setFilter] = useState<Filter>('all');
  const list = filter === 'all' ? trips : trips.filter((t) => t.status === filter);

  return (
    <View style={{ flex: 1, paddingTop: insets.top }}>
      <ScreenHeader
        title="Trajetos"
        subtitle={`${trips.length} viagens · últimos 7 dias`}
        right={<IconButton icon={SlidersHorizontal} label="Mais filtros" onPress={() => comingSoon('Mais filtros')} />}
      />
      <FilterPills options={FILTERS} value={filter} onChange={setFilter} />
      <FlatList
        data={list}
        keyExtractor={(t) => t.id}
        renderItem={({ item }) => <TripCard trip={item} active={item.id === activeTrip?.tripId ? activeTrip : undefined} />}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Card style={styles.empty}>
            <Txt size={13} color="fg3">Nenhum trajeto neste filtro.</Txt>
          </Card>
        }
      />
    </View>
  );
}

function TripCard({ trip, active }: { trip: Trip; active?: ActiveTrip }) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint="Abre os detalhes do trajeto"
      onPress={() => router.push({ pathname: '/trajeto/[id]', params: { id: trip.id } })}
      style={({ pressed }) => pressed && { opacity: 0.8 }}>
      <Card style={styles.card}>
        <View style={styles.head}>
          <Avatar name={trip.driver} size={36} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Txt weight={700} numberOfLines={1}>{trip.driver}</Txt>
            <Txt size={11} mono color="fg2" numberOfLines={1}>{trip.vehicle}</Txt>
          </View>
          <StatusChip status={trip.status} />
        </View>
        <View style={{ gap: 4 }}>
          <RouteLine kind="from" text={trip.from} />
          <RouteLine kind="to" text={trip.to} highlight={trip.status === 'suspicious'} />
        </View>
        <View style={styles.meta}>
          <View style={styles.when}>
            <Calendar size={12} color={colors.fg2} />
            <Txt size={12} color="fg2" num>{`${trip.date} · ${trip.time}`}</Txt>
          </View>
          {active ? <LiveFigures trip={active} /> : <Figures duration={trip.duration} km={trip.distance} />}
        </View>
      </Card>
    </Pressable>
  );
}

function Figures({ duration, km }: { duration: string; km: number }) {
  return <Txt size={12} weight={600} color="fg2" num>{`${duration}  ·  ${formatKm(km)}`}</Txt>;
}

function LiveFigures({ trip }: { trip: ActiveTrip }) {
  const now = useNow(1500);
  return <Figures duration={formatElapsed(now - trip.startedAt)} km={liveDistance(trip, now)} />;
}

const styles = StyleSheet.create({
  list: { gap: 10, paddingHorizontal: 20, paddingBottom: 20 },
  card: { padding: 14, gap: 12 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  meta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  when: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  empty: { padding: 24, alignItems: 'center' },
});
