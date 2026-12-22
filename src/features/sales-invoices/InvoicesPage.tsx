import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { type ColumnDef } from '@tanstack/react-table';
import { Printer, Eye } from 'lucide-react';
import { db } from '@/database/db';
import { BRAND } from '@/config/brand';
import { BrandLogo } from '@/components/branding/BrandLogo';
import { DeveloperCredit } from '@/components/branding/DeveloperCredit';
import { Button, Modal, PageHeader, StatusBadge } from '@/components/ui/primitives';
import { DataTable } from '@/components/tables/DataTable';
import { formatDate, formatINR } from '@/utils/format';
import { SalesInvoice } from '@/types';

export function InvoicesPage() {
  const invoices = useLiveQuery(() => db.invoices.toArray(), []) ?? [];
  const [selected, setSelected] = useState<SalesInvoice | null>(null);

  const columns: ColumnDef<SalesInvoice>[] = [
    { header: 'Invoice No', accessorKey: 'invoiceNo', cell: ({ row }) => <span className="font-semibold tabular-nums">{row.original.invoiceNo}</span> },
    { header: 'Date', accessorKey: 'date', cell: ({ row }) => formatDate(row.original.date) },
    { header: 'Customer', accessorKey: 'customerName' },
    { header: 'Fulfilment', accessorKey: 'fulfilmentType' },
    { header: 'Total', accessorKey: 'totalPaise', cell: ({ row }) => <span className="tabular-nums font-semibold">{formatINR(row.original.totalPaise)}</span> },
    { header: 'Paid', accessorKey: 'amountPaidPaise', cell: ({ row }) => <span className="tabular-nums text-[#24734D]">{formatINR(row.original.amountPaidPaise)}</span> },
    {
      header: 'Balance',
      id: 'balance',
      cell: ({ row }) => {
        const bal = Math.max(0, row.original.totalPaise - row.original.amountPaidPaise - row.original.advanceAllocatedPaise - row.original.returnAdjustedPaise);
        return <span className={`tabular-nums ${bal > 0 ? 'text-[#BC4545] font-medium' : 'text-[var(--text-muted)]'}`}>{formatINR(bal)}</span>;
      },
    },
    { header: 'Status', accessorKey: 'status', cell: ({ row }) => <StatusBadge status={row.original.status} /> },
    {
      header: 'Actions',
      id: 'actions',
      cell: ({ row }) => (
        <Button variant="outline" size="xs" onClick={() => setSelected(row.original)}>
          <Eye className="h-3.5 w-3.5" /> View
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Sales Invoices"
        description="Finalised showroom & custom order invoices with printable demonstration layout."
      />
      <DataTable
        data={invoices}
        columns={columns}
        searchPlaceholder="Search invoice number or customer..."
        exportFilename="LEO-Sales-Invoices"
        exportHeaders={['Invoice No', 'Date', 'Customer', 'Total', 'Paid', 'Status']}
        exportRow={(i) => [i.invoiceNo, formatDate(i.date), i.customerName, i.totalPaise / 100, i.amountPaidPaise / 100, i.status]}
      />

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={`Invoice ${selected?.invoiceNo ?? ''}`}
        description={BRAND.demoBanner}
        maxWidth="max-w-3xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setSelected(null)}>Close</Button>
            <Button onClick={() => window.print()}>
              <Printer className="h-3.5 w-3.5" /> Print A4
            </Button>
          </>
        }
      >
        {selected && (
          <div className="space-y-4 text-[13px]">
            <div className="flex items-start justify-between border-b border-[var(--border-color)] pb-4">
              <BrandLogo size="md" showText darkText />
              <div className="text-right">
                <div className="font-heading font-bold text-[18px]">{selected.invoiceNo}</div>
                <div className="text-[11px] font-semibold text-[#BC4545] mt-0.5">{BRAND.demoBanner}</div>
                <div className="text-[12px] text-[var(--text-muted)]">Date: {formatDate(selected.date)}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-[11px] uppercase text-[var(--text-muted)]">Billed To</div>
                <div className="font-semibold mt-0.5">{selected.customerName}</div>
                <div className="text-[12px] text-[var(--text-secondary)]">Fulfilment: {selected.fulfilmentType}</div>
              </div>
              <div className="text-right">
                <div className="text-[11px] uppercase text-[var(--text-muted)]">Payment Status</div>
                <div className="mt-1"><StatusBadge status={selected.status} /></div>
              </div>
            </div>

            <table className="w-full text-left border border-[var(--border-color)] rounded-lg overflow-hidden">
              <thead className="bg-[var(--bg-surface)] text-[11px] uppercase">
                <tr>
                  <th className="p-2.5">Item & Spec</th>
                  <th className="p-2.5 text-right">Qty</th>
                  <th className="p-2.5 text-right">Unit Price</th>
                  <th className="p-2.5 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)]">
                {selected.lines.map((l) => (
                  <tr key={l.id}>
                    <td className="p-2.5">
                      <div className="font-medium">{l.name}</div>
                      <div className="text-[11px] text-[var(--text-muted)]">{l.sku} · {l.specification}</div>
                    </td>
                    <td className="p-2.5 text-right tabular-nums">{l.qty}</td>
                    <td className="p-2.5 text-right tabular-nums">{formatINR(l.unitPricePaise)}</td>
                    <td className="p-2.5 text-right tabular-nums font-medium">{formatINR(l.lineTotalPaise)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="ml-auto max-w-xs space-y-1.5 tabular-nums">
              <div className="flex justify-between"><span className="text-[var(--text-secondary)]">Subtotal</span><span>{formatINR(selected.subtotalPaise)}</span></div>
              <div className="flex justify-between"><span className="text-[var(--text-secondary)]">Discount</span><span>-{formatINR(selected.discountPaise)}</span></div>
              <div className="flex justify-between"><span className="text-[var(--text-secondary)]">Delivery & Installation</span><span>{formatINR(selected.deliveryChargePaise + selected.installationChargePaise)}</span></div>
              <div className="flex justify-between"><span className="text-[var(--text-secondary)]">Demo Tax</span><span>{formatINR(selected.taxPaise)}</span></div>
              <div className="flex justify-between font-heading font-bold text-[15px] pt-2 border-t border-[var(--border-color)]">
                <span>Grand Total</span><span>{formatINR(selected.totalPaise)}</span>
              </div>
              <div className="flex justify-between text-[#24734D]"><span>Amount Paid</span><span>{formatINR(selected.amountPaidPaise)}</span></div>
            </div>

            <div className="pt-3 border-t border-[var(--border-color)] flex items-center justify-between text-[11px] text-[var(--text-muted)]">
              <span>{BRAND.demoBanner}</span>
              <DeveloperCredit />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
