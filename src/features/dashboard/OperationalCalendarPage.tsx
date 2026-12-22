import { useLiveQuery } from 'dexie-react-hooks';
import { Truck, Wrench, Hammer, Calendar } from 'lucide-react';
import { db } from '@/database/db';
import { Card, PageHeader, StatusBadge } from '@/components/ui/primitives';
import { formatDate } from '@/utils/format';

export function OperationalCalendarPage() {
  const deliveries = useLiveQuery(() => db.deliveries.toArray(), []) ?? [];
  const installations = useLiveQuery(() => db.installations.toArray(), []) ?? [];
  const customOrders = useLiveQuery(() => db.customOrders.toArray(), []) ?? [];

  const events = [
    ...deliveries.map((d) => ({
      id: `d-${d.id}`,
      date: d.scheduledDate,
      title: `Delivery: ${d.deliveryNo} — ${d.customerName}`,
      meta: `${d.timeWindow} · ${d.vehicleNo}`,
      type: 'Delivery',
      status: d.status,
      icon: Truck,
    })),
    ...installations.map((i) => ({
      id: `i-${i.id}`,
      date: i.scheduledDate,
      title: `Installation: ${i.jobNo} — ${i.customerName}`,
      meta: `${i.technicianName} · ${i.productSummary}`,
      type: 'Installation',
      status: i.status,
      icon: Wrench,
    })),
    ...customOrders.map((c) => ({
      id: `c-${c.id}`,
      date: c.expectedDeliveryDate,
      title: `Custom Due: ${c.orderNo} — ${c.furnitureType}`,
      meta: `${c.customerName} · Stage: ${c.stage}`,
      type: 'Custom Order',
      status: c.status,
      icon: Hammer,
    })),
  ].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div>
      <PageHeader
        title="Operational Calendar"
        description="Unified schedule of furniture deliveries, installations, and custom order milestones."
      />
      <Card className="divide-y divide-[var(--border-color)]">
        {events.map((ev) => {
          const Icon = ev.icon;
          return (
            <div key={ev.id} className="p-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[var(--bg-surface)]/45">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-9 w-9 rounded-lg bg-[var(--bg-surface)] flex items-center justify-center shrink-0">
                  <Icon className="h-4 w-4 text-[#465642] dark:text-[#A7BE96]" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-medium truncate">{ev.title}</div>
                  <div className="text-[12px] text-[var(--text-muted)] truncate">{ev.meta}</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <span className="inline-flex items-center gap-1 text-[12px] text-[var(--text-secondary)] tabular-nums">
                  <Calendar className="h-3.5 w-3.5" /> {formatDate(ev.date, 'dd MMM yyyy')}
                </span>
                <StatusBadge status={ev.status} />
              </div>
            </div>
          );
        })}
      </Card>
    </div>
  );
}
