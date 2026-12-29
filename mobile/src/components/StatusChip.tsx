import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import type { TripStatus, VehicleStatus } from '@/data/mock';
import type { ColorName } from '@/theme/colors';
import { useAppTheme } from '@/theme/ThemeProvider';
import { Txt } from './Txt';

const STATUS: Record<VehicleStatus | TripStatus, { label: string; bg: ColorName; fg: ColorName }> = {
  available: { label: 'Disponível', bg: 'okSoft', fg: 'ok' },
  'in-use': { label: 'Em uso', bg: 'infoSoft', fg: 'info' },
  offline: { label: 'Offline', bg: 'dangerSoft', fg: 'danger' },
  completed: { label: 'Concluída', bg: 'okSoft', fg: 'ok' },
  'in-progress': { label: 'Em andamento', bg: 'infoSoft', fg: 'info' },
  suspicious: { label: 'Suspeita', bg: 'warnSoft', fg: 'warn' },
};

export function Chip({ label, bg, fg, leading }: { label: string; bg: ColorName; fg: ColorName; leading?: ReactNode }) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.chip, { backgroundColor: colors[bg] }]}>
      {leading}
      <Txt size={11} weight={600} color={fg}>
        {label}
      </Txt>
    </View>
  );
}

export function StatusChip({ status }: { status: VehicleStatus | TripStatus }) {
  return <Chip {...STATUS[status]} />;
}

const styles = StyleSheet.create({
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
});
