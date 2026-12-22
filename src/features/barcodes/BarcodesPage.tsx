import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Printer } from 'lucide-react';
import { db } from '@/database/db';
import { Button, Card, PageHeader, Select } from '@/components/ui/primitives';
import { formatINR } from '@/utils/format';

function BarcodeSvg({ value }: { value: string }) {
  const bars = useMemo(() => {
    const out: { x: number; w: number }[] = [];
    let x = 8;
    // Start guard
    [2, 1, 1, 2].forEach((w, idx) => {
      if (idx % 2 === 0) out.push({ x, w });
      x += w;
    });
    x += 1;
    // Deterministic per-character bar pattern
    for (let i = 0; i < value.length; i++) {
      const code = value.charCodeAt(i);
      const pattern = [
        ((code >> 0) & 1) + 1,
        ((code >> 1) & 1) + 1,
        ((code >> 2) & 1) + 1,
        ((code >> 3) & 1) + 1,
        ((code >> 4) & 1) + 1,
        ((code >> 5) & 1) + 1,
      ];
      pattern.forEach((w, idx) => {
        if (idx % 2 === 0) out.push({ x, w });
        x += w;
      });
    }
    // Stop guard
    [2, 1, 2].forEach((w, idx) => {
      if (idx % 2 === 0) out.push({ x, w });
      x += w;
    });
    return { items: out, width: x + 8 };
  }, [value]);

  return (
    <svg
      viewBox={`0 0 ${bars.width} 56`}
      className="w-full max-w-[240px] h-14 mx-auto"
      role="img"
      aria-label={`Barcode ${value}`}
    >
      <rect x="0" y="0" width={bars.width} height="56" fill="#FFFFFF" />
      {bars.items.map((b, i) => (
        <rect key={i} x={b.x} y={4} width={b.w} height={36} fill="#111111" />
      ))}
      <text
        x={bars.width / 2}
        y={52}
        textAnchor="middle"
        fontSize="9"
        fontFamily="monospace"
        fill="#111111"
      >
        {value}
      </text>
    </svg>
  );
}

export function BarcodesPage() {
  const products = useLiveQuery(() => db.products.toArray(), []) ?? [];
  const variants = useLiveQuery(() => db.variants.toArray(), []) ?? [];
  const [selectedId, setSelectedId] = useState<string>('all');

  const labelItems = (selectedId === 'all' ? variants.slice(0, 12) : variants.filter((v) => v.id === selectedId)).map((v) => ({
    v,
    p: products.find((x) => x.id === v.productId),
  }));

  return (
    <div>
      <PageHeader
        title="Barcode & Label Printing"
        description="Generate printable furniture SKU labels (acquisition cost excluded by default)."
        actions={
          <Button size="sm" onClick={() => window.print()}>
            <Printer className="h-3.5 w-3.5" /> Print Labels
          </Button>
        }
      />

      <Card className="p-3.5 mb-4 flex flex-col sm:flex-row sm:items-center gap-3 no-print">
        <span className="text-[13px] font-medium">Label Selection:</span>
        <Select value={selectedId} onChange={(e) => setSelectedId(e.target.value)} className="sm:w-80">
          <option value="all">First 12 Furniture Variants (Batch)</option>
          {variants.map((v) => (
            <option key={v.id} value={v.id}>{v.sku} — {v.name}</option>
          ))}
        </Select>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {labelItems.map(({ v, p }) => (
          <Card key={v.id} className="p-4 flex flex-col items-center text-center border-dashed border-2">
            <div className="text-[11px] font-bold tracking-widest uppercase text-[#465642] dark:text-[#A7BE96]">LEO Furniture</div>
            <div className="font-heading text-[14px] font-semibold mt-0.5">{p?.name ?? 'Furniture Item'}</div>
            <div className="text-[11.5px] text-[var(--text-muted)]">{v.name} · {v.sku}</div>
            <div className="my-2 bg-white p-1.5 rounded w-full">
              <BarcodeSvg value={v.barcode || v.sku} />
            </div>
            <div className="font-heading font-bold text-[15px] tabular-nums">{formatINR(v.sellingPricePaise)}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}
