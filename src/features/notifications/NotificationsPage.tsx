import { useLiveQuery } from 'dexie-react-hooks';
import { useNavigate } from 'react-router-dom';
import { CheckCheck, Trash2, ArrowRight } from 'lucide-react';
import { db } from '@/database/db';
import { Button, Card, PageHeader, StatusBadge, EmptyState } from '@/components/ui/primitives';
import { formatDateTime } from '@/utils/format';
import { toast } from 'sonner';

export function NotificationsPage() {
  const navigate = useNavigate();
  const items = useLiveQuery(() => db.notifications.filter((n) => !n.dismissed).toArray(), []) ?? [];
  const sorted = [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const markAllRead = async () => {
    await db.notifications.toCollection().modify({ read: true });
    toast.success('All notifications marked as read');
  };

  return (
    <div>
      <PageHeader
        title="Notifications Centre"
        description="Automated local alerts for stock, custom orders, production QC, deliveries, and finance."
        actions={
          <Button variant="outline" size="sm" onClick={markAllRead}>
            <CheckCheck className="h-3.5 w-3.5" /> Mark All Read
          </Button>
        }
      />
      <Card className="divide-y divide-[var(--border-color)]">
        {sorted.length === 0 ? (
          <EmptyState title="All caught up" description="No active operational alerts right now." />
        ) : (
          sorted.map((n) => (
            <div
              key={n.id}
              className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${!n.read ? 'bg-[#465642]/[0.03]' : ''}`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  {!n.read && <span className="h-2 w-2 rounded-full bg-[#C17C59]" />}
                  <span className="font-heading text-[14px] font-semibold">{n.title}</span>
                  <StatusBadge status={n.priority} />
                  <span className="text-[11px] px-2 py-0.5 rounded bg-[var(--bg-surface)] text-[var(--text-secondary)]">
                    {n.category}
                  </span>
                </div>
                <p className="text-[13px] text-[var(--text-secondary)] mt-1">{n.message}</p>
                <p className="text-[11px] text-[var(--text-muted)] mt-1">{formatDateTime(n.createdAt)}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <Button variant="outline" size="xs" onClick={async () => {
                  await db.notifications.update(n.id, { read: true });
                  navigate(n.route);
                }}>
                  Open <ArrowRight className="h-3 w-3" />
                </Button>
                <Button variant="ghost" size="xs" onClick={() => db.notifications.update(n.id, { dismissed: true })} aria-label="Dismiss">
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))
        )}
      </Card>
    </div>
  );
}
