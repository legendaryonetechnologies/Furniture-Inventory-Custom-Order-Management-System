import { BOMLine, Delivery, Paise, ProductVariant, RawMaterial } from '@/types';

export function getVariantAvailableStock(v: Pick<ProductVariant, 'stockQty' | 'reservedQty'>): number {
  return Math.max(0, v.stockQty - v.reservedQty);
}

export function getMaterialAvailableStock(m: Pick<RawMaterial, 'physicalQty' | 'allocatedQty'>): number {
  return Math.max(0, Number((m.physicalQty - m.allocatedQty).toFixed(3)));
}

export function assertNonNegativeStock(currentQty: number, delta: number, label: string): number {
  const next = Number((currentQty + delta).toFixed(3));
  if (next < 0) {
    throw new Error(`Insufficient stock for ${label}. Available: ${currentQty}, Requested: ${Math.abs(delta)}.`);
  }
  return next;
}

export interface BOMLineCalculation {
  materialId: string;
  materialName: string;
  requiredQty: number;
  wastageQty: number;
  plannedQty: number;
  availableQty: number;
  shortageQty: number;
  estimatedCostPaise: Paise;
}

export function calculateBOM(
  lines: BOMLine[],
  orderQty: number,
  stockByMaterialId: Record<string, number>
): { items: BOMLineCalculation[]; totalEstimatedCostPaise: Paise; hasShortage: boolean } {
  let totalEstimatedCostPaise = 0;
  let hasShortage = false;

  const items = lines.map((l) => {
    const requiredQty = Number((l.qtyPerUnit * orderQty).toFixed(2));
    const wastageQty = Number(((requiredQty * l.wastagePercent) / 100).toFixed(2));
    const plannedQty = Number((requiredQty + wastageQty).toFixed(2));
    const availableQty = Number((stockByMaterialId[l.materialId] ?? 0).toFixed(2));
    const shortageQty = Math.max(0, Number((plannedQty - availableQty).toFixed(2)));
    if (shortageQty > 0) hasShortage = true;
    const estimatedCostPaise = Math.round(plannedQty * l.unitCostPaise);
    totalEstimatedCostPaise += estimatedCostPaise;

    return {
      materialId: l.materialId,
      materialName: l.materialName,
      requiredQty,
      wastageQty,
      plannedQty,
      availableQty,
      shortageQty,
      estimatedCostPaise,
    };
  });

  return { items, totalEstimatedCostPaise, hasShortage };
}

export function calculateCustomOrderCostSummary(params: {
  estimatedMaterialCostPaise: Paise;
  estimatedLabourCostPaise: Paise;
  estimatedHardwareCostPaise: Paise;
  actualMaterialCostPaise: Paise;
  actualLabourCostPaise: Paise;
  quotedPricePaise: Paise;
}) {
  const estimatedTotalCostPaise =
    params.estimatedMaterialCostPaise + params.estimatedLabourCostPaise + params.estimatedHardwareCostPaise;
  const actualTotalCostPaise = params.actualMaterialCostPaise + params.actualLabourCostPaise;
  const variancePaise = actualTotalCostPaise - estimatedTotalCostPaise;
  const grossProfitPaise = params.quotedPricePaise - (actualTotalCostPaise > 0 ? actualTotalCostPaise : estimatedTotalCostPaise);
  const grossMarginPercent =
    params.quotedPricePaise > 0 ? Number(((grossProfitPaise / params.quotedPricePaise) * 100).toFixed(1)) : 0;

  return {
    estimatedTotalCostPaise,
    actualTotalCostPaise,
    variancePaise,
    grossProfitPaise,
    grossMarginPercent,
  };
}

export function detectDeliveryConflict(
  existingDeliveries: Delivery[],
  candidate: { id?: string; vehicleId: string; scheduledDate: string; timeWindow: string }
): Delivery | undefined {
  const targetDay = candidate.scheduledDate.slice(0, 10);
  return existingDeliveries.find(
    (d) =>
      d.id !== candidate.id &&
      d.vehicleId === candidate.vehicleId &&
      d.scheduledDate.slice(0, 10) === targetDay &&
      d.timeWindow === candidate.timeWindow &&
      !['Delivered', 'Failed Delivery', 'Returned'].includes(d.status)
  );
}
