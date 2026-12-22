import Dexie, { Table } from 'dexie';
import {
  ActivityLog,
  AppSettings,
  BillOfMaterials,
  Branch,
  CashCounterSession,
  Category,
  Customer,
  CustomerAdvance,
  CustomerEnquiry,
  CustomOrder,
  DamageRecord,
  Delivery,
  DesignApproval,
  Expense,
  FurnitureProduct,
  GoodsReceipt,
  InstallationJob,
  MaterialFinish,
  MeasurementRecord,
  NotificationItem,
  Payment,
  ProductionOrder,
  ProductVariant,
  PurchaseInvoice,
  PurchaseOrder,
  PurchaseRequisition,
  PurchaseReturn,
  QualityInspection,
  Quotation,
  RawMaterial,
  Reservation,
  SalesInvoice,
  SalesOrder,
  SalesReturn,
  ServiceRequest,
  StaffMember,
  StockAudit,
  StockMovement,
  StockTransfer,
  Supplier,
  Vehicle,
  Warehouse,
  Warranty,
  WorkshopJob,
} from '@/types';

export class LeoFurnitureDB extends Dexie {
  settings!: Table<AppSettings, string>;
  branches!: Table<Branch, string>;
  warehouses!: Table<Warehouse, string>;
  staff!: Table<StaffMember, string>;
  categories!: Table<Category, string>;
  materials!: Table<MaterialFinish, string>;
  products!: Table<FurnitureProduct, string>;
  variants!: Table<ProductVariant, string>;
  rawMaterials!: Table<RawMaterial, string>;
  stockMovements!: Table<StockMovement, string>;
  stockTransfers!: Table<StockTransfer, string>;
  stockAudits!: Table<StockAudit, string>;
  damageRecords!: Table<DamageRecord, string>;
  customers!: Table<Customer, string>;
  enquiries!: Table<CustomerEnquiry, string>;
  quotations!: Table<Quotation, string>;
  salesOrders!: Table<SalesOrder, string>;
  invoices!: Table<SalesInvoice, string>;
  salesReturns!: Table<SalesReturn, string>;
  payments!: Table<Payment, string>;
  advances!: Table<CustomerAdvance, string>;
  reservations!: Table<Reservation, string>;
  customOrders!: Table<CustomOrder, string>;
  measurements!: Table<MeasurementRecord, string>;
  designApprovals!: Table<DesignApproval, string>;
  boms!: Table<BillOfMaterials, string>;
  productionOrders!: Table<ProductionOrder, string>;
  workshopJobs!: Table<WorkshopJob, string>;
  qualityInspections!: Table<QualityInspection, string>;
  suppliers!: Table<Supplier, string>;
  purchaseRequisitions!: Table<PurchaseRequisition, string>;
  purchaseOrders!: Table<PurchaseOrder, string>;
  goodsReceipts!: Table<GoodsReceipt, string>;
  purchaseInvoices!: Table<PurchaseInvoice, string>;
  purchaseReturns!: Table<PurchaseReturn, string>;
  vehicles!: Table<Vehicle, string>;
  deliveries!: Table<Delivery, string>;
  installations!: Table<InstallationJob, string>;
  warranties!: Table<Warranty, string>;
  serviceRequests!: Table<ServiceRequest, string>;
  expenses!: Table<Expense, string>;
  cashCounters!: Table<CashCounterSession, string>;
  notifications!: Table<NotificationItem, string>;
  activityLogs!: Table<ActivityLog, string>;

  constructor() {
    super('LeoFurnitureOMS_DB');
    this.version(1).stores({
      settings: 'id',
      branches: 'id, code, active',
      warehouses: 'id, code, branchId, type, active',
      staff: 'id, employeeId, roleId, branchId, isWorkshopStaff, active',
      categories: 'id, code, parentId, active',
      materials: 'id, code, category, active',
      products: 'id, sku, barcode, categoryId, branchId, warehouseId, status',
      variants: 'id, productId, sku, barcode, warehouseId, active',
      rawMaterials: 'id, code, category, warehouseId, active',
      stockMovements: 'id, movementNo, date, itemId, itemType, movementType, branchId',
      stockTransfers: 'id, transferNo, sourceWarehouseId, destinationWarehouseId, status',
      stockAudits: 'id, auditNo, branchId, warehouseId, status',
      damageRecords: 'id, recordNo, warehouseId, status',
      customers: 'id, code, city, type, branchId, active',
      enquiries: 'id, enquiryNo, customerId, branchId, status, isCustom',
      quotations: 'id, quotationNo, customerId, branchId, status',
      salesOrders: 'id, orderNo, customerId, branchId, status',
      invoices: 'id, invoiceNo, customerId, branchId, date, status',
      salesReturns: 'id, returnNo, invoiceId, customerId, branchId, status',
      payments: 'id, receiptNo, type, partyId, invoiceId, branchId, date',
      advances: 'id, receiptNo, customerId, branchId, date',
      reservations: 'id, reservationNo, customerId, variantId, branchId, status',
      customOrders: 'id, orderNo, customerId, branchId, stage, status',
      measurements: 'id, measurementNo, customerId, customOrderId',
      designApprovals: 'id, designNo, customOrderId, status',
      boms: 'id, bomNo, customOrderId, status',
      productionOrders: 'id, productionNo, customOrderId, stage, status',
      workshopJobs: 'id, jobNo, productionOrderId, assignedStaffId, status',
      qualityInspections: 'id, inspectionNo, customOrderId, status',
      suppliers: 'id, code, category, city, active',
      purchaseRequisitions: 'id, reqNo, status',
      purchaseOrders: 'id, poNo, supplierId, branchId, status',
      goodsReceipts: 'id, grnNo, poId, supplierId, status',
      purchaseInvoices: 'id, invoiceNo, supplierId, branchId, status',
      purchaseReturns: 'id, returnNo, supplierId, status',
      vehicles: 'id, vehicleNo, branchId, status',
      deliveries: 'id, deliveryNo, orderNo, branchId, scheduledDate, vehicleId, status',
      installations: 'id, jobNo, orderNo, branchId, scheduledDate, status',
      warranties: 'id, warrantyNo, customerId, invoiceNo, sku, status',
      serviceRequests: 'id, serviceNo, customerId, branchId, status',
      expenses: 'id, expenseNo, date, branchId, category',
      cashCounters: 'id, counterNo, branchId, status',
      notifications: 'id, category, priority, read, dismissed',
      activityLogs: 'id, date, module, branchId, createdAt',
    });
  }
}

export const db = new LeoFurnitureDB();

export async function logActivity(
  actorName: string,
  actorRole: string,
  action: string,
  module: string,
  referenceDoc: string,
  branchId: string,
  notes = ''
): Promise<void> {
  const now = new Date().toISOString();
  await db.activityLogs.add({
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: now,
    updatedAt: now,
    actorName,
    actorRole,
    action,
    module,
    referenceDoc,
    branchId,
    notes,
  });
}

export async function exportFullBackup(): Promise<string> {
  const payload: Record<string, unknown> = {
    schemaVersion: 1,
    app: 'LEO Furniture Inventory & Custom Order Management System',
    exportedAt: new Date().toISOString(),
    tables: {},
  };
  const tables: Record<string, unknown[]> = {};
  for (const table of db.tables) {
    tables[table.name] = await table.toArray();
  }
  payload.tables = tables;
  return JSON.stringify(payload, null, 2);
}

export async function restoreFullBackup(jsonString: string): Promise<{ restoredTables: number; totalRecords: number }> {
  const parsed = JSON.parse(jsonString);
  if (!parsed || typeof parsed !== 'object' || !parsed.tables || typeof parsed.tables !== 'object') {
    throw new Error('Invalid backup file format. Expected LEO Furniture JSON backup.');
  }
  if (parsed.schemaVersion !== 1) {
    throw new Error(`Unsupported backup schema version: ${parsed.schemaVersion}`);
  }
  let restoredTables = 0;
  let totalRecords = 0;

  await db.transaction('rw', db.tables, async () => {
    for (const table of db.tables) {
      const rows = parsed.tables[table.name];
      if (Array.isArray(rows)) {
        await table.clear();
        if (rows.length > 0) {
          await table.bulkAdd(rows);
          totalRecords += rows.length;
        }
        restoredTables++;
      }
    }
  });
  return { restoredTables, totalRecords };
}
