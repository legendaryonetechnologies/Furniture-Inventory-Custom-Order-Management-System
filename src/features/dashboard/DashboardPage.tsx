import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  CalendarClock,
  CreditCard,
  Download,
  Hammer,
  IndianRupee,
  Package,
  Plus,
  ShoppingCart,
  TrendingUp,
  Truck,
  Wallet,
  Wrench,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { db } from '@/database/db';
import { useAppStore } from '@/stores/appStore';
import { Button, Card, KpiCard, PageHeader, StatusBadge } from '@/components/ui/primitives';
import { formatCompactINR, formatDate, formatINR } from '@/utils/format';
import { exportTablePDF } from '@/utils/export';

const CHART_COLORS = ['#465642', '#795B43', '#C17C59', '#326DAB', '#8262A6', '#267E8A', '#B78432'];
const PIPELINE_STAGES = ['Design', 'Material Allocation', 'Cutting', 'Assembly', 'Finishing', 'Quality Check', 'Ready'] as const;

export function DashboardPage() {
  const navigate = useNavigate();
  const { activeBranchId, activePeriod } = useAppStore();

  const branches = useLiveQuery(() => db.branches.toArray(), []) ?? [];
  const invoices = useLiveQuery(() => db.invoices.toArray(), []) ?? [];
  const purchaseInvoices = useLiveQuery(() => db.purchaseInvoices.toArray(), []) ?? [];
  const products = useLiveQuery(() => db.products.toArray(), []) ?? [];
  const variants = useLiveQuery(() => db.variants.toArray(), []) ?? [];
  const rawMaterials = useLiveQuery(() => db.rawMaterials.toArray(), []) ?? [];
  const customOrders = useLiveQuery(() => db.customOrders.toArray(), []) ?? [];
  const deliveries = useLiveQuery(() => db.deliveries.toArray(), []) ?? [];
  const installations = useLiveQuery(() => db.installations.toArray(), []) ?? [];
  const quotations = useLiveQuery(() => db.quotations.toArray(), []) ?? [];
  const designApprovals = useLiveQuery(() => db.designApprovals.toArray(), []) ?? [];
  const serviceRequests = useLiveQuery(() => db.serviceRequests.toArray(), []) ?? [];
  const categories = useLiveQuery(() => db.categories.toArray(), []) ?? [];

  const branchName = useMemo(
    () => (activeBranchId === 'all' ? 'All Branches' : branches.find((b) => b.id === activeBranchId)?.name ?? 'Selected Branch'),
    [activeBranchId, branches]
  );

  const filterBranch = <T extends { branchId?: string }>(rows: T[]) =>
    activeBranchId === 'all' ? rows : rows.filter((r) => r.branchId === activeBranchId);

  const metrics = useMemo(() => {
    const now = Date.now();
    const daysMs = activePeriod === '7d' ? 7 : activePeriod === '30d' ? 30 : activePeriod === '90d' ? 90 : 3650;
    const cutoff = now - daysMs * 86400000;

    const bInv = filterBranch(invoices).filter((i) => i.status !== 'Voided');
    const periodInv = bInv.filter((i) => new Date(i.date).getTime() >= cutoff);
    const todayStr = new Date().toISOString().slice(0, 10);
    const todaySales = bInv.filter((i) => i.date.slice(0, 10) === todayStr).reduce((s, i) => s + i.totalPaise, 0);
    const revenue = periodInv.reduce((s, i) => s + (i.totalPaise - i.taxPaise), 0);
    const cogs = periodInv.reduce((s, i) => s + i.costOfGoodsPaise, 0);
    const grossProfit = revenue - cogs;
    const custReceivables = bInv.reduce(
      (s, i) => s + Math.max(0, i.totalPaise - i.amountPaidPaise - i.advanceAllocatedPaise - i.returnAdjustedPaise),
      0
    );
    const supPayables = filterBranch(purchaseInvoices).reduce(
      (s, i) => s + Math.max(0, i.totalPaise - i.paidPaise - i.returnCreditPaise),
      0
    );

    const availUnits = variants.reduce((s, v) => s + Math.max(0, v.stockQty - v.reservedQty), 0);
    const reservedUnits = variants.reduce((s, v) => s + v.reservedQty, 0);
    const transitUnits = variants.reduce((s, v) => s + v.inTransitQty, 0);
    const invValue =
      variants.reduce((s, v) => s + v.stockQty * v.purchaseCostPaise, 0) +
      rawMaterials.reduce((s, m) => s + Math.round(m.physicalQty * m.avgCostPaise), 0);
    const lowStockMaterials = rawMaterials.filter((m) => m.physicalQty - m.allocatedQty <= m.reorderLevel);

    const bCustom = filterBranch(customOrders);
    const activeCustom = bCustom.filter((c) => !['Completed', 'Cancelled'].includes(c.status));
    const inProduction = bCustom.filter((c) => ['Cutting', 'Assembly', 'Finishing', 'Quality Check'].includes(c.stage));
    const awaitingDesign = bCustom.filter((c) => c.status === 'Awaiting Design Approval');
    const readyDelivery = bCustom.filter((c) => c.stage === 'Ready' || c.status === 'Ready for Delivery');
    const overdueCustom = activeCustom.filter((c) => new Date(c.expectedDeliveryDate).getTime() < now);

    return {
      todaySales,
      revenue,
      grossProfit,
      grossMargin: revenue > 0 ? ((grossProfit / revenue) * 100).toFixed(1) : '0.0',
      custReceivables,
      supPayables,
      availUnits,
      reservedUnits,
      transitUnits,
      invValue,
      lowStockMaterials,
      bCustom,
      activeCustom,
      inProduction,
      awaitingDesign,
      readyDelivery,
      overdueCustom,
      bInv,
    };
  }, [invoices, purchaseInvoices, variants, rawMaterials, customOrders, activeBranchId, activePeriod]);

  // Trend chart data (last 8 invoice buckets)
  const salesTrendData = useMemo(() => {
    const byWeek: Record<string, { label: string; sales: number; profit: number }> = {};
    [...metrics.bInv].reverse().forEach((inv) => {
      const label = formatDate(inv.date, 'dd MMM');
      if (!byWeek[label]) byWeek[label] = { label, sales: 0, profit: 0 };
      const net = (inv.totalPaise - inv.taxPaise) / 100;
      const cogs = inv.costOfGoodsPaise / 100;
      byWeek[label].sales += Math.round(net);
      byWeek[label].profit += Math.round(net - cogs);
    });
    return Object.values(byWeek).slice(-10);
  }, [metrics.bInv]);

  // Category distribution
  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    products.forEach((p) => {
      const cat = categories.find((c) => c.id === p.categoryId);
      const parent = cat?.parentId ? categories.find((c) => c.id === cat.parentId)?.name : cat?.name;
      const key = parent ?? 'Other';
      const stock = variants.filter((v) => v.productId === p.id).reduce((s, v) => s + v.stockQty, 0);
      map[key] = (map[key] ?? 0) + stock;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value })).slice(0, 6);
  }, [products, categories, variants]);

  // Branch comparison
  const branchData = useMemo(() => {
    return branches.map((b) => {
      const rev = invoices
        .filter((i) => i.branchId === b.id && i.status !== 'Voided')
        .reduce((s, i) => s + (i.totalPaise - i.taxPaise) / 100, 0);
      const customVal = customOrders
        .filter((c) => c.branchId === b.id)
        .reduce((s, c) => s + c.quotedPricePaise / 100, 0);
      return {
        branch: b.city,
        Showroom: Math.round(rev),
        Custom: Math.round(customVal),
      };
    });
  }, [branches, invoices, customOrders]);

  const handleExportSummary = () => {
    exportTablePDF({
      title: 'Furniture Operations Overview',
      subtitle: `${branchName} • Period: ${activePeriod.toUpperCase()}`,
      headers: ['Metric', 'Value'],
      rows: [
        ['Revenue (Excl. Tax)', formatINR(metrics.revenue)],
        ['Gross Profit Estimate', `${formatINR(metrics.grossProfit)} (${metrics.grossMargin}%)`],
        ['Customer Receivables', formatINR(metrics.custReceivables)],
        ['Supplier Payables', formatINR(metrics.supPayables)],
        ['Inventory Acquisition Value', formatINR(metrics.invValue)],
        ['Available Furniture Units', metrics.availUnits],
        ['Reserved Furniture Units', metrics.reservedUnits],
        ['Active Custom Orders', metrics.activeCustom.length],
        ['Low-Stock Raw Materials', metrics.lowStockMaterials.length],
      ],
      filename: 'LEO-Furniture-Operations-Summary.pdf',
    });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Furniture Operations Overview"
        description={`${branchName} • ${formatDate(new Date().toISOString(), 'EEEE, dd MMMM yyyy')}`}
        badge={
          <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#DCCAB3]/45 text-[#795B43] dark:bg-[#795B43]/30 dark:text-[#DCCAB3]">
            Live Local Data
          </span>
        }
        actions={
          <>
            <Button variant="outline" size="sm" onClick={handleExportSummary}>
              <Download className="h-3.5 w-3.5" />
              Download Summary
            </Button>
            <Button variant="warm" size="sm" onClick={() => navigate('/custom-orders')}>
              <Hammer className="h-3.5 w-3.5" />
              New Custom Order
            </Button>
            <Button size="sm" onClick={() => navigate('/pos')}>
              <ShoppingCart className="h-3.5 w-3.5" />
              New Sale
            </Button>
          </>
        }
      />

      {/* Financial KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <KpiCard
          label="Today's Sales"
          value={formatCompactINR(metrics.todaySales)}
          sublabel="Showroom & direct billing"
          icon={<IndianRupee className="h-4 w-4" />}
          accentColor="olive"
          onClick={() => navigate('/invoices')}
        />
        <KpiCard
          label="Period Revenue"
          value={formatCompactINR(metrics.revenue)}
          sublabel="Excl. demonstration tax"
          icon={<TrendingUp className="h-4 w-4" />}
          accentColor="success"
          onClick={() => navigate('/reports/sales')}
        />
        <KpiCard
          label="Gross Profit Estimate"
          value={formatCompactINR(metrics.grossProfit)}
          sublabel={`${metrics.grossMargin}% avg margin`}
          icon={<Wallet className="h-4 w-4" />}
          accentColor="walnut"
          onClick={() => navigate('/reports/profitability')}
        />
        <KpiCard
          label="Customer Receivables"
          value={formatCompactINR(metrics.custReceivables)}
          sublabel="Pending invoice balances"
          icon={<CreditCard className="h-4 w-4" />}
          accentColor="terracotta"
          onClick={() => navigate('/receivables')}
        />
        <KpiCard
          label="Supplier Payables"
          value={formatCompactINR(metrics.supPayables)}
          sublabel="Pending vendor invoices"
          icon={<Boxes className="h-4 w-4" />}
          accentColor="info"
          onClick={() => navigate('/payables')}
        />
      </div>

      {/* Inventory KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <KpiCard label="Available Units" value={metrics.availUnits} sublabel="Ready-to-sell stock" icon={<Package className="h-4 w-4" />} accentColor="success" onClick={() => navigate('/warehouse-stock')} />
        <KpiCard label="Reserved Units" value={metrics.reservedUnits} sublabel="Held for customers" icon={<CalendarClock className="h-4 w-4" />} accentColor="warning" onClick={() => navigate('/reservations')} />
        <KpiCard label="Inventory Value" value={formatCompactINR(metrics.invValue)} sublabel="Finished + raw materials" icon={<Boxes className="h-4 w-4" />} accentColor="olive" onClick={() => navigate('/reports/inventory')} />
        <KpiCard label="Low-Stock Materials" value={metrics.lowStockMaterials.length} sublabel="Below reorder threshold" icon={<AlertTriangle className="h-4 w-4" />} accentColor="danger" onClick={() => navigate('/raw-materials')} />
        <KpiCard label="Stock in Transit" value={metrics.transitUnits} sublabel="Between warehouses" icon={<Truck className="h-4 w-4" />} accentColor="info" onClick={() => navigate('/stock-transfers')} />
      </div>

      {/* Custom Order Production Pipeline */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="font-heading text-[16px] font-semibold text-[var(--text-primary)]">
              Custom Furniture Production Pipeline
            </h2>
            <p className="text-[12px] text-[var(--text-secondary)]">
              {metrics.activeCustom.length} active · {metrics.inProduction.length} in production ·{' '}
              {metrics.awaitingDesign.length} awaiting design approval · {metrics.readyDelivery.length} ready ·{' '}
              <span className={metrics.overdueCustom.length > 0 ? 'text-[#BC4545] font-medium' : ''}>
                {metrics.overdueCustom.length} overdue
              </span>
            </p>
          </div>
          <Button variant="outline" size="xs" onClick={() => navigate('/custom-orders')}>
            View All Orders <ArrowRight className="h-3 w-3" />
          </Button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {PIPELINE_STAGES.map((stage) => {
            const count = metrics.bCustom.filter((c) => c.stage === stage).length;
            return (
              <button
                key={stage}
                onClick={() => navigate('/custom-orders')}
                className="p-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)]/55 hover:border-[#465642]/50 hover:bg-[var(--bg-surface)] text-left transition-all cursor-pointer"
              >
                <div className="text-[11px] font-medium text-[var(--text-secondary)] truncate">{stage}</div>
                <div className="font-heading text-[22px] font-bold tabular-nums text-[var(--text-primary)] mt-1">
                  {count}
                </div>
                <div className="h-1 rounded-full bg-[var(--border-color)] mt-2 overflow-hidden">
                  <div
                    className="h-full bg-[#465642] dark:bg-[#A7BE96] rounded-full"
                    style={{ width: `${Math.min(100, count * 28)}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-4 lg:col-span-2">
          <h3 className="font-heading text-[15px] font-semibold mb-1">Sales & Gross Profit Trend</h3>
          <p className="text-[12px] text-[var(--text-muted)] mb-4">Net sales (excl. tax) vs estimated gross profit (INR)</p>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={salesTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(val: number) => `₹${val.toLocaleString('en-IN')}`} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="sales" name="Net Sales" stroke="#465642" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="profit" name="Gross Profit" stroke="#C17C59" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-4">
          <h3 className="font-heading text-[15px] font-semibold mb-1">Stock Distribution by Category</h3>
          <p className="text-[12px] text-[var(--text-muted)] mb-3">Physical finished furniture units</p>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} dataKey="value" nameKey="name" innerRadius={52} outerRadius={86} paddingAngle={2}>
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Branch Comparison + Operational Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-4">
          <h3 className="font-heading text-[15px] font-semibold mb-1">Branch Performance</h3>
          <p className="text-[12px] text-[var(--text-muted)] mb-4">Showroom invoices vs Custom order value</p>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={branchData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="branch" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} tickFormatter={(v) => `₹${(v / 100000).toFixed(1)}L`} />
                <Tooltip formatter={(val: number) => `₹${val.toLocaleString('en-IN')}`} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Showroom" fill="#465642" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Custom" fill="#C17C59" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-heading text-[15px] font-semibold">Upcoming Deliveries</h3>
            <button onClick={() => navigate('/deliveries')} className="text-[11.5px] font-medium text-[#465642] dark:text-[#A7BE96] hover:underline cursor-pointer">
              View all
            </button>
          </div>
          <div className="space-y-2.5">
            {deliveries.filter((d) => d.status !== 'Delivered').slice(0, 5).map((d) => (
              <div key={d.id} className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[var(--bg-surface)]/55">
                <div className="min-w-0">
                  <div className="text-[12.5px] font-medium truncate">{d.customerName}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {d.deliveryNo} · {formatDate(d.scheduledDate, 'dd MMM')} · {d.vehicleNo}
                  </div>
                </div>
                <StatusBadge status={d.status} />
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-heading text-[15px] font-semibold">Attention Required</h3>
            <button onClick={() => navigate('/raw-materials')} className="text-[11.5px] font-medium text-[#465642] dark:text-[#A7BE96] hover:underline cursor-pointer">
              Manage
            </button>
          </div>
          <div className="space-y-2.5 text-[12.5px]">
            {metrics.lowStockMaterials.slice(0, 3).map((m) => (
              <div key={m.id} className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[#BC4545]/8 border border-[#BC4545]/20">
                <div className="min-w-0">
                  <div className="font-medium truncate">{m.name}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Available: {Math.max(0, m.physicalQty - m.allocatedQty)} {m.unit} (Reorder: {m.reorderLevel})
                  </div>
                </div>
                <StatusBadge status="Low Stock" />
              </div>
            ))}
            {designApprovals.filter((d) => d.status === 'Awaiting Review').slice(0, 2).map((da) => (
              <div key={da.id} className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[#A76A18]/8 border border-[#A76A18]/20">
                <div className="min-w-0">
                  <div className="font-medium truncate">{da.designNo} — {da.customerName}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">Custom order design awaiting review</div>
                </div>
                <StatusBadge status="Awaiting Review" />
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Featured Furniture Inventory */}
      <Card className="p-4 sm:p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-heading text-[16px] font-semibold">Featured Furniture Inventory</h3>
            <p className="text-[12px] text-[var(--text-muted)]">Snapshot of ready-made & made-to-order showroom pieces</p>
          </div>
          <Button variant="outline" size="xs" onClick={() => navigate('/catalogue')}>
            Open Catalogue <ArrowRight className="h-3 w-3" />
          </Button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {products.slice(0, 4).map((p) => {
            const pVars = variants.filter((v) => v.productId === p.id);
            const avail = pVars.reduce((s, v) => s + Math.max(0, v.stockQty - v.reservedQty), 0);
            const res = pVars.reduce((s, v) => s + v.reservedQty, 0);
            return (
              <div
                key={p.id}
                onClick={() => navigate('/catalogue')}
                className="rounded-xl border border-[var(--border-color)] overflow-hidden bg-[var(--bg-card)] hover:border-[#465642]/50 transition-all cursor-pointer group"
              >
                <div className="aspect-[16/10] bg-[var(--bg-surface)] overflow-hidden">
                  <img
                    src={p.imageUrl}
                    alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                </div>
                <div className="p-3">
                  <div className="text-[11px] text-[var(--text-muted)]">{p.sku} · {p.woodType}</div>
                  <div className="font-heading text-[13.5px] font-semibold truncate mt-0.5">{p.name}</div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="font-heading font-bold text-[14px] tabular-nums text-[#465642] dark:text-[#A7BE96]">
                      {formatINR(p.sellingPricePaise)}
                    </span>
                    <span className="text-[11px] text-[var(--text-secondary)] tabular-nums">
                      {avail} avail · {res} res
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Quick Operational Links & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-4 lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-heading text-[15px] font-semibold">Recent Showroom Sales</h3>
            <button onClick={() => navigate('/invoices')} className="text-[11.5px] font-medium text-[#465642] dark:text-[#A7BE96] hover:underline cursor-pointer">
              All invoices
            </button>
          </div>
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-[var(--border-color)] text-[var(--text-muted)] text-[11px] uppercase">
                  <th className="py-2 pr-3">Invoice</th>
                  <th className="py-2 pr-3">Customer</th>
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3 text-right">Amount</th>
                  <th className="py-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)]">
                {metrics.bInv.slice(0, 6).map((inv) => (
                  <tr key={inv.id} className="hover:bg-[var(--bg-surface)]/50">
                    <td className="py-2 pr-3 font-medium tabular-nums">{inv.invoiceNo}</td>
                    <td className="py-2 pr-3 truncate max-w-[180px]">{inv.customerName}</td>
                    <td className="py-2 pr-3 text-[var(--text-muted)]">{formatDate(inv.date, 'dd MMM')}</td>
                    <td className="py-2 pr-3 text-right font-medium tabular-nums">{formatINR(inv.totalPaise)}</td>
                    <td className="py-2 text-right"><StatusBadge status={inv.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-4">
          <h3 className="font-heading text-[15px] font-semibold mb-3">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-2">
            {[
              ['New Sale', '/pos', ShoppingCart],
              ['Add Product', '/products', Package],
              ['Custom Order', '/custom-orders', Hammer],
              ['Quotation', '/quotations', Plus],
              ['Delivery', '/deliveries', Truck],
              ['Installations', '/installations', Wrench],
            ].map(([label, path, Icon]) => {
              const Comp = Icon as typeof Plus;
              return (
                <button
                  key={path as string}
                  onClick={() => navigate(path as string)}
                  className="flex flex-col items-start gap-1.5 p-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)]/50 hover:bg-[var(--bg-surface)] hover:border-[#465642]/50 transition-colors cursor-pointer"
                >
                  <Comp className="h-4 w-4 text-[#465642] dark:text-[#A7BE96]" />
                  <span className="text-[12px] font-medium">{label as string}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-3 pt-3 border-t border-[var(--border-color)] flex items-center justify-between text-[11.5px] text-[var(--text-muted)]">
            <span>{quotations.length} quotations · {installations.length} installs</span>
            <span>{serviceRequests.filter((s) => s.status !== 'Completed').length} open services</span>
          </div>
        </Card>
      </div>
    </div>
  );
}
