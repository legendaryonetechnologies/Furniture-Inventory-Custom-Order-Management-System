import { DocumentLine, Paise } from '@/types';

export interface PricingTotals {
  subtotalPaise: Paise;
  discountPaise: Paise;
  netBeforeTaxPaise: Paise;
  taxPaise: Paise;
  deliveryChargePaise: Paise;
  installationChargePaise: Paise;
  roundingPaise: Paise;
  totalPaise: Paise;
}

export function calculateLineTotal(
  qty: number,
  unitPricePaise: Paise,
  discountPercent = 0,
  taxPercent = 0,
  taxInclusive = false
): { grossPaise: Paise; discountPaise: Paise; taxablePaise: Paise; taxPaise: Paise; totalPaise: Paise } {
  const safeQty = Math.max(0, qty);
  const grossPaise = Math.round(safeQty * unitPricePaise);
  const discountPaise = Math.round((grossPaise * Math.min(100, Math.max(0, discountPercent))) / 100);
  const netPaise = grossPaise - discountPaise;

  if (taxInclusive && taxPercent > 0) {
    const taxablePaise = Math.round(netPaise / (1 + taxPercent / 100));
    const taxPaise = netPaise - taxablePaise;
    return { grossPaise, discountPaise, taxablePaise, taxPaise, totalPaise: netPaise };
  }

  const taxPaise = Math.round((netPaise * Math.max(0, taxPercent)) / 100);
  return { grossPaise, discountPaise, taxablePaise: netPaise, taxPaise, totalPaise: netPaise + taxPaise };
}

export function calculateDocumentTotals(
  lines: Pick<DocumentLine, 'qty' | 'unitPricePaise' | 'discountPercent' | 'taxPercent'>[],
  deliveryChargePaise: Paise = 0,
  installationChargePaise: Paise = 0,
  invoiceDiscountPaise: Paise = 0,
  taxInclusive = false
): PricingTotals {
  let subtotalPaise = 0;
  let lineDiscountPaise = 0;
  let taxPaise = 0;

  for (const line of lines) {
    const calc = calculateLineTotal(line.qty, line.unitPricePaise, line.discountPercent, line.taxPercent, taxInclusive);
    subtotalPaise += calc.grossPaise;
    lineDiscountPaise += calc.discountPaise;
    taxPaise += calc.taxPaise;
  }

  const discountPaise = Math.min(subtotalPaise, lineDiscountPaise + Math.max(0, invoiceDiscountPaise));
  const netBeforeTaxPaise = Math.max(0, subtotalPaise - discountPaise);
  const preRoundTotal = taxInclusive
    ? netBeforeTaxPaise + deliveryChargePaise + installationChargePaise
    : netBeforeTaxPaise + taxPaise + deliveryChargePaise + installationChargePaise;

  // Round to nearest rupee (100 paise)
  const roundedRupees = Math.round(preRoundTotal / 100) * 100;
  const roundingPaise = roundedRupees - preRoundTotal;

  return {
    subtotalPaise,
    discountPaise,
    netBeforeTaxPaise,
    taxPaise,
    deliveryChargePaise,
    installationChargePaise,
    roundingPaise,
    totalPaise: roundedRupees,
  };
}
