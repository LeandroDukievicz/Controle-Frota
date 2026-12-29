// Tokens do wireframe, convertidos de oklch para hex.
export const lightColors = {
  fg: '#151b21',
  fg2: '#50565c',
  fg3: '#82878c',
  bg: '#f9fafc',
  bg2: '#f1f4f7',
  card: '#ffffff',
  border: '#dfe1e4',
  border2: '#ced1d5',
  primary: '#007176',
  primaryFg: '#ffffff',
  primarySoft: '#dcf4f5',
  primarySoftFg: '#00555a',
  ok: '#349d62',
  okSoft: '#daf7e3',
  warn: '#e19b1b',
  warnSoft: '#ffefcd',
  danger: '#de3b3d',
  dangerFg: '#ffffff',
  dangerSoft: '#ffe8e4',
  info: '#488acb',
  infoSoft: '#e6f4ff',
  shadow: '0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 24px -12px rgba(15, 23, 42, 0.08)',
};

export type Colors = typeof lightColors;

export const darkColors: Colors = {
  fg: '#eff2f5',
  fg2: '#b4b8bc',
  fg3: '#767b80',
  bg: '#0e1217',
  bg2: '#161b21',
  card: '#1c2127',
  border: '#292e34',
  border2: '#383e44',
  primary: '#48b7bd',
  primaryFg: '#0e1217',
  primarySoft: '#113436',
  primarySoftFg: '#96dce0',
  ok: '#4bc680',
  okSoft: '#0f3620',
  warn: '#f9ad26',
  warnSoft: '#472d00',
  danger: '#ff6f69',
  dangerFg: '#0e1217',
  dangerSoft: '#551f1d',
  info: '#67aaed',
  infoSoft: '#192f46',
  shadow: '0 1px 2px rgba(0, 0, 0, 0.4), 0 8px 24px -12px rgba(0, 0, 0, 0.6)',
};

export type ColorName = Exclude<keyof Colors, 'shadow'>;

/** Aplica transparência (0–1) a um token hex. */
export function alpha(hex: string, opacity: number) {
  return hex + Math.round(opacity * 255).toString(16).padStart(2, '0');
}
