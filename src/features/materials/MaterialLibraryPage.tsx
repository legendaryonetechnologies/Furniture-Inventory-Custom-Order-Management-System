import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { Card, PageHeader, StatusBadge } from '@/components/ui/primitives';
import { formatINR } from '@/utils/format';

export function MaterialLibraryPage() {
  const materials = useLiveQuery(() => db.materials.toArray(), []) ?? [];

  return (
    <div>
      <PageHeader
        title="Material & Finish Library"
        description="Visual architectural swatches for woods, boards, laminates, upholstery fabrics, and hardware."
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {materials.map((m) => (
          <Card key={m.id} className="overflow-hidden flex flex-col">
            <div className="h-24 w-full relative" style={{ backgroundColor: m.swatchHex }}>
              <div className="absolute bottom-2 left-2.5 px-2 py-0.5 rounded bg-black/45 text-white text-[10.5px] font-medium backdrop-blur-xs">
                {m.category}
              </div>
              <div className="absolute top-2 right-2.5">
                <StatusBadge status={m.active ? 'Active' : 'Inactive'} />
              </div>
            </div>
            <div className="p-3.5 space-y-1 text-[12.5px]">
              <div className="text-[11px] text-[var(--text-muted)]">{m.code}</div>
              <div className="font-heading text-[14px] font-semibold">{m.name}</div>
              <div className="text-[var(--text-secondary)]">{m.colour} · {m.surfaceFinish} ({m.thickness})</div>
              <div className="pt-2 mt-2 border-t border-[var(--border-color)] flex items-center justify-between">
                <span className="font-semibold tabular-nums text-[#465642] dark:text-[#A7BE96]">
                  {formatINR(m.standardCostPaise)} / {m.unit}
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">Reorder: {m.reorderLevel}</span>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
