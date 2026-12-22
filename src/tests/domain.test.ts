import { describe, expect, it } from 'vitest';
import { calculateDocumentTotals, calculateLineTotal } from '@/domain/pricing';
import { convertDimension, estimatePanelMaterials, toMillimetres } from '@/domain/measurements';
import {
  assertNonNegativeStock,
  calculateBOM,
  calculateCustomOrderCostSummary,
  detectDeliveryConflict,
  getMaterialAvailableStock,
  getVariantAvailableStock,
} from '@/domain/inventory';
import { rupeesToPaise } from '@/utils/format';

describe('Pricing Engine', () => {
  it('calculates exclusive tax and discounts accurately in integer paise', () => {
    const line = calculateLineTotal(2, rupeesToPaise(10000), 10, 18, false);
    expect(line.grossPaise).toBe(rupeesToPaise(20000));
    expect(line.discountPaise).toBe(rupeesToPaise(2000));
    expect(line.taxablePaise).toBe(rupeesToPaise(18000));
    expect(line.taxPaise).toBe(rupeesToPaise(3240));
    expect(line.totalPaise).toBe(rupeesToPaise(21240));
  });

  it('calculates document totals with delivery and installation fees', () => {
    const totals = calculateDocumentTotals(
      [{ qty: 1, unitPricePaise: rupeesToPaise(48500), discountPercent: 0, taxPercent: 18 }],
      rupeesToPaise(750),
      rupeesToPaise(1200)
    );
    expect(totals.subtotalPaise).toBe(rupeesToPaise(48500));
    expect(totals.taxPaise).toBe(rupeesToPaise(8730));
    expect(totals.totalPaise).toBe(rupeesToPaise(59180));
  });
});

describe('Measurement & Panel Calculations', () => {
  it('converts feet and inches accurately to millimetres', () => {
    expect(toMillimetres(1, 'ft')).toBeCloseTo(304.8, 1);
    expect(convertDimension(100, 'cm', 'mm')).toBe(1000);
  });

  it('estimates 8x4 sheet count and edge banding from panels', () => {
    const res = estimatePanelMaterials([
      { name: 'Side Panels', lengthMm: 2400, widthMm: 600, qty: 4, wastagePercent: 10 },
    ]);
    expect(res.totalAreaSqFt).toBeGreaterThan(60);
    expect(res.estimatedSheets8x4).toBeGreaterThanOrEqual(3);
    expect(res.estimatedEdgeBandingMetres).toBe(24);
  });
});

describe('Inventory & BOM Rules', () => {
  it('computes available stock correctly and prevents negative inventory', () => {
    expect(getVariantAvailableStock({ stockQty: 7, reservedQty: 2 })).toBe(5);
    expect(getMaterialAvailableStock({ physicalQty: 20, allocatedQty: 6 })).toBe(14);
    expect(() => assertNonNegativeStock(3, -5, 'Teak Bed')).toThrow(/Insufficient stock/);
  });

  it('calculates BOM planned quantities, wastage, and material shortages', () => {
    const res = calculateBOM(
      [{ materialId: 'rm-1', materialName: 'Plywood', unit: 'sheets', qtyPerUnit: 10, wastagePercent: 10, unitCostPaise: 200000 }],
      2,
      { 'rm-1': 15 }
    );
    expect(res.items[0].requiredQty).toBe(20);
    expect(res.items[0].plannedQty).toBe(22);
    expect(res.items[0].shortageQty).toBe(7);
    expect(res.hasShortage).toBe(true);
  });

  it('calculates custom order costing summary accurately', () => {
    const c = calculateCustomOrderCostSummary({
      estimatedMaterialCostPaise: rupeesToPaise(50000),
      estimatedLabourCostPaise: rupeesToPaise(20000),
      estimatedHardwareCostPaise: rupeesToPaise(10000),
      actualMaterialCostPaise: rupeesToPaise(52000),
      actualLabourCostPaise: rupeesToPaise(18000),
      quotedPricePaise: rupeesToPaise(100000),
    });
    expect(c.estimatedTotalCostPaise).toBe(rupeesToPaise(80000));
    expect(c.actualTotalCostPaise).toBe(rupeesToPaise(70000));
    expect(c.grossProfitPaise).toBe(rupeesToPaise(30000));
    expect(c.grossMarginPercent).toBe(30);
  });

  it('detects vehicle scheduling conflicts on same date and time window', () => {
    const conflict = detectDeliveryConflict(
      [
        {
          id: 'd1', deliveryNo: 'DEL-1', orderNo: 'SO-1', customerId: 'c1', customerName: 'A',
          branchId: 'b1', warehouseId: 'w1', deliveryAddress: '', deliveryArea: '',
          scheduledDate: '2026-12-25T10:00:00.000Z', timeWindow: '09:30 AM – 12:30 PM',
          vehicleId: 'v1', vehicleNo: 'TN-33', driverName: 'M', packageCount: 2,
          installationRequired: false, status: 'Scheduled', notes: '', createdAt: '', updatedAt: '',
        },
      ],
      { vehicleId: 'v1', scheduledDate: '2026-12-25T10:00:00.000Z', timeWindow: '09:30 AM – 12:30 PM' }
    );
    expect(conflict).toBeDefined();
  });
});
