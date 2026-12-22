import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight, Package, Users, FileText, Hammer, Compass } from 'lucide-react';
import { ALL_NAV_ITEMS } from '@/config/navigation';
import { db } from '@/database/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { useAppStore } from '@/stores/appStore';

interface SearchResult {
  id: string;
  label: string;
  subtitle: string;
  group: string;
  route: string;
  icon: React.ReactNode;
}

export function CommandPalette() {
  const { commandOpen, setCommandOpen } = useAppStore();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const products = useLiveQuery(() => db.products.toArray(), []) ?? [];
  const customers = useLiveQuery(() => db.customers.toArray(), []) ?? [];
  const invoices = useLiveQuery(() => db.invoices.toArray(), []) ?? [];
  const customOrders = useLiveQuery(() => db.customOrders.toArray(), []) ?? [];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen(!commandOpen);
      } else if (e.key === 'Escape' && commandOpen) {
        setCommandOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [commandOpen, setCommandOpen]);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    const pages: SearchResult[] = ALL_NAV_ITEMS.filter(
      (n) => !q || n.title.toLowerCase().includes(q) || n.group.toLowerCase().includes(q)
    )
      .slice(0, q ? 8 : 6)
      .map((n) => ({
        id: `page-${n.path}`,
        label: n.title,
        subtitle: n.group,
        group: 'Pages',
        route: n.path,
        icon: <Compass className="h-4 w-4 text-[#465642] dark:text-[#A7BE96]" />,
      }));

    if (!q) return pages;

    const prodHits: SearchResult[] = products
      .filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.barcode.includes(q))
      .slice(0, 5)
      .map((p) => ({
        id: p.id,
        label: p.name,
        subtitle: `${p.sku} • ${p.primaryMaterial}`,
        group: 'Furniture Products',
        route: '/products',
        icon: <Package className="h-4 w-4 text-[#795B43]" />,
      }));

    const custHits: SearchResult[] = customers
      .filter((c) => c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q) || c.city.toLowerCase().includes(q))
      .slice(0, 4)
      .map((c) => ({
        id: c.id,
        label: c.name,
        subtitle: `${c.code} • ${c.city}`,
        group: 'Customers',
        route: '/customers',
        icon: <Users className="h-4 w-4 text-[#326DAB]" />,
      }));

    const invHits: SearchResult[] = invoices
      .filter((i) => i.invoiceNo.toLowerCase().includes(q) || i.customerName.toLowerCase().includes(q))
      .slice(0, 4)
      .map((i) => ({
        id: i.id,
        label: i.invoiceNo,
        subtitle: `${i.customerName} • ${i.status}`,
        group: 'Invoices',
        route: '/invoices',
        icon: <FileText className="h-4 w-4 text-[#24734D]" />,
      }));

    const coHits: SearchResult[] = customOrders
      .filter((c) => c.orderNo.toLowerCase().includes(q) || c.furnitureType.toLowerCase().includes(q) || c.customerName.toLowerCase().includes(q))
      .slice(0, 4)
      .map((c) => ({
        id: c.id,
        label: `${c.orderNo} — ${c.furnitureType}`,
        subtitle: `${c.customerName} • ${c.stage}`,
        group: 'Custom Orders',
        route: '/custom-orders',
        icon: <Hammer className="h-4 w-4 text-[#8262A6]" />,
      }));

    return [...pages, ...prodHits, ...custHits, ...invHits, ...coHits];
  }, [query, products, customers, invoices, customOrders]);

  if (!commandOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-start justify-center pt-[12vh] px-4"
      onClick={() => setCommandOpen(false)}
    >
      <div
        className="card-surface w-full max-w-xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[var(--border-color)]">
          <Search className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products, SKU, customers, invoices, custom orders, pages..."
            className="flex-1 bg-transparent text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
          />
          <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-surface)] text-[var(--text-muted)] border border-[var(--border-color)]">
            ESC
          </kbd>
        </div>
        <div className="max-h-[55vh] overflow-y-auto scrollbar-thin p-2">
          {results.length === 0 ? (
            <div className="py-8 text-center text-[13px] text-[var(--text-muted)]">
              No matching records found for “{query}”.
            </div>
          ) : (
            results.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  navigate(item.route);
                  setCommandOpen(false);
                  setQuery('');
                }}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left hover:bg-[var(--bg-surface)] transition-colors group cursor-pointer"
              >
                <div className="h-8 w-8 rounded-md bg-[var(--bg-surface)] flex items-center justify-center shrink-0">
                  {item.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-medium text-[var(--text-primary)] truncate">{item.label}</div>
                  <div className="text-[11.5px] text-[var(--text-muted)] truncate">
                    {item.group} · {item.subtitle}
                  </div>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)] opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
