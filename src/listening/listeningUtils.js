/**
 * Utilidades de formato numérico y normalización de texto para Escucha Digital Brum.
 */

export function formatReach(n) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return 'N/D';
  const v = Number(n);
  if (Math.abs(v) >= 1_000_000) return `${(v / 1_000_000).toFixed(2).replace('.', ',')} M`;
  if (Math.abs(v) >= 1_000) return `${(v / 1_000).toFixed(1).replace('.', ',')} mil`;
  return new Intl.NumberFormat('es-GT').format(Math.round(v));
}

export function formatInt(n) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return 'N/D';
  return new Intl.NumberFormat('es-ES', { useGrouping: 'always' }).format(Math.round(Number(n)));
}

export function normalizeListeningText(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}
