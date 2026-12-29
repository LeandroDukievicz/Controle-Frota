import { router } from 'expo-router';
import { CheckCheck, CircleCheck } from 'lucide-react-native';
import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AlertRow } from '@/components/AlertRow';
import { Card } from '@/components/Card';
import { IconButton } from '@/components/IconButton';
import { ScreenHeader } from '@/components/ScreenHeader';
import { FilterPills } from '@/components/Segmented';
import { Txt } from '@/components/Txt';
import type { AlertType } from '@/data/mock';
import { plural } from '@/lib/format';
import { useAppState } from '@/state/AppState';
import { useAppTheme } from '@/theme/ThemeProvider';

type Filter = 'all' | 'high' | AlertType;

const FILTERS = [
  ['all', 'Todos'],
  ['high', 'Críticos'],
  ['offline', 'Offline'],
  ['route', 'Rota'],
  ['geofence', 'Cerca'],
  ['speed', 'Velocidade'],
  ['maintenance', 'Manutenção'],
] as const satisfies readonly (readonly [Filter, string])[];

export default function AlertsScreen() {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { alerts, acknowledge } = useAppState();
  const [filter, setFilter] = useState<Filter>('all');

  const list = alerts.filter((a) => filter === 'all' || (filter === 'high' ? a.severity === 'high' : a.type === filter));
  const critical = alerts.filter((a) => a.severity === 'high').length;

  return (
    <View style={{ flex: 1, paddingTop: insets.top }}>
      <ScreenHeader
        title="Alertas"
        subtitle={`${plural(alerts.length, 'ativo')} · ${plural(critical, 'crítico')}`}
        right={
          <IconButton
            icon={CheckCheck}
            label="Reconhecer todos os alertas visíveis"
            disabled={list.length === 0}
            onPress={() => acknowledge(list.map((a) => a.id))}
          />
        }
      />
      <FilterPills options={FILTERS} value={filter} onChange={setFilter} />
      <FlatList
        data={list}
        keyExtractor={(a) => a.id}
        renderItem={({ item }) => (
          <AlertRow alert={item} actions={{ onMap: () => router.navigate('/mapa'), onAcknowledge: () => acknowledge([item.id]) }} />
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Card style={styles.empty}>
            <CircleCheck size={32} color={colors.ok} strokeWidth={1.5} />
            <Txt size={15} weight={700}>Tudo em ordem</Txt>
            <Txt size={12} color="fg3">
              {alerts.length ? 'Nenhum alerta ativo neste filtro.' : 'Nenhum alerta ativo no momento.'}
            </Txt>
          </Card>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 10, paddingHorizontal: 20, paddingBottom: 20 },
  empty: { padding: 32, alignItems: 'center', gap: 6 },
});
