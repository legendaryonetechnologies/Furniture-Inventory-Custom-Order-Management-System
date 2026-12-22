import { useLiveQuery } from 'dexie-react-hooks';
import { FileDown, FileSpreadsheet, Printer } from 'lucide-react';
import { db } from '@/database/db';
import { Button, Card, KpiCard, PageHeader, StatusBadge } from '@/components/ui/primitives';
import { formatDate, formatINR } from '@/utils/format';
import { exportTableExcel, exportTablePDF } from '@/utils/export';

export function ReportsPage({ reportType }: { reportType: string }) {
  const invoices = useLiveQuery(() => db.invoices.toArray(), []) ?? [];
  const variants = useLiveQuery(() => db.variants.toArray(), []) ?? [];
  const products = useLiveQuery(() => db.products.toArray(), []) ?? [];
  const rawMaterials = useLiveQuery(() => db.rawMaterials.toArray(), []) ?? [];
  const customOrders = useLiveQuery(() => db.customOrders.toArray(), []) ?? [];
  const productionOrders = useLiveQuery(() => db.productionOrders.toArray(), []) ?? [];
  const purchaseOrders = useLiveQuery(() => db.purchaseOrders.toArray(), []) ?? [];
  const deliveries = useLiveQuery(() => db.deliveries.toArray(), []) ?? [];
  const customers = useLiveQuery(() => db.customers.toArray(), []) ?? [];
  const expenses = useLiveQuery(() => db.expenses.toArray(), []) ?? [];

  const configs: Record<string, { title: string; subtitle: string; headers: string[]; rows: (string | number)[][]; kpis: [string, string][] }> = {
    sales: {
      title: 'Sales Report',
      subtitle: 'Showroom & custom order finalised invoices (demonstration managerial summary).',
      headers: ['Invoice No', 'Date', 'Customer', 'Net Sales', 'Tax', 'Total', 'Status'],
      rows: invoices.map((i) => [i.invoiceNo, formatDate(i.date), i.customerName, formatINR(i.totalPaise - i.taxPaise), formatINR(i.taxPaise), formatINR(i.totalPaise), i.status]),
      kpis: [
        ['Total Invoices', String(invoices.length)],
        ['Gross Billed', formatINR(invoices.reduce((s, i) => s + i.totalPaise, 0))],
        ['Collected', formatINR(invoices.reduce((s, i) => s + i.amountPaidPaise, 0))],
      ],
    },
    inventory: {
      title: 'Inventory Valuation Report',
      subtitle: 'Finished furniture variants and physical vs reserved stock snapshot.',
      headers: ['SKU', 'Product', 'Variant', 'Physical', 'Reserved', 'Available', 'Cost Value'],
      rows: variants.map((v) => {
        const p = products.find((x) => x.id === v.productId);
        return [v.sku, p?.name ?? '—', v.name, v.stockQty, v.reservedQty, Math.max(0, v.stockQty - v.reservedQty), formatINR(v.stockQty * v.purchaseCostPaise)];
      }),
      kpis: [
        ['Finished Stock Value', formatINR(variants.reduce((s, v) => s + v.stockQty * v.purchaseCostPaise, 0))],
        ['Raw Material Value', formatINR(rawMaterials.reduce((s, m) => s + Math.round(m.physicalQty * m.avgCostPaise), 0))],
        ['Variant SKUs', String(variants.length)],
      ],
    },
    'custom-orders': {
      title: 'Custom Order Report',
      subtitle: 'Quoted value, estimated cost, and stage progress across custom furniture projects.',
      headers: ['Order No', 'Customer', 'Furniture', 'Stage', 'Quoted', 'Advance', 'Status'],
      rows: customOrders.map((c) => [c.orderNo, c.customerName, c.furnitureType, c.stage, formatINR(c.quotedPricePaise), formatINR(c.advancePaidPaise), c.status]),
      kpis: [
        ['Active Custom Orders', String(customOrders.length)],
        ['Total Pipeline Value', formatINR(customOrders.reduce((s, c) => s + c.quotedPricePaise, 0))],
        ['Advances Held', formatINR(customOrders.reduce((s, c) => s + c.advancePaidPaise, 0))],
      ],
    },
    production: {
      title: 'Production Report',
      subtitle: 'Workshop production orders, stages, and progress.',
      headers: ['Production No', 'Custom Order', 'Furniture', 'Stage', 'Progress', 'Due Date', 'Status'],
      rows: productionOrders.map((p) => [p.productionNo, p.customOrderNo, p.itemName, p.stage, `${p.progressPercent}%`, formatDate(p.plannedEnd), p.status]),
      kpis: [
        ['Production Orders', String(productionOrders.length)],
        ['Completed', String(productionOrders.filter((p) => p.status === 'Completed').length)],
        ['Material Shortages', String(productionOrders.filter((p) => p.status === 'Material Shortage').length)],
      ],
    },
    materials: {
      title: 'Material Consumption & Stock Report',
      subtitle: 'Raw material availability vs reorder levels.',
      headers: ['Code', 'Material', 'Category', 'Physical', 'Allocated', 'Available', 'Value'],
      rows: rawMaterials.map((m) => [m.code, m.name, m.category, `${m.physicalQty} ${m.unit}`, `${m.allocatedQty} ${m.unit}`, `${Math.max(0, m.physicalQty - m.allocatedQty)} ${m.unit}`, formatINR(Math.round(m.physicalQty * m.avgCostPaise))]),
      kpis: [
        ['Materials Tracked', String(rawMaterials.length)],
        ['Low Stock Items', String(rawMaterials.filter((m) => m.physicalQty - m.allocatedQty <= m.reorderLevel).length)],
        ['Store Value', formatINR(rawMaterials.reduce((s, m) => s + Math.round(m.physicalQty * m.avgCostPaise), 0))],
      ],
    },
    purchases: {
      title: 'Purchase Register Report',
      subtitle: 'Supplier purchase orders and receipt statuses.',
      headers: ['PO No', 'Supplier', 'Item', 'Ordered', 'Received', 'Total', 'Status'],
      rows: purchaseOrders.map((p) => [p.poNo, p.supplierName, p.itemName, p.orderedQty, p.receivedQty, formatINR(p.totalPaise), p.status]),
      kpis: [
        ['Purchase Orders', String(purchaseOrders.length)],
        ['Total PO Value', formatINR(purchaseOrders.reduce((s, p) => s + p.totalPaise, 0))],
        ['Fully Received', String(purchaseOrders.filter((p) => p.status === 'Fully Received').length)],
      ],
    },
    deliveries: {
      title: 'Delivery Performance Report',
      subtitle: 'Scheduled, dispatched, and completed furniture deliveries.',
      headers: ['Delivery No', 'Order', 'Customer', 'Date', 'Vehicle', 'Packages', 'Status'],
      rows: deliveries.map((d) => [d.deliveryNo, d.orderNo, d.customerName, formatDate(d.scheduledDate), d.vehicleNo, d.packageCount, d.status]),
      kpis: [
        ['Total Deliveries', String(deliveries.length)],
        ['Completed', String(deliveries.filter((d) => d.status === 'Delivered').length)],
        ['Out for Delivery', String(deliveries.filter((d) => d.status === 'Out for Delivery').length)],
      ],
    },
    profitability: {
      title: 'Profitability Analysis Report',
      subtitle: 'Managerial demonstration summary (not audited financial statements).',
      headers: ['Invoice No', 'Customer', 'Net Sales', 'COGS Est.', 'Gross Profit', 'Margin %'],
      rows: invoices.map((i) => {
        const net = i.totalPaise - i.taxPaise;
        const gp = net - i.costOfGoodsPaise;
        return [i.invoiceNo, i.customerName, formatINR(net), formatINR(i.costOfGoodsPaise), formatINR(gp), `${net > 0 ? ((gp / net) * 100).toFixed(1) : '0.0'}%`];
      }),
      kpis: [
        ['Net Sales (Excl. Tax)', formatINR(invoices.reduce((s, i) => s + (i.totalPaise - i.taxPaise), 0))],
        ['Operating Expenses', formatINR(expenses.reduce((s, e) => s + e.amountPaise, 0))],
        ['Gross Profit Est.', formatINR(invoices.reduce((s, i) => s + (i.totalPaise - i.taxPaise - i.costOfGoodsPaise), 0))],
      ],
    },
    customers: {
      title: 'Customer Directory Report',
      subtitle: 'Residential, commercial, architect, and wholesale customer accounts.',
      headers: ['Code', 'Customer', 'Type', 'City', 'Credit Limit', 'Payment Terms'],
      rows: customers.map((c) => [c.code, c.name, c.type, c.city, formatINR(c.creditLimitPaise), `${c.paymentTermsDays} days`]),
      kpis: [
        ['Total Customers', String(customers.length)],
        ['Corporate / B2B', String(customers.filter((c) => c.type !== 'Residential').length)],
        ['Cities Covered', String(new Set(customers.map((c) => c.city)).size)],
      ],
    },
  };

  const cfg = configs[reportType] ?? configs.sales;

  return (
    <div className="space-y-4">
      <PageHeader
        title={cfg.title}
        description={cfg.subtitle}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => exportTablePDF({ title: cfg.title, subtitle: cfg.subtitle, headers: cfg.headers, rows: cfg.rows, filename: `LEO-${reportType}-report.pdf`, landscape: cfg.headers.length > 6 })}>
              <FileDown className="h-3.5 w-3.5" /> PDF
            </Button>
            <Button variant="outline" size="sm" onClick={() => exportTableExcel({ title: cfg.title, headers: cfg.headers, rows: cfg.rows, filename: `LEO-${reportType}-report.xlsx` })}>
              <FileSpreadsheet className="h-3.5 w-3.5" /> Excel
            </Button>
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer className="h-3.5 w-3.5" /> Print
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {cfg.kpis.map(([label, val]) => (
          <KpiCard key={label} label={label} value={val} />
        ))}
      </div>

      <Card className="overflow-x-auto scrollbar-thin">
        <table className="w-full text-left text-[12.5px]">
          <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-color)] text-[11px] uppercase text-[var(--text-secondary)]">
            <tr>{cfg.headers.map((h) => <th key={h} className="p-3 whitespace-nowrap">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-color)]">
            {cfg.rows.map((r, i) => (
              <tr key={i} className="hover:bg-[var(--bg-surface)]/45">
                {r.map((cell, ci) => (
                  <td key={ci} className="p-3 whitespace-nowrap tabular-nums">
                    {ci === r.length - 1 && typeof cell === 'string' && cfg.headers[ci] === 'Status'
                      ? <StatusBadge status={cell} />
                      : cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
