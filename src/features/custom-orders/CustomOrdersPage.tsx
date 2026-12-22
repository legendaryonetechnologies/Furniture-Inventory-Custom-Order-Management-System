import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { type ColumnDef } from '@tanstack/react-table';
import { Plus, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '@/database/db';
import { calculateCustomOrderCostSummary } from '@/domain/inventory';
import { Button, Card, Input, Label, Modal, PageHeader, Select, StatusBadge } from '@/components/ui/primitives';
import { DataTable } from '@/components/tables/DataTable';
import { formatDate, formatDimensions, formatINR, generateId, rupeesToPaise } from '@/utils/format';
import { CustomOrder } from '@/types';

const STAGES: CustomOrder['stage'][] = ['Design', 'Material Allocation', 'Cutting', 'Assembly', 'Finishing', 'Quality Check', 'Ready', 'Delivered'];

export function CustomOrdersPage() {
  const orders = useLiveQuery(() => db.customOrders.toArray(), []) ?? [];
  const customers = useLiveQuery(() => db.customers.toArray(), []) ?? [];
  const [selected, setSelected] = useState<CustomOrder | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [customerId, setCustomerId] = useState('');
  const [furnitureType, setFurnitureType] = useState('');
  const [roomType, setRoomType] = useState('Master Bedroom');
  const [material, setMaterial] = useState('BWP Marine Plywood');
  const [finish, setFinish] = useState('Warm Sand Laminate');
  const [widthMm, setWidthMm] = useState('2400');
  const [heightMm, setHeightMm] = useState('2100');
  const [depthMm, setDepthMm] = useState('600');
  const [quoteRs, setQuoteRs] = useState('125000');

  const handleCreate = async () => {
    if (!furnitureType.trim()) {
      toast.error('Please enter furniture type / title.');
      return;
    }
    const cust = customers.find((c) => c.id === customerId) ?? customers[0];
    const now = new Date().toISOString();
    const orderNo = `LEO-CO-${101 + orders.length}`;
    const q = rupeesToPaise(Number(quoteRs) || 0);
    await db.customOrders.add({
      id: generateId('co'), orderNo, customerId: cust?.id ?? 'cust-1', customerName: cust?.name ?? 'Demo Customer',
      branchId: cust?.branchId ?? 'br-erode', projectName: `${cust?.name.split(' ')[0] ?? 'Custom'} ${roomType}`,
      roomType, furnitureType: furnitureType.trim(),
      widthMm: Number(widthMm) || 1800, heightMm: Number(heightMm) || 900, depthMm: Number(depthMm) || 600,
      materialPreference: material, finishPreference: finish, colourPreference: finish,
      hardwareNotes: 'Soft-close hinges & concealed channels', qty: 1,
      estimatedMaterialCostPaise: Math.round(q * 0.42),
      estimatedLabourCostPaise: Math.round(q * 0.16),
      estimatedHardwareCostPaise: Math.round(q * 0.08),
      actualMaterialCostPaise: 0, actualLabourCostPaise: 0,
      quotedPricePaise: q, advancePaidPaise: Math.round(q * 0.4),
      orderDate: now, expectedCompletionDate: new Date(Date.now() + 18 * 86400000).toISOString(),
      expectedDeliveryDate: new Date(Date.now() + 21 * 86400000).toISOString(),
      assignedManagerName: 'Manikandan S', workshopName: 'LEO Erode Woodcraft Workshop',
      priority: 'Normal', stage: 'Design', status: 'Awaiting Design Approval', progressPercent: 15,
      notes: 'Created from Custom Orders workspace.', createdAt: now, updatedAt: now,
    });
    toast.success(`Created custom order ${orderNo}`);
    setCreateOpen(false);
    setFurnitureType('');
  };

  const advanceStage = async (co: CustomOrder, nextStage: CustomOrder['stage']) => {
    const idx = STAGES.indexOf(nextStage);
    const pct = Math.min(100, Math.round(((idx + 1) / STAGES.length) * 100));
    const status: CustomOrder['status'] = nextStage === 'Ready' ? 'Ready for Delivery' : nextStage === 'Delivered' ? 'Completed' : 'Active';
    await db.customOrders.update(co.id, { stage: nextStage, progressPercent: pct, status, updatedAt: new Date().toISOString() });
    setSelected({ ...co, stage: nextStage, progressPercent: pct, status });
    toast.success(`${co.orderNo} moved to ${nextStage}`);
  };

  const columns: ColumnDef<CustomOrder>[] = [
    { header: 'Order No', accessorKey: 'orderNo', cell: ({ row }) => <span className="font-semibold tabular-nums">{row.original.orderNo}</span> },
    { header: 'Furniture Item', accessorKey: 'furnitureType' },
    { header: 'Customer', accessorKey: 'customerName' },
    { header: 'Dimensions', id: 'dims', cell: ({ row }) => <span className="text-[12px] text-[var(--text-secondary)] tabular-nums">{formatDimensions(row.original.widthMm, row.original.heightMm, row.original.depthMm)}</span> },
    { header: 'Stage', accessorKey: 'stage', cell: ({ row }) => <StatusBadge status={row.original.stage} /> },
    {
      header: 'Progress',
      accessorKey: 'progressPercent',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <div className="w-16 h-1.5 rounded-full bg-[var(--border-color)] overflow-hidden">
            <div className="h-full bg-[#465642] dark:bg-[#A7BE96]" style={{ width: `${row.original.progressPercent}%` }} />
          </div>
          <span className="text-[11.5px] tabular-nums">{row.original.progressPercent}%</span>
        </div>
      ),
    },
    { header: 'Quoted', accessorKey: 'quotedPricePaise', cell: ({ row }) => <span className="tabular-nums font-medium">{formatINR(row.original.quotedPricePaise)}</span> },
    { header: 'Due', accessorKey: 'expectedDeliveryDate', cell: ({ row }) => formatDate(row.original.expectedDeliveryDate, 'dd MMM') },
    { header: 'Status', accessorKey: 'status', cell: ({ row }) => <StatusBadge status={row.original.status} /> },
    {
      header: 'View',
      id: 'view',
      cell: ({ row }) => (
        <Button variant="outline" size="xs" onClick={() => setSelected(row.original)}>
          <Eye className="h-3.5 w-3.5" />
        </Button>
      ),
    },
  ];

  const costing = selected ? calculateCustomOrderCostSummary(selected) : null;

  return (
    <div>
      <PageHeader
        title="Custom Furniture Orders"
        description="Track made-to-order builds from measurements and design approval through production, costing, QC, and delivery."
        actions={
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> New Custom Order
          </Button>
        }
      />

      <DataTable
        data={orders}
        columns={columns}
        searchPlaceholder="Search order no, customer, furniture..."
        exportFilename="LEO-Custom-Orders"
        exportHeaders={['Order No', 'Customer', 'Furniture', 'Stage', 'Quoted', 'Advance', 'Status']}
        exportRow={(c) => [c.orderNo, c.customerName, c.furnitureType, c.stage, c.quotedPricePaise / 100, c.advancePaidPaise / 100, c.status]}
      />

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.orderNo} — ${selected.furnitureType}` : ''}
        description={selected ? `${selected.customerName} · ${selected.roomType}` : undefined}
        maxWidth="max-w-3xl"
        footer={<Button variant="outline" onClick={() => setSelected(null)}>Close</Button>}
      >
        {selected && costing && (
          <div className="space-y-4 text-[13px]">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 rounded-lg bg-[var(--bg-surface)]/70">
                <div className="text-[11px] text-[var(--text-muted)]">Dimensions</div>
                <div className="font-semibold mt-0.5 tabular-nums">{formatDimensions(selected.widthMm, selected.heightMm, selected.depthMm)}</div>
              </div>
              <div className="p-3 rounded-lg bg-[var(--bg-surface)]/70">
                <div className="text-[11px] text-[var(--text-muted)]">Quoted Value</div>
                <div className="font-semibold mt-0.5 tabular-nums">{formatINR(selected.quotedPricePaise)}</div>
              </div>
              <div className="p-3 rounded-lg bg-[var(--bg-surface)]/70">
                <div className="text-[11px] text-[var(--text-muted)]">Est. Total Cost</div>
                <div className="font-semibold mt-0.5 tabular-nums">{formatINR(costing.estimatedTotalCostPaise)}</div>
              </div>
              <div className="p-3 rounded-lg bg-[var(--bg-surface)]/70">
                <div className="text-[11px] text-[var(--text-muted)]">Gross Profit Est.</div>
                <div className="font-semibold mt-0.5 tabular-nums text-[#24734D]">
                  {formatINR(costing.grossProfitPaise)} ({costing.grossMarginPercent}%)
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-heading text-[13px] font-semibold mb-2">Production Stage Progression</h4>
              <div className="flex flex-wrap gap-1.5">
                {STAGES.map((st) => (
                  <Button
                    key={st}
                    size="xs"
                    variant={selected.stage === st ? 'primary' : 'outline'}
                    onClick={() => advanceStage(selected, st)}
                  >
                    {st}
                  </Button>
                ))}
              </div>
            </div>

            <Card className="p-3.5 space-y-1.5 bg-[var(--bg-surface)]/40">
              <div><strong>Material:</strong> {selected.materialPreference}</div>
              <div><strong>Finish / Colour:</strong> {selected.finishPreference}</div>
              <div><strong>Hardware:</strong> {selected.hardwareNotes}</div>
              <div><strong>Workshop:</strong> {selected.workshopName} (Manager: {selected.assignedManagerName})</div>
              <div><strong>Expected Delivery:</strong> {formatDate(selected.expectedDeliveryDate)}</div>
            </Card>
          </div>
        )}
      </Modal>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New Custom Furniture Order"
        footer={
          <>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate}>Create Order</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <Label>Customer</Label>
            <Select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </div>
          <div>
            <Label>Room Type</Label>
            <Input value={roomType} onChange={(e) => setRoomType(e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <Label>Furniture Item *</Label>
            <Input value={furnitureType} onChange={(e) => setFurnitureType(e.target.value)} placeholder="e.g., 4-Door Hinged Wardrobe with Loft" />
          </div>
          <div><Label>Material</Label><Input value={material} onChange={(e) => setMaterial(e.target.value)} /></div>
          <div><Label>Finish</Label><Input value={finish} onChange={(e) => setFinish(e.target.value)} /></div>
          <div><Label>Width (mm)</Label><Input type="number" value={widthMm} onChange={(e) => setWidthMm(e.target.value)} /></div>
          <div><Label>Height (mm)</Label><Input type="number" value={heightMm} onChange={(e) => setHeightMm(e.target.value)} /></div>
          <div><Label>Depth (mm)</Label><Input type="number" value={depthMm} onChange={(e) => setDepthMm(e.target.value)} /></div>
          <div><Label>Quoted Price (₹)</Label><Input type="number" value={quoteRs} onChange={(e) => setQuoteRs(e.target.value)} /></div>
        </div>
      </Modal>
    </div>
  );
}
