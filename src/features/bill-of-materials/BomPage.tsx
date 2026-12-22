import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Calculator } from 'lucide-react';
import { db } from '@/database/db';
import { estimatePanelMaterials } from '@/domain/measurements';
import { Card, Input, Label, PageHeader, StatusBadge } from '@/components/ui/primitives';
import { formatINR } from '@/utils/format';

export function BomPage() {
  const boms = useLiveQuery(() => db.boms.toArray(), []) ?? [];
  const rawMaterials = useLiveQuery(() => db.rawMaterials.toArray(), []) ?? [];

  const [lengthMm, setLengthMm] = useState('2400');
  const [widthMm, setWidthMm] = useState('600');
  const [qty, setQty] = useState('6');
  const [wastage, setWastage] = useState('8');

  const estimate = estimatePanelMaterials([
    { name: 'Panel Batch', lengthMm: Number(lengthMm) || 0, widthMm: Number(widthMm) || 0, qty: Number(qty) || 0, wastagePercent: Number(wastage) || 0 },
  ]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Bill of Materials & Panel Estimator"
        description="Estimated material requirements, wastage allowances, shortages, and quick 8×4 ft sheet estimation."
      />

      {/* Panel Calculation Workspace */}
      <Card className="p-4 sm:p-5">
        <div className="flex items-center gap-2 mb-3">
          <Calculator className="h-4 w-4 text-[#465642] dark:text-[#A7BE96]" />
          <h2 className="font-heading text-[15px] font-semibold">Furniture Panel Sheet Estimator (Planning Aid)</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          <div><Label>Panel Length (mm)</Label><Input type="number" value={lengthMm} onChange={(e) => setLengthMm(e.target.value)} /></div>
          <div><Label>Panel Width (mm)</Label><Input type="number" value={widthMm} onChange={(e) => setWidthMm(e.target.value)} /></div>
          <div><Label>Panel Qty</Label><Input type="number" value={qty} onChange={(e) => setQty(e.target.value)} /></div>
          <div><Label>Wastage (%)</Label><Input type="number" value={wastage} onChange={(e) => setWastage(e.target.value)} /></div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl bg-[var(--bg-surface)]/70 text-[13px]">
          <div><div className="text-[11px] text-[var(--text-muted)]">Net Panel Area</div><strong className="tabular-nums">{estimate.totalAreaSqFt} sq ft</strong></div>
          <div><div className="text-[11px] text-[var(--text-muted)]">Area + Wastage</div><strong className="tabular-nums">{estimate.totalAreaWithWastageSqFt} sq ft</strong></div>
          <div><div className="text-[11px] text-[var(--text-muted)]">Est. 8×4 ft Boards</div><strong className="tabular-nums text-[#465642] dark:text-[#A7BE96]">{estimate.estimatedSheets8x4} sheets</strong></div>
          <div><div className="text-[11px] text-[var(--text-muted)]">Est. Edge Banding</div><strong className="tabular-nums">{estimate.estimatedEdgeBandingMetres} m</strong></div>
        </div>
      </Card>

      {/* BOM Cards */}
      <div className="space-y-4">
        {boms.map((bom) => (
          <Card key={bom.id} className="overflow-hidden">
            <div className="p-4 border-b border-[var(--border-color)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[var(--bg-surface)]/45">
              <div>
                <div className="font-heading text-[15px] font-semibold">{bom.bomNo} — {bom.name}</div>
                <div className="text-[12px] text-[var(--text-muted)]">Custom Order: {bom.customOrderNo} · Order Qty: {bom.orderQty}</div>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-heading font-bold tabular-nums">{formatINR(bom.estimatedTotalCostPaise)}</span>
                <StatusBadge status={bom.status} />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12.5px]">
                <thead className="border-b border-[var(--border-color)] text-[11px] uppercase text-[var(--text-muted)]">
                  <tr>
                    <th className="p-3">Material</th>
                    <th className="p-3 text-right">Qty/Unit</th>
                    <th className="p-3 text-right">Wastage</th>
                    <th className="p-3 text-right">Planned Qty</th>
                    <th className="p-3 text-right">Available</th>
                    <th className="p-3 text-right">Shortage</th>
                    <th className="p-3 text-right">Est. Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-color)]">
                  {bom.lines.map((l, idx) => {
                    const planned = Number((l.qtyPerUnit * bom.orderQty * (1 + l.wastagePercent / 100)).toFixed(1));
                    const rm = rawMaterials.find((x) => x.id === l.materialId);
                    const avail = rm ? Math.max(0, rm.physicalQty - rm.allocatedQty) : 0;
                    const short = Math.max(0, Number((planned - avail).toFixed(1)));
                    return (
                      <tr key={idx}>
                        <td className="p-3 font-medium">{l.materialName}</td>
                        <td className="p-3 text-right tabular-nums">{l.qtyPerUnit} {l.unit}</td>
                        <td className="p-3 text-right tabular-nums">{l.wastagePercent}%</td>
                        <td className="p-3 text-right tabular-nums font-medium">{planned} {l.unit}</td>
                        <td className="p-3 text-right tabular-nums">{avail} {l.unit}</td>
                        <td className={`p-3 text-right tabular-nums font-semibold ${short > 0 ? 'text-[#BC4545]' : 'text-[#24734D]'}`}>
                          {short > 0 ? `${short} ${l.unit}` : 'OK'}
                        </td>
                        <td className="p-3 text-right tabular-nums">{formatINR(Math.round(planned * l.unitCostPaise))}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
