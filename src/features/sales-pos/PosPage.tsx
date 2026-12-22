import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Minus, Plus, Search, ShoppingCart, Trash2, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { db, logActivity } from '@/database/db';
import { useAppStore } from '@/stores/appStore';
import { getRoleById } from '@/config/roles';
import { calculateDocumentTotals } from '@/domain/pricing';
import { assertNonNegativeStock } from '@/domain/inventory';
import { Button, Card, Input, Label, PageHeader, Select } from '@/components/ui/primitives';
import { formatINR, generateId, rupeesToPaise } from '@/utils/format';
import { DocumentLine, PaymentMode } from '@/types';

interface CartItem {
  variantId: string;
  productId: string;
  sku: string;
  name: string;
  specification: string;
  qty: number;
  maxStock: number;
  unitPricePaise: number;
  purchaseCostPaise: number;
  discountPercent: number;
  taxPercent: number;
}

export function PosPage() {
  const { activeRoleId, activeBranchId } = useAppStore();
  const role = getRoleById(activeRoleId);

  const products = useLiveQuery(() => db.products.toArray(), []) ?? [];
  const variants = useLiveQuery(() => db.variants.toArray(), []) ?? [];
  const customers = useLiveQuery(() => db.customers.toArray(), []) ?? [];
  const settings = useLiveQuery(() => db.settings.get('default'));

  const [query, setQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerId, setCustomerId] = useState<string>('walkin');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('UPI');
  const [fulfilment, setFulfilment] = useState<'Immediate Handover' | 'Delivery' | 'Delivery & Installation'>('Delivery');
  const [paidNowRupees, setPaidNowRupees] = useState<string>('');
  const [processing, setProcessing] = useState(false);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return variants
      .map((v) => ({ v, p: products.find((x) => x.id === v.productId) }))
      .filter((x) => x.p)
      .filter(({ v, p }) => {
        if (!q) return true;
        return (
          p!.name.toLowerCase().includes(q) ||
          v.sku.toLowerCase().includes(q) ||
          v.barcode.includes(q) ||
          v.name.toLowerCase().includes(q)
        );
      });
  }, [variants, products, query]);

  const addToCart = (variantId: string) => {
    const v = variants.find((x) => x.id === variantId);
    const p = v ? products.find((x) => x.id === v.productId) : undefined;
    if (!v || !p) return;
    const avail = Math.max(0, v.stockQty - v.reservedQty);
    if (avail <= 0) {
      toast.error('Out of available stock for this variant.');
      return;
    }
    setCart((prev) => {
      const existing = prev.find((c) => c.variantId === variantId);
      if (existing) {
        if (existing.qty >= avail) {
          toast.warning(`Maximum available quantity is ${avail}.`);
          return prev;
        }
        return prev.map((c) => (c.variantId === variantId ? { ...c, qty: c.qty + 1 } : c));
      }
      return [
        ...prev,
        {
          variantId: v.id,
          productId: p.id,
          sku: v.sku,
          name: p.name,
          specification: v.name,
          qty: 1,
          maxStock: avail,
          unitPricePaise: v.sellingPricePaise,
          purchaseCostPaise: v.purchaseCostPaise,
          discountPercent: 0,
          taxPercent: settings?.defaultTaxPercent ?? 18,
        },
      ];
    });
  };

  const deliveryCharge = fulfilment === 'Immediate Handover' ? 0 : (settings?.defaultDeliveryChargePaise ?? 75000);
  const installationCharge = fulfilment === 'Delivery & Installation' ? (settings?.defaultInstallationChargePaise ?? 120000) : 0;

  const totals = useMemo(
    () => calculateDocumentTotals(cart, deliveryCharge, installationCharge, 0, settings?.taxInclusive ?? false),
    [cart, deliveryCharge, installationCharge, settings]
  );

  const paidPaise = paidNowRupees === '' ? totals.totalPaise : Math.min(totals.totalPaise, Math.max(0, rupeesToPaise(Number(paidNowRupees))));
  const balancePaise = Math.max(0, totals.totalPaise - paidPaise);

  const handleCheckout = async () => {
    if (cart.length === 0) {
      toast.error('Add at least one furniture item to the sale.');
      return;
    }
    setProcessing(true);
    try {
      const branchId = activeBranchId === 'all' ? 'br-erode' : activeBranchId;
      const cust = customerId === 'walkin' ? null : customers.find((c) => c.id === customerId);
      const custName = cust?.name ?? 'Walk-in Customer';
      const now = new Date().toISOString();
      const invCount = await db.invoices.count();
      const invNo = `LEO-INV-${1001 + invCount}`;
      const invId = generateId('inv');

      const lines: DocumentLine[] = cart.map((c) => ({
        id: generateId('ln'),
        itemType: 'variant',
        productId: c.productId,
        variantId: c.variantId,
        sku: c.sku,
        name: c.name,
        specification: c.specification,
        qty: c.qty,
        unitPricePaise: c.unitPricePaise,
        discountPercent: c.discountPercent,
        taxPercent: c.taxPercent,
        lineTotalPaise: Math.round(c.qty * c.unitPricePaise * (1 - c.discountPercent / 100) * (1 + c.taxPercent / 100)),
      }));

      const cogsPaise = cart.reduce((s, c) => s + c.qty * c.purchaseCostPaise, 0);

      await db.transaction('rw', [db.variants, db.invoices, db.payments, db.stockMovements], async () => {
        for (const c of cart) {
          const fresh = await db.variants.get(c.variantId);
          if (!fresh) throw new Error(`Variant not found: ${c.sku}`);
          if (fulfilment === 'Immediate Handover') {
            const nextStock = assertNonNegativeStock(fresh.stockQty - fresh.reservedQty, -c.qty, c.name);
            await db.variants.update(c.variantId, { stockQty: fresh.stockQty - c.qty, updatedAt: now });
            await db.stockMovements.add({
              id: generateId('mov'),
              movementNo: `MOV-${Date.now().toString().slice(-6)}`,
              date: now,
              itemType: 'variant',
              itemId: c.variantId,
              itemName: `${c.name} (${c.specification})`,
              skuOrCode: c.sku,
              qty: -c.qty,
              unit: 'pcs',
              fromLocation: fresh.warehouseId,
              toLocation: 'Customer Handover',
              movementType: 'Immediate Showroom Sale',
              referenceDoc: invNo,
              performedBy: role.userName,
              branchId,
              notes: `POS immediate sale (${nextStock} left available)`,
              createdAt: now,
              updatedAt: now,
            });
          } else {
            // Reserve stock for delivery (avoid double deduction before dispatch)
            assertNonNegativeStock(fresh.stockQty - fresh.reservedQty, -c.qty, c.name);
            await db.variants.update(c.variantId, { reservedQty: fresh.reservedQty + c.qty, updatedAt: now });
            await db.stockMovements.add({
              id: generateId('mov'),
              movementNo: `MOV-${Date.now().toString().slice(-6)}`,
              date: now,
              itemType: 'variant',
              itemId: c.variantId,
              itemName: `${c.name} (${c.specification})`,
              skuOrCode: c.sku,
              qty: c.qty,
              unit: 'pcs',
              fromLocation: fresh.warehouseId,
              toLocation: 'Reserved Allocation',
              movementType: 'Reservation',
              referenceDoc: invNo,
              performedBy: role.userName,
              branchId,
              notes: 'Allocated for scheduled delivery.',
              createdAt: now,
              updatedAt: now,
            });
          }
        }

        await db.invoices.add({
          id: invId,
          invoiceNo: invNo,
          customerId: cust?.id ?? 'walkin',
          customerName: custName,
          branchId,
          warehouseId: 'wh-erode-main',
          date: now,
          dueDate: now,
          lines,
          subtotalPaise: totals.subtotalPaise,
          discountPaise: totals.discountPaise,
          deliveryChargePaise: deliveryCharge,
          installationChargePaise: installationCharge,
          taxPaise: totals.taxPaise,
          roundingPaise: totals.roundingPaise,
          totalPaise: totals.totalPaise,
          costOfGoodsPaise: cogsPaise,
          amountPaidPaise: paidPaise,
          advanceAllocatedPaise: 0,
          returnAdjustedPaise: 0,
          status: paidPaise >= totals.totalPaise ? 'Paid' : paidPaise > 0 ? 'Partially Paid' : 'Finalised',
          fulfilmentType: fulfilment,
          isCustomOrderInvoice: false,
          notes: 'Created via Showroom POS (Demonstration — not a valid tax invoice).',
          createdAt: now,
          updatedAt: now,
        });

        if (paidPaise > 0) {
          await db.payments.add({
            id: generateId('pay'),
            receiptNo: `LEO-RCP-${Date.now().toString().slice(-5)}`,
            type: 'customer_payment',
            partyId: cust?.id ?? 'walkin',
            partyName: custName,
            invoiceId: invId,
            invoiceNo: invNo,
            branchId,
            date: now,
            amountPaise: paidPaise,
            mode: paymentMode,
            reference: `POS-${Date.now().toString().slice(-6)}`,
            notes: 'POS checkout payment (demo).',
            createdAt: now,
            updatedAt: now,
          });
        }
      });

      await logActivity(role.userName, role.name, 'Finalised POS Sale', 'Showroom POS', invNo, branchId, `Total ${formatINR(totals.totalPaise)}`);
      toast.success(`Invoice ${invNo} finalised! (${fulfilment === 'Immediate Handover' ? 'Stock issued' : 'Stock reserved for delivery'})`);
      setCart([]);
      setPaidNowRupees('');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Checkout failed.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Showroom POS"
        description="Search furniture by name, SKU, or barcode scanner input. Stock is reserved for deliveries and deducted immediately for handovers."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Product Selection */}
        <div className="lg:col-span-2 space-y-3">
          <Card className="p-3">
            <div className="relative">
              <Search className="h-4 w-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Scan barcode or search furniture name / SKU..."
                className="pl-9"
              />
            </div>
          </Card>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 max-h-[65vh] overflow-y-auto scrollbar-thin pr-1">
            {items.slice(0, 24).map(({ v, p }) => {
              const avail = Math.max(0, v.stockQty - v.reservedQty);
              return (
                <Card
                  key={v.id}
                  onClick={() => addToCart(v.id)}
                  className="p-3 cursor-pointer hover:border-[#465642] transition-all flex gap-3 items-center"
                >
                  <img src={p!.imageUrl} alt={p!.name} className="h-16 w-16 rounded-lg object-cover shrink-0 bg-[var(--bg-surface)]" />
                  <div className="min-w-0 flex-1">
                    <div className="text-[12.5px] font-semibold truncate">{p!.name}</div>
                    <div className="text-[11px] text-[var(--text-muted)] truncate">{v.name}</div>
                    <div className="flex items-center justify-between mt-1.5">
                      <span className="font-heading font-bold text-[13px] tabular-nums text-[#465642] dark:text-[#A7BE96]">
                        {formatINR(v.sellingPricePaise)}
                      </span>
                      <span className={`text-[10.5px] font-medium ${avail > 0 ? 'text-[#24734D]' : 'text-[#BC4545]'}`}>
                        {avail} avail
                      </span>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Cart & Checkout */}
        <Card className="p-4 flex flex-col gap-3 h-fit sticky top-20">
          <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-2.5">
            <h2 className="font-heading text-[15px] font-semibold flex items-center gap-2">
              <ShoppingCart className="h-4 w-4 text-[#465642] dark:text-[#A7BE96]" />
              Sales Cart ({cart.length})
            </h2>
            {cart.length > 0 && (
              <button onClick={() => setCart([])} className="text-[11.5px] text-[#BC4545] hover:underline cursor-pointer">
                Clear
              </button>
            )}
          </div>

          <div className="space-y-2 max-h-[220px] overflow-y-auto scrollbar-thin">
            {cart.length === 0 ? (
              <p className="text-[12.5px] text-[var(--text-muted)] py-6 text-center">Click any furniture variant to add it to the cart.</p>
            ) : (
              cart.map((c) => (
                <div key={c.variantId} className="p-2.5 rounded-lg bg-[var(--bg-surface)]/65 flex flex-col gap-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-medium truncate">{c.name}</div>
                      <div className="text-[11px] text-[var(--text-muted)]">{c.specification}</div>
                    </div>
                    <button onClick={() => setCart((p) => p.filter((x) => x.variantId !== c.variantId))} className="text-[#BC4545] p-1 cursor-pointer">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setCart((p) => p.map((x) => (x.variantId === c.variantId ? { ...x, qty: Math.max(1, x.qty - 1) } : x)))}
                        className="h-6 w-6 rounded border border-[var(--border-color)] flex items-center justify-center bg-[var(--bg-card)] cursor-pointer"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="text-[12.5px] font-semibold w-5 text-center tabular-nums">{c.qty}</span>
                      <button
                        onClick={() =>
                          setCart((p) =>
                            p.map((x) => (x.variantId === c.variantId ? { ...x, qty: Math.min(x.maxStock, x.qty + 1) } : x))
                          )
                        }
                        className="h-6 w-6 rounded border border-[var(--border-color)] flex items-center justify-center bg-[var(--bg-card)] cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <span className="font-semibold text-[12.5px] tabular-nums">{formatINR(c.qty * c.unitPricePaise)}</span>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="space-y-2.5 pt-2 border-t border-[var(--border-color)]">
            <div>
              <Label>Customer</Label>
              <Select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                <option value="walkin">Walk-in Showroom Customer</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} ({c.city})</option>
                ))}
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label>Fulfilment</Label>
                <Select value={fulfilment} onChange={(e) => setFulfilment(e.target.value as typeof fulfilment)}>
                  <option value="Immediate Handover">Handover</option>
                  <option value="Delivery">Delivery</option>
                  <option value="Delivery & Installation">Delivery + Install</option>
                </Select>
              </div>
              <div>
                <Label>Payment Mode</Label>
                <Select value={paymentMode} onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}>
                  {(['UPI', 'Cash', 'Credit Card', 'Debit Card', 'Bank Transfer', 'Cheque'] as PaymentMode[]).map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </Select>
              </div>
            </div>
            <div>
              <Label>Amount Paid Now (₹) — blank = full amount</Label>
              <Input
                type="number"
                value={paidNowRupees}
                onChange={(e) => setPaidNowRupees(e.target.value)}
                placeholder={String(Math.round(totals.totalPaise / 100))}
              />
            </div>
          </div>

          <div className="space-y-1.5 text-[12.5px] pt-2 border-t border-[var(--border-color)] tabular-nums">
            <div className="flex justify-between"><span className="text-[var(--text-secondary)]">Subtotal</span><span>{formatINR(totals.subtotalPaise)}</span></div>
            <div className="flex justify-between"><span className="text-[var(--text-secondary)]">Delivery & Installation</span><span>{formatINR(deliveryCharge + installationCharge)}</span></div>
            <div className="flex justify-between"><span className="text-[var(--text-secondary)]">Demo Tax ({settings?.defaultTaxPercent ?? 18}%)</span><span>{formatINR(totals.taxPaise)}</span></div>
            <div className="flex justify-between font-heading text-[16px] font-bold pt-1.5 border-t border-[var(--border-color)]">
              <span>Total Payable</span>
              <span className="text-[#465642] dark:text-[#A7BE96]">{formatINR(totals.totalPaise)}</span>
            </div>
            {balancePaise > 0 && (
              <div className="flex justify-between text-[12px] text-[#BC4545]">
                <span>Balance Due</span>
                <span>{formatINR(balancePaise)}</span>
              </div>
            )}
          </div>

          <Button size="lg" className="w-full" disabled={processing || cart.length === 0} onClick={handleCheckout}>
            <CheckCircle2 className="h-4 w-4" />
            {processing ? 'Finalising...' : 'Finalise Sale & Generate Invoice'}
          </Button>
          <p className="text-[10.5px] text-center text-[var(--text-muted)]">DEMONSTRATION — NOT A VALID TAX INVOICE</p>
        </Card>
      </div>
    </div>
  );
}
