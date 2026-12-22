import { format, parseISO, isValid } from 'date-fns';
import { Paise } from '@/types';

export function formatINR(paise: Paise, decimals = 0): string {
  const rupees = (Number.isFinite(paise) ? paise : 0) / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(rupees);
}

export function formatCompactINR(paise: Paise): string {
  const rupees = (Number.isFinite(paise) ? paise : 0) / 100;
  const abs = Math.abs(rupees);
  const sign = rupees < 0 ? '-' : '';
  if (abs >= 1e7) return `${sign}₹${(abs / 1e7).toFixed(2)} Cr`;
  if (abs >= 1e5) return `${sign}₹${(abs / 1e5).toFixed(2)} L`;
  if (abs >= 1e3) return `${sign}₹${(abs / 1e3).toFixed(1)}K`;
  return `${sign}₹${abs.toFixed(0)}`;
}

export function rupeesToPaise(rupees: number): Paise {
  return Math.round((Number.isFinite(rupees) ? rupees : 0) * 100);
}

export function paiseToRupees(paise: Paise): number {
  return Number(((Number.isFinite(paise) ? paise : 0) / 100).toFixed(2));
}

export function formatDate(dateStr?: string, pattern = 'dd MMM yyyy'): string {
  if (!dateStr) return '—';
  const d = parseISO(dateStr);
  if (!isValid(d)) return dateStr;
  return format(d, pattern);
}

export function formatDateTime(dateStr?: string): string {
  return formatDate(dateStr, 'dd MMM yyyy, hh:mm a');
}

export function formatDimensions(wMm: number, hMm: number, dMm: number, unit: 'mm' | 'cm' | 'in' | 'ft' = 'mm'): string {
  if (unit === 'cm') return `${(wMm / 10).toFixed(1)} × ${(hMm / 10).toFixed(1)} × ${(dMm / 10).toFixed(1)} cm`;
  if (unit === 'in') return `${(wMm / 25.4).toFixed(1)} × ${(hMm / 25.4).toFixed(1)} × ${(dMm / 25.4).toFixed(1)} in`;
  if (unit === 'ft') return `${(wMm / 304.8).toFixed(2)} × ${(hMm / 304.8).toFixed(2)} × ${(dMm / 304.8).toFixed(2)} ft`;
  return `${Math.round(wMm)} × ${Math.round(hMm)} × ${Math.round(dMm)} mm`;
}

export function generateId(prefix = ''): string {
  const rand = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return prefix ? `${prefix}-${rand}` : rand;
}

export function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  const formulaSafe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(formulaSafe)) {
    return `"${formulaSafe.replace(/"/g, '""')}"`;
  }
  return formulaSafe;
}

export function downloadCSV(filename: string, headers: string[], rows: unknown[][]): void {
  const csv = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function daysAgoISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

export function daysFromNowISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}
