export function toNumber(value: unknown, fallback = 0): number {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : fallback;
  }
  if (typeof value === 'string') {
    const cleaned = value.trim().replace(',', '.');
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
}

export function formatCompactCurrency(value: number): string {
  const num = Number.isFinite(value) ? value : 0;
  if (Math.abs(num) >= 1_000_000) {
    return `R$ ${(num / 1_000_000).toFixed(1).replace('.', ',')}M`;
  }
  if (Math.abs(num) >= 1_000) {
    return `R$ ${(num / 1_000).toFixed(1).replace('.', ',')}k`;
  }
  return formatCurrency(num);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('pt-BR').format(Number.isFinite(value) ? value : 0);
}

export function formatPercent(value: number, decimals = 1): string {
  const num = Number.isFinite(value) ? value : 0;
  return `${num.toFixed(decimals).replace('.', ',')}%`;
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('T')[0].split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}`;
  }
  return isoDate;
}

export const SEGMENT_COLORS: Record<string, string> = {
  CERVEJA: '#ff8c00',
  REFRI: '#1971c2',
  REFRIGERANTE: '#1971c2',
  AGUA: '#0ca678',
  ÁGUA: '#0ca678',
  DESTILADO: '#7048e8',
  DESTILADOS: '#7048e8',
  ENERGETICO: '#e64980',
  ENERGÉTICO: '#e64980',
  VINHO: '#9c36b5',
  SUCO: '#f59f00',
  GELO: '#4dabf7',
  CARVAO: '#495057',
  CARVÃO: '#495057',
  OUTROS: '#868e96',
};

const FALLBACK_PALETTE = [
  '#ff8c00',
  '#1971c2',
  '#2f9e44',
  '#7048e8',
  '#c92a2a',
  '#0ca678',
  '#f59f00',
  '#868e96',
];

export function getSegmentColor(segmento: string, index = 0): string {
  const upper = (segmento || 'OUTROS').trim().toUpperCase();
  return SEGMENT_COLORS[upper] ?? FALLBACK_PALETTE[index % FALLBACK_PALETTE.length];
}
