import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { Grid3X3, List, Search, ShoppingCart, Eye } from 'lucide-react';
import { db } from '@/database/db';
import { Button, Card, Input, Modal, PageHeader, Select, StatusBadge } from '@/components/ui/primitives';
import { formatDimensions, formatINR } from '@/utils/format';
import { FurnitureProduct } from '@/types';

export function CataloguePage() {
  const navigate = useNavigate();
  const products = useLiveQuery(() => db.products.toArray(), []) ?? [];
  const variants = useLiveQuery(() => db.variants.toArray(), []) ?? [];
  const categories = useLiveQuery(() => db.categories.toArray(), []) ?? [];

  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [selected, setSelected] = useState<FurnitureProduct | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (catFilter !== 'all' && p.categoryId !== catFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.woodType.toLowerCase().includes(q) ||
        p.finish.toLowerCase().includes(q)
      );
    });
  }, [products, query, catFilter]);

  const selectedVariants = useMemo(
    () => (selected ? variants.filter((v) => v.productId === selected.id) : []),
    [selected, variants]
  );

  return (
    <div>
      <PageHeader
        title="Furniture Catalogue"
        description="Internal showroom catalogue with specifications, variant availability, and instant billing access."
        actions={
          <div className="flex items-center gap-1.5 border border-[var(--border-color)] rounded-lg p-0.5 bg-[var(--bg-card)]">
            <Button variant={view === 'grid' ? 'primary' : 'ghost'} size="xs" onClick={() => setView('grid')}>
              <Grid3X3 className="h-3.5 w-3.5" /> Grid
            </Button>
            <Button variant={view === 'list' ? 'primary' : 'ghost'} size="xs" onClick={() => setView('list')}>
              <List className="h-3.5 w-3.5" /> List
            </Button>
          </div>
        }
      />

      <Card className="p-3.5 mb-4 flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by furniture name, SKU, wood type, finish..."
            className="pl-9"
          />
        </div>
        <Select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="sm:w-56">
          <option value="all">All Categories</option>
          {categories.filter((c) => c.parentId !== null).map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </Select>
      </Card>

      {view === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((p) => {
            const pVars = variants.filter((v) => v.productId === p.id);
            const avail = pVars.reduce((s, v) => s + Math.max(0, v.stockQty - v.reservedQty), 0);
            return (
              <Card key={p.id} className="overflow-hidden flex flex-col group hover:border-[#465642]/50 transition-all">
                <div className="aspect-[16/10] bg-[var(--bg-surface)] overflow-hidden relative">
                  <img
                    src={p.imageUrl}
                    alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  <div className="absolute top-2.5 right-2.5">
                    <StatusBadge status={avail > 0 ? 'Active' : 'Out of Stock'} />
                  </div>
                </div>
                <div className="p-3.5 flex-1 flex flex-col">
                  <div className="text-[11px] text-[var(--text-muted)] uppercase tracking-wide">
                    {p.subCategoryName} · {p.sku}
                  </div>
                  <h3 className="font-heading text-[14.5px] font-semibold mt-0.5 leading-snug">{p.name}</h3>
                  <div className="text-[12px] text-[var(--text-secondary)] mt-1">
                    {p.woodType} · {p.finish}
                  </div>
                  <div className="text-[11.5px] text-[var(--text-muted)] mt-0.5 tabular-nums">
                    {formatDimensions(p.widthMm, p.heightMm, p.depthMm)}
                  </div>
                  <div className="mt-auto pt-3 flex items-center justify-between border-t border-[var(--border-color)]/60">
                    <div>
                      <div className="font-heading text-[16px] font-bold tabular-nums text-[#465642] dark:text-[#A7BE96]">
                        {formatINR(p.sellingPricePaise)}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)] tabular-nums">{avail} avail ({pVars.length} variants)</div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="outline" size="xs" onClick={() => setSelected(p)} aria-label="View details">
                        <Eye className="h-3.5 w-3.5" />
                      </Button>
                      <Button size="xs" onClick={() => navigate('/pos')}>
                        <ShoppingCart className="h-3.5 w-3.5" /> Sell
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-color)] text-[11.5px] uppercase text-[var(--text-secondary)]">
              <tr>
                <th className="p-3">Furniture</th>
                <th className="p-3">Material & Finish</th>
                <th className="p-3">Dimensions</th>
                <th className="p-3 text-right">Available</th>
                <th className="p-3 text-right">Price</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-color)]">
              {filtered.map((p) => {
                const avail = variants.filter((v) => v.productId === p.id).reduce((s, v) => s + Math.max(0, v.stockQty - v.reservedQty), 0);
                return (
                  <tr key={p.id} className="hover:bg-[var(--bg-surface)]/50">
                    <td className="p-3 flex items-center gap-3">
                      <img src={p.imageUrl} alt={p.name} className="h-10 w-14 rounded object-cover shrink-0" />
                      <div>
                        <div className="font-medium">{p.name}</div>
                        <div className="text-[11px] text-[var(--text-muted)]">{p.sku}</div>
                      </div>
                    </td>
                    <td className="p-3 text-[var(--text-secondary)]">{p.woodType} · {p.finish}</td>
                    <td className="p-3 text-[var(--text-muted)] tabular-nums">{formatDimensions(p.widthMm, p.heightMm, p.depthMm)}</td>
                    <td className="p-3 text-right tabular-nums font-medium">{avail}</td>
                    <td className="p-3 text-right tabular-nums font-semibold text-[#465642] dark:text-[#A7BE96]">{formatINR(p.sellingPricePaise)}</td>
                    <td className="p-3 text-right">
                      <Button variant="outline" size="xs" onClick={() => setSelected(p)}>Details</Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.name ?? ''}
        description={selected ? `${selected.sku} · ${selected.collection} Collection` : undefined}
        maxWidth="max-w-3xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setSelected(null)}>Close</Button>
            <Button onClick={() => { setSelected(null); navigate('/pos'); }}>
              <ShoppingCart className="h-3.5 w-3.5" /> Open in Showroom POS
            </Button>
          </>
        }
      >
        {selected && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <img src={selected.imageUrl} alt={selected.name} className="w-full rounded-xl object-cover aspect-[4/3]" />
            <div className="space-y-3 text-[13px]">
              <p className="text-[var(--text-secondary)]">{selected.description}</p>
              <div className="grid grid-cols-2 gap-2 p-3 rounded-lg bg-[var(--bg-surface)]/70">
                <div><span className="text-[11px] text-[var(--text-muted)] block">Dimensions (W×H×D)</span><strong>{formatDimensions(selected.widthMm, selected.heightMm, selected.depthMm)}</strong></div>
                <div><span className="text-[11px] text-[var(--text-muted)] block">Material</span><strong>{selected.woodType}</strong></div>
                <div><span className="text-[11px] text-[var(--text-muted)] block">Finish</span><strong>{selected.finish}</strong></div>
                <div><span className="text-[11px] text-[var(--text-muted)] block">Warranty</span><strong>{selected.warrantyMonths} months (demo)</strong></div>
              </div>
              <div>
                <h4 className="font-heading text-[13px] font-semibold mb-2">Available Variants</h4>
                <div className="space-y-1.5">
                  {selectedVariants.map((v) => (
                    <div key={v.id} className="flex items-center justify-between p-2 rounded-lg border border-[var(--border-color)]">
                      <div>
                        <div className="font-medium text-[12.5px]">{v.name}</div>
                        <div className="text-[11px] text-[var(--text-muted)]">{v.sku}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold tabular-nums">{formatINR(v.sellingPricePaise)}</div>
                        <div className="text-[11px] text-[var(--text-muted)]">{Math.max(0, v.stockQty - v.reservedQty)} avail</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
