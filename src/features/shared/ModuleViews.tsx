import { useLiveQuery } from 'dexie-react-hooks';
import { type ColumnDef } from '@tanstack/react-table';
import { toast } from 'sonner';
import { db } from '@/database/db';
import { ROLES } from '@/config/roles';
import { useAppStore } from '@/stores/appStore';
import { Card, KpiCard, PageHeader, StatusBadge, Button } from '@/components/ui/primitives';
import { DataTable } from '@/components/tables/DataTable';
import { formatDate, formatDimensions, formatINR } from '@/utils/format';

function statusCol<T extends { status: string }>(): ColumnDef<T> {
  return { header: 'Status', accessorKey: 'status', cell: ({ row }) => <StatusBadge status={row.original.status} /> };
}

export function CategoriesPage() {
  const rows = useLiveQuery(() => db.categories.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Code', accessorKey: 'code' },
    { header: 'Category Name', accessorKey: 'name', cell: ({ row }) => <span className={row.original.parentId ? 'pl-4' : 'font-semibold'}>{row.original.parentId ? '↳ ' : ''}{row.original.name}</span> },
    { header: 'Warranty', accessorKey: 'defaultWarrantyMonths', cell: ({ row }) => `${row.original.defaultWarrantyMonths} mo` },
    { header: 'Reorder', accessorKey: 'defaultReorderLevel' },
    { header: 'Unit', accessorKey: 'defaultUnit' },
    { header: 'Status', id: 'active', cell: ({ row }) => <StatusBadge status={row.original.active ? 'Active' : 'Archived'} /> },
  ];
  return (<div><PageHeader title="Product Categories" description="Hierarchical furniture retail & custom manufacturing categories." /><DataTable data={rows} columns={cols} exportFilename="LEO-Categories" exportHeaders={['Code', 'Name', 'Warranty', 'Reorder']} exportRow={(r) => [r.code, r.name, r.defaultWarrantyMonths, r.defaultReorderLevel]} /></div>);
}

export function VariantsPage() {
  const rows = useLiveQuery(() => db.variants.toArray(), []) ?? [];
  const products = useLiveQuery(() => db.products.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Variant SKU', accessorKey: 'sku', cell: ({ row }) => <span className="font-medium tabular-nums">{row.original.sku}</span> },
    { header: 'Product', id: 'prod', cell: ({ row }) => products.find((p) => p.id === row.original.productId)?.name ?? '—' },
    { header: 'Variant', accessorKey: 'name' },
    { header: 'Physical', accessorKey: 'stockQty', cell: ({ row }) => <span className="tabular-nums">{row.original.stockQty}</span> },
    { header: 'Reserved', accessorKey: 'reservedQty', cell: ({ row }) => <span className="tabular-nums text-[#A76A18]">{row.original.reservedQty}</span> },
    { header: 'Available', id: 'avail', cell: ({ row }) => <span className="tabular-nums font-semibold text-[#24734D]">{Math.max(0, row.original.stockQty - row.original.reservedQty)}</span> },
    { header: 'Price', accessorKey: 'sellingPricePaise', cell: ({ row }) => <span className="tabular-nums">{formatINR(row.original.sellingPricePaise)}</span> },
    { header: 'Status', id: 'st', cell: ({ row }) => <StatusBadge status={row.original.stockQty - row.original.reservedQty > 0 ? 'Active' : 'Out of Stock'} /> },
  ];
  return (<div><PageHeader title="Product Variants" description="Variant-level SKU inventory across finishes, sizes, and storage configurations." /><DataTable data={rows} columns={cols} /></div>);
}

export function RawMaterialsPage() {
  const rows = useLiveQuery(() => db.rawMaterials.toArray(), []) ?? [];
  const lowCount = rows.filter((m) => m.physicalQty - m.allocatedQty <= m.reorderLevel).length;
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Code', accessorKey: 'code' },
    { header: 'Material', accessorKey: 'name', cell: ({ row }) => <span className="font-medium">{row.original.name}</span> },
    { header: 'Category', accessorKey: 'category' },
    { header: 'Physical', id: 'phy', cell: ({ row }) => <span className="tabular-nums">{row.original.physicalQty} {row.original.unit}</span> },
    { header: 'Allocated', id: 'alc', cell: ({ row }) => <span className="tabular-nums text-[#A76A18]">{row.original.allocatedQty} {row.original.unit}</span> },
    { header: 'Available', id: 'avl', cell: ({ row }) => <span className="tabular-nums font-semibold">{Math.max(0, row.original.physicalQty - row.original.allocatedQty)} {row.original.unit}</span> },
    { header: 'Avg Cost', accessorKey: 'avgCostPaise', cell: ({ row }) => <span className="tabular-nums">{formatINR(row.original.avgCostPaise)}</span> },
    { header: 'Value', id: 'val', cell: ({ row }) => <span className="tabular-nums font-medium">{formatINR(Math.round(row.original.physicalQty * row.original.avgCostPaise))}</span> },
    { header: 'Status', id: 'st', cell: ({ row }) => <StatusBadge status={row.original.physicalQty - row.original.allocatedQty <= row.original.reorderLevel ? 'Low Stock' : 'Active'} /> },
  ];
  return (
    <div className="space-y-4">
      <PageHeader title="Raw Material Inventory" description="Physical, allocated, and available workshop raw materials with reorder alerts." />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <KpiCard label="Materials Tracked" value={rows.length} />
        <KpiCard label="Low-Stock Alerts" value={lowCount} accentColor="danger" />
        <KpiCard label="Total Store Value" value={formatINR(rows.reduce((s, m) => s + Math.round(m.physicalQty * m.avgCostPaise), 0))} accentColor="olive" />
      </div>
      <DataTable data={rows} columns={cols} />
    </div>
  );
}

export function WarehouseStockPage() {
  const variants = useLiveQuery(() => db.variants.toArray(), []) ?? [];
  const warehouses = useLiveQuery(() => db.warehouses.toArray(), []) ?? [];
  const products = useLiveQuery(() => db.products.toArray(), []) ?? [];
  const cols: ColumnDef<typeof variants[number]>[] = [
    { header: 'Warehouse', id: 'wh', cell: ({ row }) => warehouses.find((w) => w.id === row.original.warehouseId)?.name ?? row.original.warehouseId },
    { header: 'SKU', accessorKey: 'sku' },
    { header: 'Product', id: 'p', cell: ({ row }) => products.find((p) => p.id === row.original.productId)?.name ?? '—' },
    { header: 'Physical', accessorKey: 'stockQty' },
    { header: 'Reserved', accessorKey: 'reservedQty' },
    { header: 'In Transit', accessorKey: 'inTransitQty' },
    { header: 'Damaged', accessorKey: 'damagedQty' },
    { header: 'Value', id: 'val', cell: ({ row }) => <span className="tabular-nums font-medium">{formatINR(row.original.stockQty * row.original.purchaseCostPaise)}</span> },
  ];
  return (<div><PageHeader title="Warehouse Stock" description="Multi-warehouse finished furniture balances separated by location." /><DataTable data={variants} columns={cols} /></div>);
}

export function StockMovementsPage() {
  const rows = useLiveQuery(() => db.stockMovements.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Movement No', accessorKey: 'movementNo' },
    { header: 'Date', accessorKey: 'date', cell: ({ row }) => formatDate(row.original.date) },
    { header: 'Type', accessorKey: 'movementType', cell: ({ row }) => <StatusBadge status={row.original.movementType} /> },
    { header: 'Item', accessorKey: 'itemName' },
    { header: 'Qty', id: 'q', cell: ({ row }) => <span className="tabular-nums font-medium">{row.original.qty} {row.original.unit}</span> },
    { header: 'From', accessorKey: 'fromLocation' },
    { header: 'To', accessorKey: 'toLocation' },
    { header: 'Ref', accessorKey: 'referenceDoc' },
    { header: 'By', accessorKey: 'performedBy' },
  ];
  return (<div><PageHeader title="Stock Movements Ledger" description="Complete traceable ledger of every physical and reservation stock event." /><DataTable data={[...rows].reverse()} columns={cols} /></div>);
}

export function StockTransfersPage() {
  const rows = useLiveQuery(() => db.stockTransfers.toArray(), []) ?? [];
  const warehouses = useLiveQuery(() => db.warehouses.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Transfer No', accessorKey: 'transferNo' },
    { header: 'From', id: 'from', cell: ({ row }) => warehouses.find((w) => w.id === row.original.sourceWarehouseId)?.name ?? '—' },
    { header: 'To', id: 'to', cell: ({ row }) => warehouses.find((w) => w.id === row.original.destinationWarehouseId)?.name ?? '—' },
    { header: 'Item', accessorKey: 'itemName' },
    { header: 'Qty', id: 'qty', cell: ({ row }) => `${row.original.qty} ${row.original.unit}` },
    { header: 'Expected', accessorKey: 'expectedReceiptDate', cell: ({ row }) => formatDate(row.original.expectedReceiptDate) },
    statusCol(),
  ];
  return (<div><PageHeader title="Stock Transfers" description="Inter-branch and inter-warehouse transfers with in-transit tracking." /><DataTable data={rows} columns={cols} /></div>);
}

export function StockAuditsPage() {
  const rows = useLiveQuery(() => db.stockAudits.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Audit No', accessorKey: 'auditNo' },
    { header: 'Category', accessorKey: 'category' },
    { header: 'Date', accessorKey: 'auditDate', cell: ({ row }) => formatDate(row.original.auditDate) },
    { header: 'Checked', accessorKey: 'totalItemsChecked' },
    { header: 'Discrepancies', accessorKey: 'discrepancyCount' },
    { header: 'Net Variance', accessorKey: 'netVarianceValuePaise', cell: ({ row }) => <span className="tabular-nums">{formatINR(row.original.netVarianceValuePaise)}</span> },
    statusCol(),
  ];
  return (<div><PageHeader title="Stock Audits & Verification" description="Physical inventory verification counts and discrepancy reconciliation." /><DataTable data={rows} columns={cols} /></div>);
}

export function DamagedStockPage() {
  const rows = useLiveQuery(() => db.damageRecords.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Record No', accessorKey: 'recordNo' },
    { header: 'Item', accessorKey: 'itemName' },
    { header: 'Qty', accessorKey: 'qty' },
    { header: 'Category', accessorKey: 'damageCategory' },
    { header: 'Disposition', accessorKey: 'disposition' },
    { header: 'Value', accessorKey: 'acquisitionValuePaise', cell: ({ row }) => <span className="tabular-nums">{formatINR(row.original.acquisitionValuePaise)}</span> },
    statusCol(),
  ];
  return (<div><PageHeader title="Damaged & Clearance Stock" description="Quarantined, repairable, and clearance-classified inventory." /><DataTable data={rows} columns={cols} /></div>);
}

export function EnquiriesPage({ customOnly = false }: { customOnly?: boolean }) {
  const all = useLiveQuery(() => db.enquiries.toArray(), []) ?? [];
  const rows = customOnly ? all.filter((e) => e.isCustom) : all;
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Enquiry No', accessorKey: 'enquiryNo' },
    { header: 'Customer', accessorKey: 'customerName' },
    { header: 'Category', accessorKey: 'category' },
    { header: 'Room', accessorKey: 'roomType' },
    { header: 'Budget', accessorKey: 'budgetRange' },
    { header: 'Source', accessorKey: 'source' },
    { header: 'Follow-Up', accessorKey: 'followUpDate', cell: ({ row }) => formatDate(row.original.followUpDate, 'dd MMM') },
    statusCol(),
  ];
  return (<div><PageHeader title={customOnly ? 'Custom Order Enquiries' : 'Customer Enquiries'} description="Showroom & bespoke furniture enquiry pipeline." /><DataTable data={rows} columns={cols} /></div>);
}

export function QuotationsPage() {
  const rows = useLiveQuery(() => db.quotations.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Quotation No', accessorKey: 'quotationNo', cell: ({ row }) => <span className="font-semibold tabular-nums">{row.original.quotationNo} (R{row.original.revision})</span> },
    { header: 'Customer', accessorKey: 'customerName' },
    { header: 'Date', accessorKey: 'date', cell: ({ row }) => formatDate(row.original.date) },
    { header: 'Expiry', accessorKey: 'expiryDate', cell: ({ row }) => formatDate(row.original.expiryDate) },
    { header: 'Total', accessorKey: 'totalPaise', cell: ({ row }) => <span className="tabular-nums font-semibold">{formatINR(row.original.totalPaise)}</span> },
    statusCol(),
  ];
  return (<div><PageHeader title="Quotations & Estimates" description="Customer furniture estimates and revision history (not recognised as sales revenue)." /><DataTable data={rows} columns={cols} /></div>);
}

export function SalesOrdersPage() {
  const rows = useLiveQuery(() => db.salesOrders.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Order No', accessorKey: 'orderNo', cell: ({ row }) => <span className="font-semibold tabular-nums">{row.original.orderNo}</span> },
    { header: 'Customer', accessorKey: 'customerName' },
    { header: 'Order Date', accessorKey: 'orderDate', cell: ({ row }) => formatDate(row.original.orderDate) },
    { header: 'Expected', accessorKey: 'expectedDeliveryDate', cell: ({ row }) => formatDate(row.original.expectedDeliveryDate) },
    { header: 'Total', accessorKey: 'totalPaise', cell: ({ row }) => <span className="tabular-nums font-medium">{formatINR(row.original.totalPaise)}</span> },
    { header: 'Payment', accessorKey: 'paymentStatus', cell: ({ row }) => <StatusBadge status={row.original.paymentStatus} /> },
    statusCol(),
  ];
  return (<div><PageHeader title="Sales Orders" description="Track showroom orders from confirmation through allocation, dispatch, and delivery." /><DataTable data={rows} columns={cols} /></div>);
}

export function SalesReturnsPage() {
  const rows = useLiveQuery(() => db.salesReturns.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Return No', accessorKey: 'returnNo' },
    { header: 'Invoice', accessorKey: 'invoiceNo' },
    { header: 'Customer', accessorKey: 'customerName' },
    { header: 'Item', accessorKey: 'itemName' },
    { header: 'Reason', accessorKey: 'reason' },
    { header: 'Condition', accessorKey: 'condition' },
    { header: 'Refund', accessorKey: 'refundAmountPaise', cell: ({ row }) => <span className="tabular-nums">{formatINR(row.original.refundAmountPaise)}</span> },
    statusCol(),
  ];
  return (<div><PageHeader title="Sales Returns" description="Controlled furniture returns, condition grading, and refund/credit dispositions." /><DataTable data={rows} columns={cols} /></div>);
}

export function PaymentsPage({ typeFilter }: { typeFilter?: 'customer_payment' | 'supplier_payment' }) {
  const all = useLiveQuery(() => db.payments.toArray(), []) ?? [];
  const rows = typeFilter ? all.filter((p) => p.type === typeFilter) : all;
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Receipt No', accessorKey: 'receiptNo' },
    { header: 'Date', accessorKey: 'date', cell: ({ row }) => formatDate(row.original.date) },
    { header: 'Party', accessorKey: 'partyName' },
    { header: 'Invoice', accessorKey: 'invoiceNo' },
    { header: 'Mode', accessorKey: 'mode' },
    { header: 'Amount', accessorKey: 'amountPaise', cell: ({ row }) => <span className="tabular-nums font-semibold text-[#24734D]">{formatINR(row.original.amountPaise)}</span> },
    { header: 'Reference', accessorKey: 'reference' },
  ];
  return (<div><PageHeader title={typeFilter === 'supplier_payment' ? 'Supplier Payments' : 'Payment Receipts'} description="Recorded demonstration payments (no real financial gateway)." /><DataTable data={rows} columns={cols} /></div>);
}

export function CustomersPage() {
  const rows = useLiveQuery(() => db.customers.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Code', accessorKey: 'code' },
    { header: 'Customer Name', accessorKey: 'name', cell: ({ row }) => <span className="font-medium">{row.original.name}</span> },
    { header: 'Type', accessorKey: 'type' },
    { header: 'City', accessorKey: 'city' },
    { header: 'Preferred', accessorKey: 'preferredCategory' },
    { header: 'Credit Limit', accessorKey: 'creditLimitPaise', cell: ({ row }) => <span className="tabular-nums">{formatINR(row.original.creditLimitPaise)}</span> },
    { header: 'Terms', accessorKey: 'paymentTermsDays', cell: ({ row }) => `${row.original.paymentTermsDays} days` },
  ];
  return (<div><PageHeader title="Customers" description="Fictional residential, commercial, designer, and corporate customer accounts." /><DataTable data={rows} columns={cols} /></div>);
}

export function ReservationsPage() {
  const rows = useLiveQuery(() => db.reservations.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Ref', accessorKey: 'reservationNo' },
    { header: 'Customer', accessorKey: 'customerName' },
    { header: 'Item', accessorKey: 'itemName' },
    { header: 'Qty', accessorKey: 'qty' },
    { header: 'Expires', accessorKey: 'expiryDate', cell: ({ row }) => formatDate(row.original.expiryDate) },
    { header: 'Advance', accessorKey: 'advancePaise', cell: ({ row }) => <span className="tabular-nums">{formatINR(row.original.advancePaise)}</span> },
    statusCol(),
  ];
  return (<div><PageHeader title="Furniture Reservations" description="Held units reduce available-to-sell quantity without reducing physical stock." /><DataTable data={rows} columns={cols} /></div>);
}

export function AdvancesPage() {
  const rows = useLiveQuery(() => db.advances.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Receipt No', accessorKey: 'receiptNo' },
    { header: 'Customer', accessorKey: 'customerName' },
    { header: 'Related Ref', accessorKey: 'relatedRef' },
    { header: 'Original', accessorKey: 'amountPaise', cell: ({ row }) => <span className="tabular-nums font-medium">{formatINR(row.original.amountPaise)}</span> },
    { header: 'Allocated', accessorKey: 'allocatedPaise', cell: ({ row }) => <span className="tabular-nums">{formatINR(row.original.allocatedPaise)}</span> },
    { header: 'Remaining', id: 'rem', cell: ({ row }) => <span className="tabular-nums font-semibold text-[#465642] dark:text-[#A7BE96]">{formatINR(row.original.amountPaise - row.original.allocatedPaise - row.original.refundedPaise)}</span> },
    { header: 'Mode', accessorKey: 'mode' },
  ];
  return (<div><PageHeader title="Customer Advance Payments" description="Customer deposits held separately from completed sales revenue." /><DataTable data={rows} columns={cols} /></div>);
}

export function WarrantiesPage() {
  const rows = useLiveQuery(() => db.warranties.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Warranty No', accessorKey: 'warrantyNo' },
    { header: 'Customer', accessorKey: 'customerName' },
    { header: 'Invoice', accessorKey: 'invoiceNo' },
    { header: 'Product', accessorKey: 'productName' },
    { header: 'Duration', accessorKey: 'durationMonths', cell: ({ row }) => `${row.original.durationMonths} mo` },
    { header: 'Expiry', accessorKey: 'expiryDate', cell: ({ row }) => formatDate(row.original.expiryDate) },
    statusCol(),
  ];
  return (<div><PageHeader title="Warranty Management" description="Track furniture warranty coverage, expiry dates, and active claims." /><DataTable data={rows} columns={cols} /></div>);
}

export function ServicesPage() {
  const rows = useLiveQuery(() => db.serviceRequests.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Service No', accessorKey: 'serviceNo' },
    { header: 'Customer', accessorKey: 'customerName' },
    { header: 'Product', accessorKey: 'productName' },
    { header: 'Service Type', accessorKey: 'serviceType' },
    { header: 'Technician', accessorKey: 'assignedTechnician' },
    { header: 'Appointment', accessorKey: 'appointmentDate', cell: ({ row }) => formatDate(row.original.appointmentDate) },
    statusCol(),
  ];
  return (<div><PageHeader title="Repair & After-Sales Services" description="Upholstery repairs, hinge adjustments, polishing, and customer-owned service jobs." /><DataTable data={rows} columns={cols} /></div>);
}

export function MeasurementsPage() {
  const rows = useLiveQuery(() => db.measurements.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Ref', accessorKey: 'measurementNo', cell: ({ row }) => `${row.original.measurementNo} (R${row.original.revision})` },
    { header: 'Customer', accessorKey: 'customerName' },
    { header: 'Project / Room', id: 'room', cell: ({ row }) => `${row.original.projectName} · ${row.original.roomName}` },
    { header: 'Dimensions (mm)', id: 'dim', cell: ({ row }) => <span className="tabular-nums">{formatDimensions(row.original.widthMm, row.original.heightMm, row.original.depthMm)}</span> },
    { header: 'Measured By', accessorKey: 'measuredBy' },
    { header: 'Date', accessorKey: 'date', cell: ({ row }) => formatDate(row.original.date) },
  ];
  return (<div><PageHeader title="Measurement Records" description="Canonical site measurements (mm) with revision history and access clearances." /><DataTable data={rows} columns={cols} /></div>);
}

export function DesignApprovalsPage() {
  const rows = useLiveQuery(() => db.designApprovals.toArray(), []) ?? [];
  const approve = async (id: string, no: string) => {
    await db.designApprovals.update(id, { status: 'Approved', approvedBy: 'Karthik Sundaram', approvalDate: new Date().toISOString() });
    toast.success(`Recorded local approval for ${no}`);
  };
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Design No', accessorKey: 'designNo' },
    { header: 'Order', accessorKey: 'customOrderNo' },
    { header: 'Customer', accessorKey: 'customerName' },
    { header: 'Title', accessorKey: 'title' },
    { header: 'Material', accessorKey: 'materialSelection' },
    statusCol(),
    {
      header: 'Action',
      id: 'act',
      cell: ({ row }) => row.original.status !== 'Approved' ? (
        <Button size="xs" onClick={() => approve(row.original.id, row.original.designNo)}>Approve</Button>
      ) : <span className="text-[11.5px] text-[var(--text-muted)]">{row.original.approvedBy}</span>,
    },
  ];
  return (<div><PageHeader title="Design Approvals" description="Local design revision review workflow for custom furniture builds." /><DataTable data={rows} columns={cols} /></div>);
}

export function ProductionPage() {
  const rows = useLiveQuery(() => db.productionOrders.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Prod No', accessorKey: 'productionNo' },
    { header: 'Custom Order', accessorKey: 'customOrderNo' },
    { header: 'Item', accessorKey: 'itemName' },
    { header: 'Workshop', accessorKey: 'workshop' },
    { header: 'Stage', accessorKey: 'stage', cell: ({ row }) => <StatusBadge status={row.original.stage} /> },
    { header: 'Progress', accessorKey: 'progressPercent', cell: ({ row }) => `${row.original.progressPercent}%` },
    { header: 'Due', accessorKey: 'plannedEnd', cell: ({ row }) => formatDate(row.original.plannedEnd) },
    statusCol(),
  ];
  return (<div><PageHeader title="Production Planning" description="Workshop scheduling, stage monitoring, and priority control." /><DataTable data={rows} columns={cols} /></div>);
}

export function WorkshopJobsPage() {
  const rows = useLiveQuery(() => db.workshopJobs.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Job No', accessorKey: 'jobNo' },
    { header: 'Production', accessorKey: 'productionNo' },
    { header: 'Component', accessorKey: 'componentName' },
    { header: 'Stage', accessorKey: 'stage' },
    { header: 'Assigned To', accessorKey: 'assignedStaffName' },
    { header: 'Est. Hrs', accessorKey: 'estimatedHours' },
    { header: 'Actual Hrs', accessorKey: 'actualHours' },
    statusCol(),
  ];
  return (<div><PageHeader title="Workshop Jobs" description="Carpenter, CNC, upholstery, and finishing task assignments." /><DataTable data={rows} columns={cols} /></div>);
}

export function QualityInspectionsPage() {
  const rows = useLiveQuery(() => db.qualityInspections.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Inspection No', accessorKey: 'inspectionNo' },
    { header: 'Order', accessorKey: 'customOrderNo' },
    { header: 'Product', accessorKey: 'productName' },
    { header: 'Inspector', accessorKey: 'inspectorName' },
    { header: 'Passed', accessorKey: 'passedChecks' },
    { header: 'Failed', accessorKey: 'failedChecks' },
    { header: 'Date', accessorKey: 'date', cell: ({ row }) => formatDate(row.original.date) },
    statusCol(),
  ];
  return (<div><PageHeader title="Quality Inspections" description="Local furniture QC checklists covering dimensions, workmanship, finish, and packaging." /><DataTable data={rows} columns={cols} /></div>);
}

export function SuppliersPage() {
  const rows = useLiveQuery(() => db.suppliers.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Code', accessorKey: 'code' },
    { header: 'Supplier Name', accessorKey: 'name', cell: ({ row }) => <span className="font-medium">{row.original.name}</span> },
    { header: 'Category', accessorKey: 'category' },
    { header: 'City', accessorKey: 'city' },
    { header: 'Contact', accessorKey: 'contactPerson' },
    { header: 'Lead Time', accessorKey: 'leadTimeDays', cell: ({ row }) => `${row.original.leadTimeDays} days` },
    { header: 'Credit Limit', accessorKey: 'creditLimitPaise', cell: ({ row }) => <span className="tabular-nums">{formatINR(row.original.creditLimitPaise)}</span> },
  ];
  return (<div><PageHeader title="Suppliers" description="Timber, plywood, hardware, fabric, foam, and furniture wholesale partners." /><DataTable data={rows} columns={cols} /></div>);
}

export function PurchaseRequisitionsPage() {
  const rows = useLiveQuery(() => db.purchaseRequisitions.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Req No', accessorKey: 'reqNo' },
    { header: 'Source', accessorKey: 'sourceRef' },
    { header: 'Material', accessorKey: 'materialName' },
    { header: 'Purchase Qty', id: 'pq', cell: ({ row }) => `${row.original.purchaseQty} ${row.original.unit}` },
    { header: 'Supplier', accessorKey: 'suggestedSupplierName' },
    { header: 'Priority', accessorKey: 'priority', cell: ({ row }) => <StatusBadge status={row.original.priority} /> },
    statusCol(),
  ];
  return (<div><PageHeader title="Purchase Requisitions" description="Material shortage requests queued for procurement approval." /><DataTable data={rows} columns={cols} /></div>);
}

export function PurchaseOrdersPage() {
  const rows = useLiveQuery(() => db.purchaseOrders.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'PO No', accessorKey: 'poNo' },
    { header: 'Supplier', accessorKey: 'supplierName' },
    { header: 'Item', accessorKey: 'itemName' },
    { header: 'Ordered', id: 'ord', cell: ({ row }) => `${row.original.orderedQty} ${row.original.unit}` },
    { header: 'Received', id: 'rec', cell: ({ row }) => `${row.original.receivedQty} ${row.original.unit}` },
    { header: 'Total', accessorKey: 'totalPaise', cell: ({ row }) => <span className="tabular-nums font-semibold">{formatINR(row.original.totalPaise)}</span> },
    statusCol(),
  ];
  return (<div><PageHeader title="Purchase Orders" description="Stock increases only upon verified Goods Receipt, never on PO creation." /><DataTable data={rows} columns={cols} /></div>);
}

export function GoodsReceiptsPage() {
  const rows = useLiveQuery(() => db.goodsReceipts.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'GRN No', accessorKey: 'grnNo' },
    { header: 'PO No', accessorKey: 'poNo' },
    { header: 'Supplier', accessorKey: 'supplierName' },
    { header: 'Item', accessorKey: 'itemName' },
    { header: 'Accepted', accessorKey: 'acceptedQty' },
    { header: 'Damaged', accessorKey: 'damagedQty' },
    { header: 'Condition', accessorKey: 'packagingCondition' },
    statusCol(),
  ];
  return (<div><PageHeader title="Goods Receipt (GRN)" description="Dock inspection & partial receipt registration." /><DataTable data={rows} columns={cols} /></div>);
}

export function PurchaseInvoicesPage() {
  const rows = useLiveQuery(() => db.purchaseInvoices.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Invoice No', accessorKey: 'invoiceNo' },
    { header: 'Supplier Ref', accessorKey: 'supplierInvoiceRef' },
    { header: 'Supplier', accessorKey: 'supplierName' },
    { header: 'Total', accessorKey: 'totalPaise', cell: ({ row }) => <span className="tabular-nums font-semibold">{formatINR(row.original.totalPaise)}</span> },
    { header: 'Paid', accessorKey: 'paidPaise', cell: ({ row }) => <span className="tabular-nums text-[#24734D]">{formatINR(row.original.paidPaise)}</span> },
    { header: 'Due Date', accessorKey: 'dueDate', cell: ({ row }) => formatDate(row.original.dueDate) },
    statusCol(),
  ];
  return (<div><PageHeader title="Purchase Invoices" description="Vendor invoices linked to verified Goods Receipts." /><DataTable data={rows} columns={cols} /></div>);
}

export function PurchaseReturnsPage() {
  const rows = useLiveQuery(() => db.purchaseReturns.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Return No', accessorKey: 'returnNo' },
    { header: 'Supplier', accessorKey: 'supplierName' },
    { header: 'Item', accessorKey: 'itemName' },
    { header: 'Qty', accessorKey: 'qty' },
    { header: 'Amount', accessorKey: 'amountPaise', cell: ({ row }) => <span className="tabular-nums">{formatINR(row.original.amountPaise)}</span> },
    { header: 'Reason', accessorKey: 'reason' },
    statusCol(),
  ];
  return (<div><PageHeader title="Purchase Returns" description="Controlled vendor returns for damaged or non-conforming stock." /><DataTable data={rows} columns={cols} /></div>);
}

export function DeliveriesPage({ title = 'Delivery Tracking' }: { title?: string }) {
  const rows = useLiveQuery(() => db.deliveries.toArray(), []) ?? [];
  const advance = async (id: string, no: string, status: typeof rows[number]['status']) => {
    await db.deliveries.update(id, { status, updatedAt: new Date().toISOString() });
    toast.success(`${no} updated to ${status}`);
  };
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Delivery No', accessorKey: 'deliveryNo' },
    { header: 'Order', accessorKey: 'orderNo' },
    { header: 'Customer', accessorKey: 'customerName' },
    { header: 'Date', accessorKey: 'scheduledDate', cell: ({ row }) => formatDate(row.original.scheduledDate, 'dd MMM') },
    { header: 'Window', accessorKey: 'timeWindow' },
    { header: 'Vehicle', accessorKey: 'vehicleNo' },
    { header: 'Driver', accessorKey: 'driverName' },
    statusCol(),
    {
      header: 'Update',
      id: 'upd',
      cell: ({ row }) => row.original.status !== 'Delivered' ? (
        <Button size="xs" variant="outline" onClick={() => advance(row.original.id, row.original.deliveryNo, row.original.status === 'Out for Delivery' ? 'Delivered' : 'Out for Delivery')}>
          {row.original.status === 'Out for Delivery' ? 'Mark Delivered' : 'Dispatch'}
        </Button>
      ) : null,
    },
  ];
  return (<div><PageHeader title={title} description="Manually recorded demonstration delivery dispatch and status tracking." /><DataTable data={rows} columns={cols} /></div>);
}

export function VehiclesPage() {
  const rows = useLiveQuery(() => db.vehicles.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Vehicle No', accessorKey: 'vehicleNo' },
    { header: 'Type', accessorKey: 'type' },
    { header: 'Capacity (Demo)', accessorKey: 'capacityLabel' },
    { header: 'Driver', accessorKey: 'driverName' },
    statusCol(),
    { header: 'Notes', accessorKey: 'notes' },
  ];
  return (<div><PageHeader title="Vehicle Management" description="Fictional delivery fleet directory and availability." /><DataTable data={rows} columns={cols} /></div>);
}

export function InstallationsPage() {
  const rows = useLiveQuery(() => db.installations.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Job No', accessorKey: 'jobNo' },
    { header: 'Order', accessorKey: 'orderNo' },
    { header: 'Customer', accessorKey: 'customerName' },
    { header: 'Technician', accessorKey: 'technicianName' },
    { header: 'Date', accessorKey: 'scheduledDate', cell: ({ row }) => formatDate(row.original.scheduledDate) },
    { header: 'Est. Hrs', accessorKey: 'estimatedHours' },
    { header: 'Charge', accessorKey: 'chargePaise', cell: ({ row }) => <span className="tabular-nums">{formatINR(row.original.chargePaise)}</span> },
    statusCol(),
  ];
  return (<div><PageHeader title="Installation Jobs" description="Wardrobe, kitchen, bed, and modular furniture on-site assembly scheduling." /><DataTable data={rows} columns={cols} /></div>);
}

export function ReceivablesPage() {
  const invoices = useLiveQuery(() => db.invoices.toArray(), []) ?? [];
  const open = invoices.filter((i) => i.totalPaise - i.amountPaidPaise - i.advanceAllocatedPaise - i.returnAdjustedPaise > 0);
  const cols: ColumnDef<typeof open[number]>[] = [
    { header: 'Invoice No', accessorKey: 'invoiceNo' },
    { header: 'Customer', accessorKey: 'customerName' },
    { header: 'Due Date', accessorKey: 'dueDate', cell: ({ row }) => formatDate(row.original.dueDate) },
    { header: 'Invoice Total', accessorKey: 'totalPaise', cell: ({ row }) => <span className="tabular-nums">{formatINR(row.original.totalPaise)}</span> },
    { header: 'Paid', accessorKey: 'amountPaidPaise', cell: ({ row }) => <span className="tabular-nums text-[#24734D]">{formatINR(row.original.amountPaidPaise)}</span> },
    { header: 'Outstanding', id: 'out', cell: ({ row }) => <span className="tabular-nums font-semibold text-[#BC4545]">{formatINR(row.original.totalPaise - row.original.amountPaidPaise - row.original.advanceAllocatedPaise - row.original.returnAdjustedPaise)}</span> },
    statusCol(),
  ];
  return (<div><PageHeader title="Customer Receivables" description="Outstanding balances derived directly from valid finalised invoices and allocations." /><DataTable data={open} columns={cols} /></div>);
}

export function PayablesPage() {
  const invoices = useLiveQuery(() => db.purchaseInvoices.toArray(), []) ?? [];
  const open = invoices.filter((i) => i.totalPaise - i.paidPaise - i.returnCreditPaise > 0);
  const cols: ColumnDef<typeof open[number]>[] = [
    { header: 'Invoice No', accessorKey: 'invoiceNo' },
    { header: 'Supplier', accessorKey: 'supplierName' },
    { header: 'Due Date', accessorKey: 'dueDate', cell: ({ row }) => formatDate(row.original.dueDate) },
    { header: 'Total', accessorKey: 'totalPaise', cell: ({ row }) => <span className="tabular-nums">{formatINR(row.original.totalPaise)}</span> },
    { header: 'Paid', accessorKey: 'paidPaise', cell: ({ row }) => <span className="tabular-nums text-[#24734D]">{formatINR(row.original.paidPaise)}</span> },
    { header: 'Outstanding', id: 'out', cell: ({ row }) => <span className="tabular-nums font-semibold text-[#BC4545]">{formatINR(row.original.totalPaise - row.original.paidPaise - row.original.returnCreditPaise)}</span> },
    statusCol(),
  ];
  return (<div><PageHeader title="Supplier Payables" description="Outstanding vendor obligations derived from purchase invoices and credits." /><DataTable data={open} columns={cols} /></div>);
}

export function CashCounterPage() {
  const rows = useLiveQuery(() => db.cashCounters.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Counter No', accessorKey: 'counterNo' },
    { header: 'Cashier', accessorKey: 'cashierName' },
    { header: 'Opening', accessorKey: 'openingBalancePaise', cell: ({ row }) => <span className="tabular-nums">{formatINR(row.original.openingBalancePaise)}</span> },
    { header: 'Cash Sales', accessorKey: 'cashSalesPaise', cell: ({ row }) => <span className="tabular-nums">{formatINR(row.original.cashSalesPaise)}</span> },
    { header: 'Cash Advances', accessorKey: 'cashAdvancesPaise', cell: ({ row }) => <span className="tabular-nums">{formatINR(row.original.cashAdvancesPaise)}</span> },
    { header: 'Cash Expenses', accessorKey: 'cashExpensesPaise', cell: ({ row }) => <span className="tabular-nums text-[#BC4545]">{formatINR(row.original.cashExpensesPaise)}</span> },
    { header: 'Expected Closing', accessorKey: 'expectedClosingPaise', cell: ({ row }) => <span className="tabular-nums font-semibold">{formatINR(row.original.expectedClosingPaise)}</span> },
    statusCol(),
  ];
  return (<div><PageHeader title="Cash Counter Management" description="Showroom cash drawer sessions separated from digital payment modes." /><DataTable data={rows} columns={cols} /></div>);
}

export function ExpensesPage() {
  const rows = useLiveQuery(() => db.expenses.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Expense No', accessorKey: 'expenseNo' },
    { header: 'Date', accessorKey: 'date', cell: ({ row }) => formatDate(row.original.date) },
    { header: 'Category', accessorKey: 'category' },
    { header: 'Description', accessorKey: 'description' },
    { header: 'Mode', accessorKey: 'mode' },
    { header: 'Amount', accessorKey: 'amountPaise', cell: ({ row }) => <span className="tabular-nums font-semibold">{formatINR(row.original.amountPaise)}</span> },
    statusCol(),
  ];
  return (<div><PageHeader title="Expenses" description="Operating expenses separated from inventory acquisition cost." /><DataTable data={rows} columns={cols} /></div>);
}

export function DaybookPage() {
  const invoices = useLiveQuery(() => db.invoices.toArray(), []) ?? [];
  const payments = useLiveQuery(() => db.payments.toArray(), []) ?? [];
  const expenses = useLiveQuery(() => db.expenses.toArray(), []) ?? [];
  const rows = [
    ...invoices.map((i) => ({ id: i.id, date: i.date, ref: i.invoiceNo, type: 'Sales Invoice', party: i.customerName, mode: 'Accrual', amountPaise: i.totalPaise })),
    ...payments.map((p) => ({ id: p.id, date: p.date, ref: p.receiptNo, type: p.type === 'customer_payment' ? 'Customer Receipt' : 'Supplier Payment', party: p.partyName, mode: p.mode, amountPaise: p.amountPaise })),
    ...expenses.map((e) => ({ id: e.id, date: e.date, ref: e.expenseNo, type: 'Expense', party: e.payee, mode: e.mode, amountPaise: -e.amountPaise })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Date', accessorKey: 'date', cell: ({ row }) => formatDate(row.original.date) },
    { header: 'Reference', accessorKey: 'ref' },
    { header: 'Type', accessorKey: 'type', cell: ({ row }) => <StatusBadge status={row.original.type} /> },
    { header: 'Party', accessorKey: 'party' },
    { header: 'Mode', accessorKey: 'mode' },
    { header: 'Amount', accessorKey: 'amountPaise', cell: ({ row }) => <span className={`tabular-nums font-semibold ${row.original.amountPaise < 0 ? 'text-[#BC4545]' : ''}`}>{formatINR(row.original.amountPaise)}</span> },
  ];
  return (<div><PageHeader title="Daily Daybook" description="Chronological register separating invoice accruals from cash/digital collections." /><DataTable data={rows} columns={cols} /></div>);
}

export function FinanceSummaryPage() {
  const invoices = useLiveQuery(() => db.invoices.toArray(), []) ?? [];
  const expenses = useLiveQuery(() => db.expenses.toArray(), []) ?? [];
  const netSales = invoices.reduce((s, i) => s + (i.totalPaise - i.taxPaise), 0);
  const cogs = invoices.reduce((s, i) => s + i.costOfGoodsPaise, 0);
  const gp = netSales - cogs;
  const opex = expenses.reduce((s, e) => s + e.amountPaise, 0);
  return (
    <div className="space-y-4">
      <PageHeader title="Financial Summary" description="Managerial demonstration profit summary — not audited financial statements." />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard label="Net Sales (Excl. Tax)" value={formatINR(netSales)} accentColor="olive" />
        <KpiCard label="Est. Cost of Goods Sold" value={formatINR(cogs)} accentColor="walnut" />
        <KpiCard label="Gross Profit Estimate" value={formatINR(gp)} accentColor="success" />
        <KpiCard label="Operating Expenses" value={formatINR(opex)} accentColor="danger" />
      </div>
      <Card className="p-5">
        <div className="flex items-center justify-between text-[15px] font-heading font-bold">
          <span>Demonstration Operating Result (GP − OpEx)</span>
          <span className={gp - opex >= 0 ? 'text-[#24734D]' : 'text-[#BC4545]'}>{formatINR(gp - opex)}</span>
        </div>
      </Card>
    </div>
  );
}

export function BranchesPage() {
  const rows = useLiveQuery(() => db.branches.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Code', accessorKey: 'code' },
    { header: 'Branch Name', accessorKey: 'name', cell: ({ row }) => <span className="font-medium">{row.original.name}</span> },
    { header: 'City', accessorKey: 'city' },
    { header: 'Manager', accessorKey: 'managerName' },
    { header: 'Hours', accessorKey: 'businessHours' },
    { header: 'Status', id: 'st', cell: ({ row }) => <StatusBadge status={row.original.active ? 'Active' : 'Inactive'} /> },
  ];
  return (<div><PageHeader title="Branch Management" description="Multi-branch showroom locations powering branch-level filtering." /><DataTable data={rows} columns={cols} /></div>);
}

export function WarehousesPage() {
  const rows = useLiveQuery(() => db.warehouses.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Code', accessorKey: 'code' },
    { header: 'Warehouse Name', accessorKey: 'name', cell: ({ row }) => <span className="font-medium">{row.original.name}</span> },
    { header: 'Type', accessorKey: 'type' },
    { header: 'Manager', accessorKey: 'managerName' },
    { header: 'Capacity Notes', accessorKey: 'capacityNotes' },
    { header: 'Status', id: 'st', cell: ({ row }) => <StatusBadge status={row.original.active ? 'Active' : 'Inactive'} /> },
  ];
  return (<div><PageHeader title="Warehouse Management" description="Finished furniture, showroom stockroom, and raw material workshop stores." /><DataTable data={rows} columns={cols} /></div>);
}

export function StaffPage() {
  const rows = useLiveQuery(() => db.staff.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Emp ID', accessorKey: 'employeeId' },
    { header: 'Name', accessorKey: 'name', cell: ({ row }) => <span className="font-medium">{row.original.name}</span> },
    { header: 'Title', accessorKey: 'title' },
    { header: 'Specialisation', accessorKey: 'specialisation' },
    { header: 'Workshop', id: 'ws', cell: ({ row }) => row.original.isWorkshopStaff ? 'Yes' : 'No' },
    { header: 'Rate/Hr', accessorKey: 'hourlyRatePaise', cell: ({ row }) => <span className="tabular-nums">{formatINR(row.original.hourlyRatePaise)}</span> },
    { header: 'Status', id: 'st', cell: ({ row }) => <StatusBadge status={row.original.active ? 'Active' : 'Inactive'} /> },
  ];
  return (<div><PageHeader title="Staff Management" description="Fictional showroom, warehouse, delivery, and workshop professionals." /><DataTable data={rows} columns={cols} /></div>);
}

export function RolesPage() {
  const { activeRoleId, setActiveRoleId } = useAppStore();
  return (
    <div className="space-y-4">
      <PageHeader title="Roles & Permissions" description="Simulated demonstration roles — switch active role to preview workflow policies. Not production authentication." />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {ROLES.map((r) => (
          <Card key={r.id} className={`p-4 ${activeRoleId === r.id ? 'border-[#465642] ring-1 ring-[#465642]/30' : ''}`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-heading text-[15px] font-semibold">{r.name}</h3>
                <p className="text-[12.5px] text-[var(--text-secondary)] mt-0.5">{r.description}</p>
              </div>
              <Button size="xs" variant={activeRoleId === r.id ? 'primary' : 'outline'} onClick={() => { setActiveRoleId(r.id); toast.success(`Switched to ${r.name}`); }}>
                {activeRoleId === r.id ? 'Active' : 'Switch'}
              </Button>
            </div>
            <div className="flex flex-wrap gap-1 mt-3">
              {r.permissions.slice(0, 8).map((p) => (
                <span key={p} className="text-[10.5px] px-2 py-0.5 rounded bg-[var(--bg-surface)] text-[var(--text-secondary)]">{p}</span>
              ))}
              {r.permissions.length > 8 && <span className="text-[10.5px] text-[var(--text-muted)]">+{r.permissions.length - 8} more</span>}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function ActivityHistoryPage() {
  const rows = useLiveQuery(() => db.activityLogs.toArray(), []) ?? [];
  const cols: ColumnDef<typeof rows[number]>[] = [
    { header: 'Date', accessorKey: 'createdAt', cell: ({ row }) => formatDate(row.original.createdAt, 'dd MMM, hh:mm a') },
    { header: 'User', accessorKey: 'actorName' },
    { header: 'Role', accessorKey: 'actorRole' },
    { header: 'Action', accessorKey: 'action' },
    { header: 'Module', accessorKey: 'module' },
    { header: 'Ref', accessorKey: 'referenceDoc' },
    { header: 'Notes', accessorKey: 'notes' },
  ];
  return (<div><PageHeader title="Activity History" description="Local chronological log of recorded demonstration actions." /><DataTable data={[...rows].reverse()} columns={cols} /></div>);
}
