const km1 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const int = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });

/** 47.3 → "47,3 km" */
export const formatKm = (value: number) => `${km1.format(value)} km`;

/** 18420 → "18.420" */
export const formatInt = (value: number) => int.format(value);

/** Milissegundos → "2h 14m" */
export function formatElapsed(ms: number) {
  const totalMin = Math.max(0, Math.floor(ms / 60_000));
  return `${Math.floor(totalMin / 60)}h ${String(totalMin % 60).padStart(2, '0')}m`;
}

/** Timestamp → "08:42" */
export function formatTime(ts: number) {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** "Carolina Meneghetti" → "CM" */
export function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('');
}

/** "VW Saveiro Robust" → "VW Saveiro" */
export const shortModel = (model: string) => model.split(' ').slice(0, 2).join(' ');

export const onlyDigits = (text: string) => text.replace(/\D/g, '');

/** (1, 'ativo') → "1 ativo"; (3, 'ativo') → "3 ativos" */
export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;
