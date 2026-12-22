import { RoleId } from '@/config/roles';

export type ID = string;
export type Paise = number; // Integer paise (1 INR = 100 paise)

export type DimensionUnit = 'mm' | 'cm' | 'ft' | 'in';
export type MaterialUnit = 'pcs' | 'sheets' | 'sqft' | 'sqm' | 'lm' | 'cft' | 'kg' | 'L' | 'rolls';
export type PaymentMode = 'Cash' | 'UPI' | 'Debit Card' | 'Credit Card' | 'Bank Transfer' | 'Cheque';

export interface BaseEntity {
  id: ID;
  createdAt: string;
  updatedAt: string;
}

export interface Branch extends BaseEntity {
  code: string;
  name: string;
  city: string;
  address: string;
  managerName: string;
  phone: string;
  businessHours: string;
  invoicePrefix: string;
  active: boolean;
}

export interface Warehouse extends BaseEntity {
  code: string;
  name: string;
  branchId: ID;
  type: 'Finished Furniture' | 'Raw Material' | 'Showroom Stockroom' | 'Workshop Store' | 'Damaged Stock Area';
  address: string;
  managerName: string;
  zones: string[];
  capacityNotes: string;
  active: boolean;
}

export interface StaffMember extends BaseEntity {
  employeeId: string;
  name: string;
  roleId: RoleId;
  title: string;
  specialisation: string;
  branchId: ID;
  warehouseId?: ID;
  phone: string;
  email: string;
  hourlyRatePaise: Paise;
  skills: string[];
  active: boolean;
  isWorkshopStaff: boolean;
}

export interface Category extends BaseEntity {
  code: string;
  name: string;
  parentId: ID | null;
  defaultUnit: string;
  defaultWarrantyMonths: number;
  defaultReorderLevel: number;
  description: string;
  imageUrl: string;
  active: boolean;
}

export interface MaterialFinish extends BaseEntity {
  code: string;
  name: string;
  category: 'Wood' | 'Board' | 'Upholstery' | 'Surface Finish' | 'Hardware';
  unit: MaterialUnit;
  colour: string;
  swatchHex: string;
  thickness: string;
  surfaceFinish: string;
  supplierId?: ID;
  standardCostPaise: Paise;
  reorderLevel: number;
  imageUrl: string;
  notes: string;
  active: boolean;
}

export interface FurnitureProduct extends BaseEntity {
  sku: string;
  barcode: string;
  name: string;
  categoryId: ID;
  subCategoryName: string;
  collection: string;
  manufacturer: string;
  supplierId?: ID;
  productType: 'Ready-Made' | 'Made-to-Order' | 'Configurable' | 'Accessory' | 'Mattress';
  description: string;
  widthMm: number;
  heightMm: number;
  depthMm: number;
  seatHeightMm?: number;
  weightKg: number;
  primaryMaterial: string;
  secondaryMaterial: string;
  woodType: string;
  upholstery: string;
  finish: string;
  colour: string;
  purchaseCostPaise: Paise;
  sellingPricePaise: Paise;
  mrpPaise: Paise;
  taxPercent: number;
  warrantyMonths: number;
  installationRequired: boolean;
  deliveryRequired: boolean;
  branchId: ID;
  warehouseId: ID;
  reorderLevel: number;
  imageUrl: string;
  status: 'Active' | 'Inactive' | 'Discontinued' | 'Out of Stock' | 'Archived';
}

export interface ProductVariant extends BaseEntity {
  productId: ID;
  sku: string;
  barcode: string;
  name: string;
  attributes: {
    size?: string;
    colour?: string;
    woodType?: string;
    finish?: string;
    storage?: string;
    seating?: string;
    thickness?: string;
  };
  widthMm: number;
  heightMm: number;
  depthMm: number;
  purchaseCostPaise: Paise;
  sellingPricePaise: Paise;
  stockQty: number;
  reservedQty: number;
  damagedQty: number;
  inTransitQty: number;
  reorderLevel: number;
  warehouseId: ID;
  active: boolean;
}

export interface RawMaterial extends BaseEntity {
  code: string;
  name: string;
  category: 'Solid Wood' | 'Plywood & Board' | 'Laminate & Veneer' | 'Upholstery & Foam' | 'Hardware' | 'Polish & Adhesive' | 'Packaging';
  unit: MaterialUnit;
  physicalQty: number;
  allocatedQty: number;
  reorderLevel: number;
  avgCostPaise: Paise;
  warehouseId: ID;
  supplierId?: ID;
  colour?: string;
  thickness?: string;
  active: boolean;
}

export interface StockMovement extends BaseEntity {
  movementNo: string;
  date: string;
  itemType: 'variant' | 'material';
  itemId: ID;
  itemName: string;
  skuOrCode: string;
  qty: number;
  unit: string;
  fromLocation: string;
  toLocation: string;
  movementType:
    | 'Opening Stock'
    | 'Purchase Receipt'
    | 'Sales Dispatch'
    | 'Immediate Showroom Sale'
    | 'Sales Return Receipt'
    | 'Purchase Return'
    | 'Reservation'
    | 'Reservation Release'
    | 'Transfer Dispatch'
    | 'Transfer Receipt'
    | 'Material Issue'
    | 'Material Return'
    | 'Production Consumption'
    | 'Finished Product Receipt'
    | 'Wastage'
    | 'Damage Reclassification'
    | 'Stock Adjustment';
  referenceDoc: string;
  performedBy: string;
  branchId: ID;
  notes: string;
}

export interface StockTransfer extends BaseEntity {
  transferNo: string;
  sourceWarehouseId: ID;
  destinationWarehouseId: ID;
  itemType: 'variant' | 'material';
  itemId: ID;
  itemName: string;
  qty: number;
  unit: string;
  transferDate: string;
  expectedReceiptDate: string;
  status: 'Draft' | 'Awaiting Approval' | 'Approved' | 'Dispatched' | 'In Transit' | 'Received' | 'Discrepancy Reported' | 'Cancelled';
  assignedStaff: string;
  reason: string;
  notes: string;
}

export interface StockAudit extends BaseEntity {
  auditNo: string;
  branchId: ID;
  warehouseId: ID;
  category: string;
  auditDate: string;
  assignedStaff: string;
  status: 'Planned' | 'In Progress' | 'Under Review' | 'Reconciled' | 'Closed';
  totalItemsChecked: number;
  discrepancyCount: number;
  netVarianceValuePaise: Paise;
  notes: string;
}

export interface DamageRecord extends BaseEntity {
  recordNo: string;
  itemType: 'variant' | 'material';
  itemId: ID;
  itemName: string;
  qty: number;
  warehouseId: ID;
  damageCategory: 'Scratch / Dent' | 'Transit Damage' | 'Moisture Damage' | 'Fabric Tear' | 'Manufacturing Defect' | 'Hardware Failure';
  description: string;
  acquisitionValuePaise: Paise;
  estimatedRepairCostPaise: Paise;
  disposition: 'Repair' | 'Refurbish' | 'Clearance Sale' | 'Supplier Return' | 'Write-off' | 'Quarantine';
  status: 'Open' | 'Approved' | 'Resolved';
}

export interface Customer extends BaseEntity {
  code: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  billingAddress: string;
  deliveryAddress: string;
  type: 'Residential' | 'Commercial' | 'Corporate' | 'Interior Designer' | 'Architect' | 'Builder' | 'Wholesale';
  preferredCategory: string;
  creditLimitPaise: Paise;
  paymentTermsDays: number;
  branchId: ID;
  notes: string;
  active: boolean;
}

export interface CustomerEnquiry extends BaseEntity {
  enquiryNo: string;
  customerId?: ID;
  customerName: string;
  phone: string;
  date: string;
  source: 'Showroom Visit' | 'Referral' | 'Website Enquiry' | 'Retail Campaign' | 'Exhibition' | 'Phone Enquiry';
  category: string;
  roomType: string;
  budgetRange: string;
  estimatedQty: number;
  expectedPurchaseDate: string;
  assignedStaffId: ID;
  followUpDate: string;
  branchId: ID;
  isCustom: boolean;
  status: 'New' | 'Contacted' | 'Requirement Collected' | 'Quotation Sent' | 'Negotiation' | 'Converted' | 'Lost' | 'Closed';
  notes: string;
}

export interface DocumentLine {
  id: ID;
  itemType: 'variant' | 'custom';
  productId?: ID;
  variantId?: ID;
  sku: string;
  name: string;
  specification: string;
  qty: number;
  unitPricePaise: Paise;
  discountPercent: number;
  taxPercent: number;
  lineTotalPaise: Paise;
}

export interface Quotation extends BaseEntity {
  quotationNo: string;
  revision: number;
  customerId: ID;
  customerName: string;
  branchId: ID;
  date: string;
  expiryDate: string;
  lines: DocumentLine[];
  subtotalPaise: Paise;
  discountPaise: Paise;
  deliveryChargePaise: Paise;
  installationChargePaise: Paise;
  taxPaise: Paise;
  totalPaise: Paise;
  expectedDeliveryDate: string;
  paymentTerms: string;
  status: 'Draft' | 'Issued' | 'Under Negotiation' | 'Accepted' | 'Rejected' | 'Expired' | 'Converted' | 'Cancelled';
  notes: string;
}

export interface SalesOrder extends BaseEntity {
  orderNo: string;
  customerId: ID;
  customerName: string;
  branchId: ID;
  warehouseId: ID;
  quotationId?: ID;
  orderDate: string;
  expectedDeliveryDate: string;
  lines: DocumentLine[];
  subtotalPaise: Paise;
  discountPaise: Paise;
  deliveryChargePaise: Paise;
  installationChargePaise: Paise;
  taxPaise: Paise;
  totalPaise: Paise;
  advanceReceivedPaise: Paise;
  fulfilmentType: 'Immediate Handover' | 'Delivery' | 'Delivery & Installation';
  status: 'Draft' | 'Confirmed' | 'Stock Allocated' | 'Packed' | 'Ready for Dispatch' | 'Dispatched' | 'Delivered' | 'Closed' | 'On Hold' | 'Cancelled';
  paymentStatus: 'Unpaid' | 'Partial' | 'Paid';
  assignedStaffName: string;
  notes: string;
}

export interface SalesInvoice extends BaseEntity {
  invoiceNo: string;
  customerId: ID;
  customerName: string;
  branchId: ID;
  warehouseId: ID;
  salesOrderId?: ID;
  customOrderId?: ID;
  date: string;
  dueDate: string;
  lines: DocumentLine[];
  subtotalPaise: Paise;
  discountPaise: Paise;
  deliveryChargePaise: Paise;
  installationChargePaise: Paise;
  taxPaise: Paise;
  roundingPaise: Paise;
  totalPaise: Paise;
  costOfGoodsPaise: Paise;
  amountPaidPaise: Paise;
  advanceAllocatedPaise: Paise;
  returnAdjustedPaise: Paise;
  status: 'Draft' | 'Finalised' | 'Partially Paid' | 'Paid' | 'Voided';
  fulfilmentType: 'Immediate Handover' | 'Delivery' | 'Delivery & Installation';
  isCustomOrderInvoice: boolean;
  notes: string;
}

export interface SalesReturn extends BaseEntity {
  returnNo: string;
  invoiceId: ID;
  invoiceNo: string;
  customerId: ID;
  customerName: string;
  branchId: ID;
  date: string;
  itemName: string;
  variantId?: ID;
  qty: number;
  reason: 'Damaged on Delivery' | 'Incorrect Product' | 'Incorrect Variant' | 'Manufacturing Defect' | 'Approved Customer Return' | 'Installation Issue';
  condition: 'Resaleable' | 'Repairable' | 'Damaged' | 'Quarantine';
  refundAmountPaise: Paise;
  refundMethod: 'Store Credit' | 'Refund' | 'Replacement';
  status: 'Pending' | 'Approved' | 'Completed' | 'Rejected';
  notes: string;
}

export interface Payment extends BaseEntity {
  receiptNo: string;
  type: 'customer_payment' | 'supplier_payment';
  partyId: ID;
  partyName: string;
  invoiceId?: ID;
  invoiceNo?: string;
  branchId: ID;
  date: string;
  amountPaise: Paise;
  mode: PaymentMode;
  reference: string;
  notes: string;
}

export interface CustomerAdvance extends BaseEntity {
  receiptNo: string;
  customerId: ID;
  customerName: string;
  branchId: ID;
  date: string;
  relatedRef: string;
  mode: PaymentMode;
  amountPaise: Paise;
  allocatedPaise: Paise;
  refundedPaise: Paise;
  notes: string;
}

export interface Reservation extends BaseEntity {
  reservationNo: string;
  customerId: ID;
  customerName: string;
  productId: ID;
  variantId: ID;
  itemName: string;
  qty: number;
  branchId: ID;
  date: string;
  expiryDate: string;
  quotedPricePaise: Paise;
  advancePaise: Paise;
  salespersonName: string;
  status: 'Active' | 'Converted' | 'Expired' | 'Released' | 'Cancelled';
  notes: string;
}

export interface CustomOrder extends BaseEntity {
  orderNo: string;
  customerId: ID;
  customerName: string;
  branchId: ID;
  projectName: string;
  roomType: string;
  furnitureType: string;
  widthMm: number;
  heightMm: number;
  depthMm: number;
  materialPreference: string;
  finishPreference: string;
  colourPreference: string;
  hardwareNotes: string;
  qty: number;
  estimatedMaterialCostPaise: Paise;
  estimatedLabourCostPaise: Paise;
  estimatedHardwareCostPaise: Paise;
  actualMaterialCostPaise: Paise;
  actualLabourCostPaise: Paise;
  quotedPricePaise: Paise;
  advancePaidPaise: Paise;
  orderDate: string;
  expectedCompletionDate: string;
  expectedDeliveryDate: string;
  assignedManagerName: string;
  workshopName: string;
  priority: 'Low' | 'Normal' | 'High' | 'Urgent';
  stage:
    | 'Design'
    | 'Material Allocation'
    | 'Cutting'
    | 'Assembly'
    | 'Finishing'
    | 'Quality Check'
    | 'Ready'
    | 'Delivered'
    | 'Installed'
    | 'Closed';
  status: 'Active' | 'Awaiting Design Approval' | 'Material Shortage' | 'On Hold' | 'Rework Required' | 'Ready for Delivery' | 'Completed' | 'Cancelled';
  progressPercent: number;
  notes: string;
}

export interface MeasurementRecord extends BaseEntity {
  measurementNo: string;
  customerId: ID;
  customerName: string;
  customOrderId?: ID;
  projectName: string;
  roomName: string;
  propertyType: 'Apartment' | 'Villa' | 'Office' | 'Showroom' | 'Commercial';
  date: string;
  revision: number;
  measuredBy: string;
  widthMm: number;
  heightMm: number;
  depthMm: number;
  wallLengthMm: number;
  doorClearanceMm: number;
  windowNotes: string;
  accessNotes: string;
  placementNotes: string;
}

export interface DesignApproval extends BaseEntity {
  designNo: string;
  customOrderId: ID;
  customOrderNo: string;
  customerName: string;
  title: string;
  revision: number;
  materialSelection: string;
  finishSelection: string;
  description: string;
  imageUrl: string;
  status: 'Draft' | 'Awaiting Review' | 'Revision Requested' | 'Approved' | 'Rejected' | 'Superseded';
  approvedBy?: string;
  approvalDate?: string;
  notes: string;
}

export interface BOMLine {
  materialId: ID;
  materialName: string;
  unit: MaterialUnit;
  qtyPerUnit: number;
  wastagePercent: number;
  unitCostPaise: Paise;
}

export interface BillOfMaterials extends BaseEntity {
  bomNo: string;
  name: string;
  customOrderId?: ID;
  customOrderNo?: string;
  orderQty: number;
  lines: BOMLine[];
  estimatedTotalCostPaise: Paise;
  status: 'Draft' | 'Approved' | 'Allocated' | 'Consumed';
  notes: string;
}

export interface ProductionOrder extends BaseEntity {
  productionNo: string;
  customOrderId: ID;
  customOrderNo: string;
  customerName: string;
  itemName: string;
  qty: number;
  workshop: string;
  supervisorName: string;
  plannedStart: string;
  plannedEnd: string;
  priority: 'Low' | 'Normal' | 'High' | 'Urgent';
  stage: 'Material Preparation' | 'Cutting' | 'Joinery' | 'Assembly' | 'Polishing' | 'Upholstery' | 'Hardware Install' | 'Quality Inspection' | 'Packaging' | 'Completed';
  progressPercent: number;
  status: 'Planned' | 'In Progress' | 'Material Shortage' | 'Quality Check' | 'Completed' | 'On Hold';
  notes: string;
}

export interface WorkshopJob extends BaseEntity {
  jobNo: string;
  productionOrderId: ID;
  productionNo: string;
  customOrderNo: string;
  componentName: string;
  stage: string;
  assignedStaffId: ID;
  assignedStaffName: string;
  plannedStart: string;
  plannedEnd: string;
  estimatedHours: number;
  actualHours: number;
  status: 'Planned' | 'Assigned' | 'In Progress' | 'Paused' | 'Quality Check' | 'Rework' | 'Completed';
  notes: string;
}

export interface QualityInspection extends BaseEntity {
  inspectionNo: string;
  customOrderId: ID;
  customOrderNo: string;
  productionNo: string;
  productName: string;
  inspectorName: string;
  date: string;
  passedChecks: number;
  failedChecks: number;
  dimensionsOk: boolean;
  workmanshipOk: boolean;
  finishOk: boolean;
  packagingOk: boolean;
  status: 'Pending' | 'Passed' | 'Failed' | 'Rework Required';
  remarks: string;
}

export interface Supplier extends BaseEntity {
  code: string;
  name: string;
  category: 'Timber' | 'Plywood & Board' | 'Hardware' | 'Upholstery Fabric' | 'Foam' | 'Mattress Distributor' | 'Packaging' | 'Furniture Wholesaler';
  contactPerson: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  paymentTermsDays: number;
  leadTimeDays: number;
  creditLimitPaise: Paise;
  openingBalancePaise: Paise;
  active: boolean;
}

export interface PurchaseRequisition extends BaseEntity {
  reqNo: string;
  sourceRef: string;
  materialId?: ID;
  materialName: string;
  unit: string;
  requiredQty: number;
  availableQty: number;
  purchaseQty: number;
  requiredDate: string;
  suggestedSupplierId?: ID;
  suggestedSupplierName: string;
  priority: 'Low' | 'Normal' | 'High' | 'Urgent';
  status: 'Draft' | 'Awaiting Approval' | 'Approved' | 'Converted to PO' | 'Fulfilled' | 'Cancelled';
  reason: string;
}

export interface PurchaseOrder extends BaseEntity {
  poNo: string;
  supplierId: ID;
  supplierName: string;
  branchId: ID;
  warehouseId: ID;
  orderDate: string;
  expectedDeliveryDate: string;
  itemName: string;
  itemType: 'variant' | 'material';
  itemId: ID;
  unit: string;
  orderedQty: number;
  receivedQty: number;
  unitCostPaise: Paise;
  freightPaise: Paise;
  taxPaise: Paise;
  totalPaise: Paise;
  status: 'Draft' | 'Approved' | 'Issued' | 'Partially Received' | 'Fully Received' | 'Closed' | 'Cancelled';
  notes: string;
}

export interface GoodsReceipt extends BaseEntity {
  grnNo: string;
  poId: ID;
  poNo: string;
  supplierId: ID;
  supplierName: string;
  warehouseId: ID;
  date: string;
  itemName: string;
  orderedQty: number;
  receivedQty: number;
  acceptedQty: number;
  damagedQty: number;
  rejectedQty: number;
  unitCostPaise: Paise;
  packagingCondition: 'Good' | 'Minor Wear' | 'Damaged';
  status: 'Pending Inspection' | 'Accepted' | 'Partially Accepted' | 'Stock Registered';
  notes: string;
}

export interface PurchaseInvoice extends BaseEntity {
  invoiceNo: string;
  supplierInvoiceRef: string;
  supplierId: ID;
  supplierName: string;
  branchId: ID;
  grnNo?: string;
  date: string;
  dueDate: string;
  amountPaise: Paise;
  freightPaise: Paise;
  taxPaise: Paise;
  totalPaise: Paise;
  paidPaise: Paise;
  returnCreditPaise: Paise;
  status: 'Unpaid' | 'Partially Paid' | 'Paid';
}

export interface PurchaseReturn extends BaseEntity {
  returnNo: string;
  purchaseInvoiceNo: string;
  supplierId: ID;
  supplierName: string;
  warehouseId: ID;
  date: string;
  itemName: string;
  qty: number;
  reason: string;
  amountPaise: Paise;
  status: 'Pending' | 'Approved' | 'Completed';
}

export interface Vehicle extends BaseEntity {
  vehicleNo: string;
  type: 'Mini Truck' | 'Pickup Vehicle' | 'Furniture Delivery Van' | 'Light Commercial Vehicle';
  capacityLabel: string;
  branchId: ID;
  driverName: string;
  status: 'Available' | 'Assigned' | 'In Delivery' | 'Under Maintenance' | 'Inactive';
  notes: string;
}

export interface Delivery extends BaseEntity {
  deliveryNo: string;
  orderNo: string;
  customerId: ID;
  customerName: string;
  branchId: ID;
  warehouseId: ID;
  deliveryAddress: string;
  deliveryArea: string;
  scheduledDate: string;
  timeWindow: string;
  vehicleId: ID;
  vehicleNo: string;
  driverName: string;
  packageCount: number;
  installationRequired: boolean;
  status: 'Scheduled' | 'Assigned' | 'Ready' | 'Out for Delivery' | 'Delivered' | 'Partially Delivered' | 'Failed Delivery' | 'Rescheduled' | 'Returned';
  dispatchedAt?: string;
  deliveredAt?: string;
  notes: string;
}

export interface InstallationJob extends BaseEntity {
  jobNo: string;
  orderNo: string;
  customerId: ID;
  customerName: string;
  branchId: ID;
  productSummary: string;
  address: string;
  scheduledDate: string;
  technicianName: string;
  estimatedHours: number;
  chargePaise: Paise;
  status: 'Pending' | 'Scheduled' | 'Assigned' | 'In Progress' | 'Completed' | 'Rework Required' | 'Rescheduled' | 'Cancelled';
  notes: string;
}

export interface Warranty extends BaseEntity {
  warrantyNo: string;
  customerId: ID;
  customerName: string;
  invoiceNo: string;
  productName: string;
  sku: string;
  startDate: string;
  durationMonths: number;
  expiryDate: string;
  coverageNotes: string;
  status: 'Active' | 'Expired' | 'Claim Registered' | 'Claim Resolved' | 'Cancelled';
}

export interface ServiceRequest extends BaseEntity {
  serviceNo: string;
  customerId: ID;
  customerName: string;
  branchId: ID;
  productName: string;
  invoiceNo: string;
  warrantyNo?: string;
  serviceType: 'Sofa Upholstery Repair' | 'Drawer Repair' | 'Chair Leg Repair' | 'Bed Assembly Correction' | 'Wardrobe Hinge Replacement' | 'Surface Polishing' | 'Refinishing' | 'Cabinet Alignment';
  issueDescription: string;
  requestDate: string;
  assignedTechnician: string;
  appointmentDate: string;
  estimatedChargePaise: Paise;
  status: 'Registered' | 'Inspection Scheduled' | 'Under Inspection' | 'Estimate Provided' | 'Approved' | 'In Service' | 'Awaiting Parts' | 'Completed' | 'Closed' | 'Cancelled';
}

export interface Expense extends BaseEntity {
  expenseNo: string;
  date: string;
  branchId: ID;
  category: 'Showroom Rent' | 'Workshop Rent' | 'Electricity' | 'Salaries' | 'Transportation' | 'Vehicle Maintenance' | 'Workshop Maintenance' | 'Marketing' | 'Packaging' | 'Office Expenses' | 'Miscellaneous';
  description: string;
  amountPaise: Paise;
  mode: PaymentMode;
  payee: string;
  status: 'Approved' | 'Pending';
}

export interface CashCounterSession extends BaseEntity {
  counterNo: string;
  branchId: ID;
  cashierName: string;
  openedAt: string;
  closedAt?: string;
  openingBalancePaise: Paise;
  cashSalesPaise: Paise;
  cashAdvancesPaise: Paise;
  cashRefundsPaise: Paise;
  cashExpensesPaise: Paise;
  expectedClosingPaise: Paise;
  countedClosingPaise?: Paise;
  variancePaise: number;
  status: 'Open' | 'Closed';
  notes: string;
}

export interface NotificationItem extends BaseEntity {
  title: string;
  message: string;
  category: 'Inventory' | 'Sales' | 'Custom Order' | 'Production' | 'Delivery' | 'Finance' | 'Service' | 'Purchase';
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  route: string;
  read: boolean;
  dismissed: boolean;
}

export interface ActivityLog extends BaseEntity {
  actorName: string;
  actorRole: string;
  action: string;
  module: string;
  referenceDoc: string;
  branchId: ID;
  notes: string;
}

export interface AppSettings {
  id: 'default';
  businessName: string;
  businessAddress: string;
  businessPhone: string;
  businessEmail: string;
  defaultTaxPercent: number;
  taxInclusive: boolean;
  defaultDeliveryChargePaise: Paise;
  defaultInstallationChargePaise: Paise;
  defaultAdvancePercent: number;
  defaultWastagePercent: number;
  reservationExpiryDays: number;
  invoicePrefix: string;
  quotationPrefix: string;
  currencySymbol: string;
  updatedAt: string;
}
