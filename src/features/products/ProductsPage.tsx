import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { type ColumnDef } from '@tanstack/react-table';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '@/database/db';
import { FURNITURE_IMAGES } from '@/config/defaults';
import { Button, Input, Label, Modal, PageHeader, Select, StatusBadge } from '@/components/ui/primitives';
import { DataTable } from '@/components/tables/DataTable';
import { formatINR, generateId, rupeesToPaise } from '@/utils/format';
import { FurnitureProduct } from '@/types';

export function ProductsPage() {
  const products = useLiveQuery(() => db.products.toArray(), []) ?? [];
  const variants = useLiveQuery(() => db.variants.toArray(), []) ?? [];
  const categories = useLiveQuery(() => db.categories.toArray(), []) ?? [];
  const [open, setOpen] = useState(false);

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [categoryId, setCategoryId] = useState('cat-sofas');
  const [woodType, setWoodType] = useState('Teak Wood');
  const [finish, setFinish] = useState('Walnut Polish');
  const [costRs, setCostRs] = useState('22000');
  const [priceRs, setPriceRs] = useState('36500');
  const [openingQty, setOpeningQty] = useState('5');

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error('Product name is required.');
      return;
    }
    const now = new Date().toISOString();
    const pid = generateId('prod');
    const finalSku = sku.trim() || `LEO-PRD-${Math.floor(1000 + Math.random() * 9000)}`;
    const cat = categories.find((c) => c.id === categoryId);

    await db.transaction('rw', [db.products, db.variants], async () => {
      await db.products.add({
        id: pid, sku: finalSku, barcode: `890${Date.now().toString().slice(-9)}`,
        name: name.trim(), categoryId, subCategoryName: cat?.name ?? 'Furniture',
        collection: 'Heritage Craft', manufacturer: 'LEO Woodcraft Studio',
        productType: 'Ready-Made', description: `${name.trim()} in ${woodType} (${finish}).`,
        widthMm: 1800, heightMm: 850, depthMm: 800, weightKg: 42,
        primaryMaterial: woodType, secondaryMaterial: 'Hardware', woodType,
        upholstery: finish, finish, colour: finish,
        purchaseCostPaise: rupeesToPaise(Number(costRs) || 0),
        sellingPricePaise: rupeesToPaise(Number(priceRs) || 0),
        mrpPaise: rupeesToPaise(Math.round((Number(priceRs) || 0) * 1.15)),
        taxPercent: 18, warrantyMonths: 24, installationRequired: true, deliveryRequired: true,
        branchId: 'br-erode', warehouseId: 'wh-erode-main', reorderLevel: 2,
        imageUrl: FURNITURE_IMAGES.sofa, status: 'Active', createdAt: now, updatedAt: now,
      });
      await db.variants.add({
        id: generateId('var'), productId: pid, sku: `${finalSku}-V1`,
        barcode: `890${Date.now().toString().slice(-9)}1`, name: finish,
        attributes: { finish, woodType }, widthMm: 1800, heightMm: 850, depthMm: 800,
        purchaseCostPaise: rupeesToPaise(Number(costRs) || 0),
        sellingPricePaise: rupeesToPaise(Number(priceRs) || 0),
        stockQty: Math.max(0, Number(openingQty) || 0), reservedQty: 0, damagedQty: 0, inTransitQty: 0,
        reorderLevel: 2, warehouseId: 'wh-erode-main', active: true, createdAt: now, updatedAt: now,
      });
    });
    toast.success(`Added ${name.trim()} (${finalSku})`);
    setOpen(false);
    setName('');
    setSku('');
  };

  const columns: ColumnDef<FurnitureProduct>[] = [
    {
      header: 'Product',
      accessorKey: 'name',
      cell: ({ row }) => (
        <div className="flex items-center gap-2.5">
          <img src={row.original.imageUrl} alt={row.original.name} className="h-9 w-12 rounded object-cover shrink-0 bg-[var(--bg-surface)]" />
          <div>
            <div className="font-medium">{row.original.name}</div>
            <div className="text-[11px] text-[var(--text-muted)]">{row.original.sku}</div>
          </div>
        </div>
      ),
    },
    { header: 'Category', accessorKey: 'subCategoryName' },
    { header: 'Material', accessorKey: 'woodType' },
    {
      header: 'Variants',
      id: 'varCount',
      cell: ({ row }) => variants.filter((v) => v.productId === row.original.id).length,
    },
    {
      header: 'Cost',
      accessorKey: 'purchaseCostPaise',
      cell: ({ row }) => <span className="tabular-nums text-[var(--text-secondary)]">{formatINR(row.original.purchaseCostPaise)}</span>,
    },
    {
      header: 'Selling Price',
      accessorKey: 'sellingPricePaise',
      cell: ({ row }) => <span className="tabular-nums font-semibold">{formatINR(row.original.sellingPricePaise)}</span>,
    },
    {
      header: 'Avail Stock',
      id: 'avail',
      cell: ({ row }) => {
        const avail = variants.filter((v) => v.productId === row.original.id).reduce((s, v) => s + Math.max(0, v.stockQty - v.reservedQty), 0);
        return <span className="tabular-nums font-medium">{avail}</span>;
      },
    },
    { header: 'Status', accessorKey: 'status', cell: ({ row }) => <StatusBadge status={row.original.status} /> },
  ];

  return (
    <div>
      <PageHeader
        title="Furniture Products"
        description="Master register of ready-made, made-to-order, and configurable furniture products."
        actions={
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> Add Product
          </Button>
        }
      />

      <DataTable
        data={products}
        columns={columns}
        searchPlaceholder="Search product name, SKU, material..."
        exportFilename="LEO-Furniture-Products"
        exportHeaders={['SKU', 'Name', 'Category', 'Material', 'Cost', 'Selling Price', 'Status']}
        exportRow={(p) => [p.sku, p.name, p.subCategoryName, p.woodType, p.purchaseCostPaise / 100, p.sellingPricePaise / 100, p.status]}
      />

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add Furniture Product"
        description="Creates a product master record along with its opening variant stock."
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save Product</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="sm:col-span-2">
            <Label>Product Name *</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Heritage Teak Lounge Sofa" />
          </div>
          <div>
            <Label>SKU (optional auto-generated)</Label>
            <Input value={sku} onChange={(e) => setSku(e.target.value)} placeholder="LEO-SOF-0025" />
          </div>
          <div>
            <Label>Category</Label>
            <Select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              {categories.filter((c) => c.parentId !== null).map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Primary Material / Wood</Label>
            <Input value={woodType} onChange={(e) => setWoodType(e.target.value)} />
          </div>
          <div>
            <Label>Surface Finish</Label>
            <Input value={finish} onChange={(e) => setFinish(e.target.value)} />
          </div>
          <div>
            <Label>Purchase Cost (₹)</Label>
            <Input type="number" value={costRs} onChange={(e) => setCostRs(e.target.value)} />
          </div>
          <div>
            <Label>Selling Price (₹)</Label>
            <Input type="number" value={priceRs} onChange={(e) => setPriceRs(e.target.value)} />
          </div>
          <div>
            <Label>Opening Stock Qty</Label>
            <Input type="number" value={openingQty} onChange={(e) => setOpeningQty(e.target.value)} />
          </div>
        </div>
      </Modal>
    </div>
  );
}
