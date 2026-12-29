import { Tabs } from 'expo-router/js-tabs';
import { Bell, House, LayoutGrid, List, Map as MapIcon, type LucideIcon } from 'lucide-react-native';

import { useAppState } from '@/state/AppState';
import { useAppTheme } from '@/theme/ThemeProvider';

const TABS: { name: string; title: string; icon: LucideIcon }[] = [
  { name: 'index', title: 'Início', icon: House },
  { name: 'mapa', title: 'Mapa', icon: MapIcon },
  { name: 'historico', title: 'Histórico', icon: List },
  { name: 'alertas', title: 'Alertas', icon: Bell },
  { name: 'frota', title: 'Frota', icon: LayoutGrid },
];

export default function TabsLayout() {
  const { colors } = useAppTheme();
  const { alerts } = useAppState();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarAllowFontScaling: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.fg3,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
        tabBarLabelStyle: { fontFamily: 'Inter_600SemiBold', fontSize: 11 },
        tabBarBadgeStyle: { backgroundColor: colors.danger, color: colors.dangerFg, fontFamily: 'Inter_600SemiBold', fontSize: 10 },
        sceneStyle: { backgroundColor: colors.bg },
      }}>
      {TABS.map(({ name, title, icon: Icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarBadge: name === 'alertas' && alerts.length > 0 ? alerts.length : undefined,
            tabBarIcon: ({ color, focused }) => <Icon size={22} color={color} strokeWidth={focused ? 2.2 : 1.75} />,
          }}
        />
      ))}
    </Tabs>
  );
}
