import { Truck } from 'lucide-react-native';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Pattern, Rect, Stop, Text as SvgText } from 'react-native-svg';

import { useAppTheme } from '@/theme/ThemeProvider';
import { LiveDot } from './LiveDot';

const AVENUES = ['M-10,180 L420,150', 'M-10,400 L420,420', 'M70,-10 L100,650', 'M280,-10 L260,650'];
const STREETS = ['M-10,80 L420,90', 'M-10,260 L420,255', 'M-10,330 L420,335', 'M-10,500 L420,500', 'M170,-10 L180,650', 'M340,-10 L345,650'];
/** Fica na faixa central, que continua visível quando o mapa vira um cabeçalho baixo. */
const ROUTE = 'M40,401 L176,407 L174,257 L272,257 L270,333 L343,334';
const LABELS = [
  { text: 'AV. COLOMBO', x: 14, y: 146, rotate: -2 },
  { text: 'AV. BRASIL', x: 14, y: 416, rotate: 2 },
  { text: 'R. NEO ALVES MARTINS', x: 108, y: 60, rotate: 88 },
  { text: 'AV. MANDACARU', x: 268, y: 60, rotate: -88 },
];

/** Mapa ilustrativo do wireframe, até a entrada do mapa real. */
export const StylizedMap = memo(function StylizedMap({ route, pin }: { route?: boolean; pin?: boolean }) {
  const { colors } = useAppTheme();
  return (
    <View
      style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg2, overflow: 'hidden' }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height="100%" viewBox="0 0 390 600" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <LinearGradient id="park" x1="0" x2="1" y1="0" y2="0">
            <Stop offset="0" stopColor={colors.okSoft} stopOpacity={0.9} />
            <Stop offset="1" stopColor={colors.okSoft} stopOpacity={0.5} />
          </LinearGradient>
          <Pattern id="grid" width={28} height={28} patternUnits="userSpaceOnUse">
            <Line x1={0} y1={0} x2={28} y2={0} stroke={colors.border} strokeWidth={1} />
            <Line x1={0} y1={0} x2={0} y2={28} stroke={colors.border} strokeWidth={1} />
          </Pattern>
        </Defs>
        <Rect x={-200} y={-200} width={800} height={1000} fill="url(#grid)" />
        <Path d="M260,40 q40,-10 70,30 q20,40 -10,80 q-30,30 -80,10 q-30,-20 -10,-70 q10,-30 30,-50 z" fill="url(#park)" />
        <G stroke={colors.border} strokeWidth={6} fill="none">
          {STREETS.map((d) => <Path key={d} d={d} />)}
        </G>
        <G stroke={colors.border2} strokeWidth={14} fill="none">
          {AVENUES.map((d) => <Path key={d} d={d} />)}
        </G>
        <G stroke={colors.card} strokeWidth={1.5} strokeDasharray="6 8" fill="none">
          {AVENUES.map((d) => <Path key={d} d={d} />)}
        </G>
        {LABELS.map((l) => (
          <SvgText key={l.text} x={l.x} y={l.y} transform={`rotate(${l.rotate} ${l.x} ${l.y})`} fontFamily="Inter_500Medium" fontSize={9} fill={colors.fg3}>
            {l.text}
          </SvgText>
        ))}
        <SvgText x={282} y={80} fontFamily="Inter_500Medium" fontSize={9} fill={colors.ok}>
          PARQUE DO INGÁ
        </SvgText>
        {route && (
          <G>
            <Path
              d={ROUTE}
              stroke={colors.primary}
              strokeWidth={4.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <Circle cx={40} cy={401} r={7} fill={colors.card} stroke={colors.primary} strokeWidth={3} />
            <Circle cx={343} cy={334} r={7} fill={colors.primary} />
            <Circle cx={343} cy={334} r={3} fill={colors.card} />
          </G>
        )}
      </Svg>

      {pin && (
        <View style={styles.pinAnchor}>
          <LiveDot size={40} color="primary" scale={2.6} />
          <View style={[styles.pin, { backgroundColor: colors.primary, borderColor: colors.card }]}>
            <Truck size={18} color={colors.primaryFg} strokeWidth={2.2} />
          </View>
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  pinAnchor: { position: 'absolute', left: '50%', top: '42%', width: 40, height: 40, marginLeft: -20, marginTop: -20 },
  pin: { position: 'absolute', inset: 0, borderRadius: 20, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
});
