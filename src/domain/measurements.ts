import { DimensionUnit } from '@/types';

const MM_PER_UNIT: Record<DimensionUnit, number> = {
  mm: 1,
  cm: 10,
  in: 25.4,
  ft: 304.8,
};

export function toMillimetres(value: number, from: DimensionUnit): number {
  return Number((value * MM_PER_UNIT[from]).toFixed(2));
}

export function fromMillimetres(mm: number, to: DimensionUnit): number {
  return Number((mm / MM_PER_UNIT[to]).toFixed(2));
}

export function convertDimension(value: number, from: DimensionUnit, to: DimensionUnit): number {
  if (from === to) return value;
  return fromMillimetres(toMillimetres(value, from), to);
}

export interface PanelInput {
  name: string;
  lengthMm: number;
  widthMm: number;
  qty: number;
  wastagePercent: number;
  edgeBandSides?: number; // 0-4 sides
}

export interface PanelEstimate {
  totalAreaSqFt: number;
  totalAreaWithWastageSqFt: number;
  estimatedSheets8x4: number; // Standard 2440 x 1220 mm = 32 sq ft
  estimatedEdgeBandingMetres: number;
}

export function estimatePanelMaterials(panels: PanelInput[]): PanelEstimate {
  let totalAreaSqMm = 0;
  let totalAreaWithWastageSqMm = 0;
  let edgeBandMm = 0;

  for (const p of panels) {
    const area = Math.max(0, p.lengthMm) * Math.max(0, p.widthMm) * Math.max(0, p.qty);
    totalAreaSqMm += area;
    totalAreaWithWastageSqMm += area * (1 + Math.max(0, p.wastagePercent) / 100);
    const sides = p.edgeBandSides ?? 4;
    if (sides === 4) edgeBandMm += 2 * (p.lengthMm + p.widthMm) * p.qty;
    else if (sides === 2) edgeBandMm += 2 * p.lengthMm * p.qty;
    else if (sides === 1) edgeBandMm += p.lengthMm * p.qty;
  }

  const MM2_PER_SQFT = 92903.04;
  const totalAreaSqFt = Number((totalAreaSqMm / MM2_PER_SQFT).toFixed(2));
  const totalAreaWithWastageSqFt = Number((totalAreaWithWastageSqMm / MM2_PER_SQFT).toFixed(2));
  const estimatedSheets8x4 = Math.ceil(totalAreaWithWastageSqFt / 32);

  return {
    totalAreaSqFt,
    totalAreaWithWastageSqFt,
    estimatedSheets8x4,
    estimatedEdgeBandingMetres: Number((edgeBandMm / 1000).toFixed(2)),
  };
}
