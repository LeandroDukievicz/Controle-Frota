import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { Check, ChevronLeft, CircleCheck, Clock, Fuel, Gauge, Octagon, Share2, Sparkles, TriangleAlert, Zap, type LucideIcon } from 'lucide-react-native';
import { Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { IconButton } from '@/components/IconButton';
import { RouteLine } from '@/components/RouteLine';
import { LinkButton, SectionHead } from '@/components/Section';
import { StatRow } from '@/components/Stat';
import { Chip, StatusChip } from '@/components/StatusChip';
import { StylizedMap } from '@/components/StylizedMap';
import { Txt } from '@/components/Txt';
import { getTripAnalysis, type AiFinding, type Trip, type TripAnalysis } from '@/data/mock';
import { BRAND } from '@/lib/brand';
import { formatElapsed, formatKm } from '@/lib/format';
import { useNow } from '@/lib/useNow';
import { averageSpeed, liveDistance, useAppState, type ActiveTrip } from '@/state/AppState';
import { alpha, type ColorName } from '@/theme/colors';
import { useAppTheme } from '@/theme/ThemeProvider';

const FINDING_ICON: Record<AiFinding['icon'], LucideIcon> = { alert: TriangleAlert, clock: Clock, gauge: Gauge, fuel: Fuel, check: CircleCheck };
const FINDING_COLOR: Record<AiFinding['kind'], ColorName> = { warn: 'warn', info: 'info', ok: 'ok', neutral: 'fg2' };

export default function TripScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { trips, activeTrip } = useAppState();
  const trip = trips.find((t) => t.id === id);

  const back = () => (router.canGoBack() ? router.back() : router.replace('/historico'));

  if (!trip) {
    return (
      <View style={styles.notFound}>
        <Txt size={16} weight={700}>Trajeto não encontrado</Txt>
        <Button variant="ghost" label="Voltar ao histórico" onPress={() => router.replace('/historico')} />
      </View>
    );
  }

  const live = trip.id === activeTrip?.tripId ? activeTrip : undefined;
  const share = () => {
    // Fechar a folha de compartilhamento não é um erro para a pessoa.
    Share.share({ message: `${BRAND} · ${trip.driver} (${trip.vehicle})\n${trip.from} → ${trip.to}\n${trip.date}, ${trip.time}` }).catch(() => {});
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ height: insets.top + 250 }}>
        <StylizedMap route />
        <View style={[styles.topBar, { top: insets.top + 12 }]}>
          <IconButton floating icon={ChevronLeft} label="Voltar" onPress={back} />
          <Pressable accessibilityRole="button" onPress={share} style={({ pressed }) => pressed && { opacity: 0.8 }}>
            <Card style={styles.share}>
              <Share2 size={16} color={colors.fg} />
              <Txt size={13} weight={600}>Compartilhar</Txt>
            </Card>
          </Pressable>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.titleRow}>
          <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
            <Txt size={18} weight={700} accessibilityRole="header">{trip.driver}</Txt>
            <Txt size={12} mono color="fg2">{trip.vehicle}</Txt>
            <Txt size={12} color="fg3">{`${trip.date} · ${trip.time}`}</Txt>
          </View>
          <StatusChip status={trip.status} />
        </View>

        <View style={[styles.route, { backgroundColor: colors.bg2, borderColor: colors.border }]}>
          <RouteLine kind="from" text={trip.from} />
          <RouteLine kind="to" text={trip.to} highlight={trip.status === 'suspicious'} />
        </View>

        {live ? (
          <LiveMetrics trip={live} />
        ) : (
          <StatRow
            items={[
              { label: 'Distância', value: formatKm(trip.distance) },
              { label: 'Duração', value: trip.duration },
              { label: 'Vel. média', value: `${trip.avgSpeed || '—'} km/h` },
            ]}
          />
        )}

        {live ? (
          <Card style={styles.pending}>
            <Sparkles size={18} color={colors.primary} />
            <Txt size={13} color="fg2" style={{ flex: 1, lineHeight: 19 }}>
              O Resumo IA e o score de direção aparecem quando a viagem for encerrada.
            </Txt>
          </Card>
        ) : (
          <Analysis trip={trip} />
        )}
        <Records trip={trip} />
      </ScrollView>
    </View>
  );
}

function LiveMetrics({ trip }: { trip: ActiveTrip }) {
  const now = useNow(1500);
  const elapsed = now - trip.startedAt;
  const distance = liveDistance(trip, now);
  return (
    <StatRow
      items={[
        { label: 'Distância', value: formatKm(distance) },
        { label: 'Duração', value: formatElapsed(elapsed) },
        { label: 'Vel. média', value: `${averageSpeed(distance, elapsed) ?? '—'} km/h` },
      ]}
    />
  );
}

function Analysis({ trip }: { trip: Trip }) {
  const { colors } = useAppTheme();
  const { reviewedTrips, markReviewed } = useAppState();
  const analysis = getTripAnalysis(trip);

  return (
    <>
      <Card style={[styles.ai, { borderColor: alpha(colors.primary, 0.3) }]}>
        <LinearGradient colors={[alpha(colors.primary, 0.09), alpha(colors.primary, 0)]} style={StyleSheet.absoluteFill} />
        <View style={styles.aiHead}>
          <View style={[styles.aiBadge, { backgroundColor: colors.primary }]}>
            <Sparkles size={16} color={colors.primaryFg} strokeWidth={2.2} />
          </View>
          <Txt weight={700} accessibilityRole="header" style={{ flex: 1 }}>Resumo IA</Txt>
          <Chip label="EXEMPLO" bg="bg2" fg="fg3" />
        </View>
        {analysis.findings.map((f) => {
          const Icon = FINDING_ICON[f.icon];
          return (
            <View key={f.text} style={styles.finding}>
              <Icon size={16} color={colors[FINDING_COLOR[f.kind]]} style={{ marginTop: 2 }} />
              <Txt size={13} style={{ flex: 1, lineHeight: 19 }}>{f.text}</Txt>
            </View>
          );
        })}
        <View style={[styles.aiFoot, { borderTopColor: colors.border }]}>
          <Txt size={11} color="fg3" style={{ flex: 1 }}>Dados de demonstração</Txt>
          {reviewedTrips.includes(trip.id) ? (
            <View style={styles.reviewed}>
              <Check size={14} color={colors.ok} strokeWidth={2.4} />
              <Txt size={12} weight={600} color="ok">Revisado</Txt>
            </View>
          ) : (
            <LinkButton label="Marcar como revisado" onPress={() => markReviewed(trip.id)} />
          )}
        </View>
      </Card>
      <Score analysis={analysis} />
    </>
  );
}

function Score({ analysis }: { analysis: TripAnalysis }) {
  const { colors } = useAppTheme();
  const { score } = analysis;
  const r = 26;
  const circumference = 2 * Math.PI * r;
  const color = score >= 80 ? colors.ok : score >= 60 ? colors.warn : colors.danger;
  const items = [
    { icon: Zap, label: 'Acelerações', value: analysis.accelerations },
    { icon: Octagon, label: 'Frenagens', value: analysis.brakings },
    { icon: Gauge, label: 'Excesso vel.', value: analysis.speeding },
  ];

  return (
    <Card style={styles.score}>
      <View style={styles.scoreHead}>
        <View style={{ gap: 2 }}>
          <Txt size={12} weight={600} color="fg3">SCORE DE DIREÇÃO</Txt>
          <Txt size={28} weight={700} num>
            {score}
            <Txt weight={600} color="fg3">/100</Txt>
          </Txt>
        </View>
        <Svg width={64} height={64} viewBox="0 0 64 64">
          <Circle cx={32} cy={32} r={r} stroke={colors.border} strokeWidth={6} fill="none" />
          <Circle
            cx={32}
            cy={32}
            r={r}
            stroke={color}
            strokeWidth={6}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={[circumference]}
            strokeDashoffset={circumference * (1 - score / 100)}
            transform="rotate(-90 32 32)"
          />
        </Svg>
      </View>
      <View style={styles.scoreItems}>
        {items.map(({ icon: Icon, label, value }) => (
          <View key={label} style={[styles.scoreItem, { backgroundColor: colors.bg2 }]}>
            <Icon size={14} color={value > 1 ? colors.warn : colors.fg2} />
            <Txt weight={700} num>{value}</Txt>
            <Txt size={10} weight={600} color="fg3" numberOfLines={1}>{label}</Txt>
          </View>
        ))}
      </View>
    </Card>
  );
}

/** Justificativa, observações e fotos registradas pelo motorista. */
function Records({ trip }: { trip: Trip }) {
  const { colors } = useAppTheme();
  const photos = [...(trip.checkoutPhotos ?? []), ...(trip.checkinPhotos ?? [])];
  if (!trip.purpose && !trip.notes && photos.length === 0) return null;
  return (
    <View>
      <SectionHead label="Registros do motorista" />
      <Card style={styles.records}>
        {trip.purpose && <Record label="Justificativa" text={trip.purpose} />}
        {trip.notes && <Record label="Observações / avarias" text={trip.notes} />}
        {photos.length > 0 && (
          <View style={styles.photos}>
            {photos.map((uri, i) => (
              <Image key={uri} source={uri} contentFit="cover" accessibilityLabel={`Foto ${i + 1} do veículo`} style={[styles.photo, { borderColor: colors.border }]} />
            ))}
          </View>
        )}
      </Card>
    </View>
  );
}

function Record({ label, text }: { label: string; text: string }) {
  return (
    <View style={{ gap: 2 }}>
      <Txt size={11} weight={600} color="fg3">{label}</Txt>
      <Txt size={13} style={{ lineHeight: 19 }}>{text}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  topBar: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' },
  share: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 40, paddingHorizontal: 12, borderRadius: 12 },
  content: { paddingHorizontal: 20, paddingTop: 16, gap: 14 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  route: { gap: 6, padding: 12, borderWidth: 1, borderRadius: 12, borderCurve: 'continuous' },
  pending: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
  ai: { padding: 16, gap: 10, overflow: 'hidden' },
  aiHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  aiBadge: { width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  finding: { flexDirection: 'row', gap: 10 },
  aiFoot: { flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: 1, marginTop: 4, paddingTop: 12 },
  reviewed: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  score: { padding: 16, gap: 14 },
  scoreHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  scoreItems: { flexDirection: 'row', gap: 10 },
  scoreItem: { flex: 1, gap: 4, padding: 10, borderRadius: 12 },
  records: { padding: 14, gap: 12 },
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  photo: { width: 72, height: 72, borderRadius: 12, borderWidth: 1 },
});
