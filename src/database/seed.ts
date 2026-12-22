import { db } from './db';
import { FURNITURE_IMAGES } from '@/config/defaults';
import { daysAgoISO, daysFromNowISO, rupeesToPaise } from '@/utils/format';
import {
  ActivityLog,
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
  DocumentLine,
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

const now = () => new Date().toISOString();

function pick<T>(arr: readonly T[], i: number): T {
  return arr[i % arr.length];
}

export async function ensureDatabaseSeeded(): Promise<boolean> {
  const existing = await db.settings.get('default');
  if (existing) return false;
  await seedDatabase();
  return true;
}

export async function resetAndReseedDatabase(): Promise<void> {
  await db.transaction('rw', db.tables, async () => {
    for (const table of db.tables) {
      await table.clear();
    }
  });
  await seedDatabase();
}

export async function seedDatabase(): Promise<void> {
  const ts = now();

  // 1. Settings
  await db.settings.put({
    id: 'default',
    businessName: 'LEO Furniture Studio & Living',
    businessAddress: '142 Perundurai Road, Erode, Tamil Nadu 638011 (Demo Address)',
    businessPhone: '+91 00000 12345 (Demo)',
    businessEmail: 'care@leofurniture.demo',
    defaultTaxPercent: 18,
    taxInclusive: false,
    defaultDeliveryChargePaise: rupeesToPaise(750),
    defaultInstallationChargePaise: rupeesToPaise(1200),
    defaultAdvancePercent: 40,
    defaultWastagePercent: 8,
    reservationExpiryDays: 7,
    invoicePrefix: 'LEO-INV',
    quotationPrefix: 'LEO-QTN',
    currencySymbol: '₹',
    updatedAt: ts,
  });

  // 2. Branches (3)
  const branches: Branch[] = [
    {
      id: 'br-erode', code: 'ERD', name: 'LEO Furniture — Erode Main Showroom', city: 'Erode',
      address: '142 Perundurai Road, Erode 638011 (Demo)', managerName: 'Priya Venkatesh',
      phone: '+91 00000 10001', businessHours: '10:00 AM – 8:30 PM', invoicePrefix: 'ERD', active: true,
      createdAt: daysAgoISO(360), updatedAt: ts,
    },
    {
      id: 'br-salem', code: 'SLM', name: 'LEO Furniture — Salem Showroom', city: 'Salem',
      address: '58 Omalur Main Road, Salem 636004 (Demo)', managerName: 'Vignesh Kumar',
      phone: '+91 00000 10002', businessHours: '10:00 AM – 8:30 PM', invoicePrefix: 'SLM', active: true,
      createdAt: daysAgoISO(320), updatedAt: ts,
    },
    {
      id: 'br-cbe', code: 'CBE', name: 'LEO Furniture — Coimbatore Studio', city: 'Coimbatore',
      address: '214 Avinashi Road, Peelamedu, Coimbatore 641004 (Demo)', managerName: 'Aravind Natarajan',
      phone: '+91 00000 10003', businessHours: '10:30 AM – 8:30 PM', invoicePrefix: 'CBE', active: true,
      createdAt: daysAgoISO(290), updatedAt: ts,
    },
  ];

  // 3. Warehouses (4)
  const warehouses: Warehouse[] = [
    {
      id: 'wh-erode-main', code: 'WH-ERD-01', name: 'Erode Main Furniture Warehouse', branchId: 'br-erode',
      type: 'Finished Furniture', address: 'Plot 18, SIPCOT Industrial Estate, Erode (Demo)',
      managerName: 'Senthil Murugan', zones: ['Zone A — Sofas', 'Zone B — Beds', 'Zone C — Dining', 'Zone D — Dispatch'],
      capacityNotes: '18,000 sq ft multi-rack finished furniture storage', active: true, createdAt: daysAgoISO(350), updatedAt: ts,
    },
    {
      id: 'wh-salem-store', code: 'WH-SLM-01', name: 'Salem Showroom Storage', branchId: 'br-salem',
      type: 'Showroom Stockroom', address: 'Behind Salem Showroom, Omalur Road (Demo)',
      managerName: 'Suresh P', zones: ['Bay 1 — Ready Stock', 'Bay 2 — Reserved'],
      capacityNotes: '5,500 sq ft showroom back-store', active: true, createdAt: daysAgoISO(310), updatedAt: ts,
    },
    {
      id: 'wh-cbe-dc', code: 'WH-CBE-01', name: 'Coimbatore Furniture Distribution Centre', branchId: 'br-cbe',
      type: 'Finished Furniture', address: 'L&T Bypass Logistics Hub, Coimbatore (Demo)',
      managerName: 'Mohan K', zones: ['Rack A', 'Rack B', 'Clearance Corner'],
      capacityNotes: '12,000 sq ft regional dispatch centre', active: true, createdAt: daysAgoISO(280), updatedAt: ts,
    },
    {
      id: 'wh-erode-raw', code: 'WH-RAW-01', name: 'Erode Raw Material Workshop Store', branchId: 'br-erode',
      type: 'Raw Material', address: 'Unit 4, LEO Woodcraft Workshop, Erode (Demo)',
      managerName: 'Manikandan S', zones: ['Timber Yard', 'Board Racks', 'Hardware Cage', 'Fabric Vault'],
      capacityNotes: '9,000 sq ft raw timber, plywood & hardware store', active: true, createdAt: daysAgoISO(350), updatedAt: ts,
    },
  ];

  // 4. Staff (16)
  const staff: StaffMember[] = [
    { id: 'st-01', employeeId: 'LEO-EMP-001', name: 'Karthik Sundaram', roleId: 'admin', title: 'System Administrator', specialisation: 'Operations & IT', branchId: 'br-erode', phone: '+91 00000 20001', email: 'admin@leofurniture.demo', hourlyRatePaise: 55000, skills: ['ERP', 'Analytics'], active: true, isWorkshopStaff: false, createdAt: daysAgoISO(300), updatedAt: ts },
    { id: 'st-02', employeeId: 'LEO-EMP-002', name: 'Aravind Natarajan', roleId: 'business_owner', title: 'Managing Director', specialisation: 'Strategy & Finance', branchId: 'br-erode', phone: '+91 00000 20002', email: 'owner@leofurniture.demo', hourlyRatePaise: 95000, skills: ['Finance', 'Vendor Mgmt'], active: true, isWorkshopStaff: false, createdAt: daysAgoISO(300), updatedAt: ts },
    { id: 'st-03', employeeId: 'LEO-EMP-003', name: 'Priya Venkatesh', roleId: 'showroom_manager', title: 'Showroom Manager', specialisation: 'Living & Bedroom Sales', branchId: 'br-erode', phone: '+91 00000 20003', email: 'priya@leofurniture.demo', hourlyRatePaise: 42000, skills: ['Sales', 'Client Advisory'], active: true, isWorkshopStaff: false, createdAt: daysAgoISO(300), updatedAt: ts },
    { id: 'st-04', employeeId: 'LEO-EMP-004', name: 'Deepak Raj', roleId: 'sales_executive', title: 'Senior Sales Executive', specialisation: 'Custom Wardrobes', branchId: 'br-erode', phone: '+91 00000 20004', email: 'deepak@leofurniture.demo', hourlyRatePaise: 28000, skills: ['POS', 'Quotations'], active: true, isWorkshopStaff: false, createdAt: daysAgoISO(290), updatedAt: ts },
    { id: 'st-05', employeeId: 'LEO-EMP-005', name: 'Divya Bharathi', roleId: 'sales_executive', title: 'Sales Executive', specialisation: 'Sofas & Dining', branchId: 'br-salem', phone: '+91 00000 20005', email: 'divya@leofurniture.demo', hourlyRatePaise: 26000, skills: ['Catalogue', 'Enquiries'], active: true, isWorkshopStaff: false, createdAt: daysAgoISO(280), updatedAt: ts },
    { id: 'st-06', employeeId: 'LEO-EMP-006', name: 'Harish Balaji', roleId: 'sales_executive', title: 'Design Consultant', specialisation: 'Office & Modular', branchId: 'br-cbe', phone: '+91 00000 20006', email: 'harish@leofurniture.demo', hourlyRatePaise: 32000, skills: ['CAD Review', 'Custom Orders'], active: true, isWorkshopStaff: false, createdAt: daysAgoISO(260), updatedAt: ts },
    { id: 'st-07', employeeId: 'LEO-EMP-007', name: 'Senthil Murugan', roleId: 'warehouse_manager', title: 'Warehouse Manager', specialisation: 'Inventory & Dispatch', branchId: 'br-erode', warehouseId: 'wh-erode-main', phone: '+91 00000 20007', email: 'senthil@leofurniture.demo', hourlyRatePaise: 34000, skills: ['Stock Audits', 'Transfers'], active: true, isWorkshopStaff: false, createdAt: daysAgoISO(310), updatedAt: ts },
    { id: 'st-08', employeeId: 'LEO-EMP-008', name: 'Manikandan S', roleId: 'production_manager', title: 'Production Manager', specialisation: 'Workshop Planning', branchId: 'br-erode', warehouseId: 'wh-erode-raw', phone: '+91 00000 20008', email: 'manikandan@leofurniture.demo', hourlyRatePaise: 46000, skills: ['BOM', 'Scheduling', 'QC'], active: true, isWorkshopStaff: true, createdAt: daysAgoISO(310), updatedAt: ts },
    { id: 'st-09', employeeId: 'LEO-EMP-009', name: 'Ramesh Babu', roleId: 'carpenter', title: 'Senior Carpenter', specialisation: 'Solid Wood Joinery', branchId: 'br-erode', warehouseId: 'wh-erode-raw', phone: '+91 00000 20009', email: 'ramesh@leofurniture.demo', hourlyRatePaise: 24000, skills: ['Teak Work', 'Beds', 'Dining'], active: true, isWorkshopStaff: true, createdAt: daysAgoISO(300), updatedAt: ts },
    { id: 'st-10', employeeId: 'LEO-EMP-010', name: 'Muthuvel G', roleId: 'carpenter', title: 'CNC & Panel Operator', specialisation: 'Modular Wardrobes', branchId: 'br-erode', warehouseId: 'wh-erode-raw', phone: '+91 00000 20010', email: 'muthuvel@leofurniture.demo', hourlyRatePaise: 22000, skills: ['Plywood', 'Edge Banding'], active: true, isWorkshopStaff: true, createdAt: daysAgoISO(290), updatedAt: ts },
    { id: 'st-11', employeeId: 'LEO-EMP-011', name: 'Saravanan T', roleId: 'carpenter', title: 'Master Upholsterer', specialisation: 'Sofas & Recliners', branchId: 'br-erode', warehouseId: 'wh-erode-raw', phone: '+91 00000 20011', email: 'saravanan@leofurniture.demo', hourlyRatePaise: 23000, skills: ['Velvet', 'Leatherette', 'Foam'], active: true, isWorkshopStaff: true, createdAt: daysAgoISO(275), updatedAt: ts },
    { id: 'st-12', employeeId: 'LEO-EMP-012', name: 'Prakash V', roleId: 'carpenter', title: 'Polishing Technician', specialisation: 'PU & Walnut Finish', branchId: 'br-erode', warehouseId: 'wh-erode-raw', phone: '+91 00000 20012', email: 'prakash@leofurniture.demo', hourlyRatePaise: 21000, skills: ['Wood Polish', 'Matte Finish'], active: true, isWorkshopStaff: true, createdAt: daysAgoISO(270), updatedAt: ts },
    { id: 'st-13', employeeId: 'LEO-EMP-013', name: 'Selvam R', roleId: 'carpenter', title: 'Quality Inspector', specialisation: 'Dimension & Finish QC', branchId: 'br-erode', warehouseId: 'wh-erode-raw', phone: '+91 00000 20013', email: 'selvam@leofurniture.demo', hourlyRatePaise: 25000, skills: ['QC Checklist', 'Packaging'], active: true, isWorkshopStaff: true, createdAt: daysAgoISO(260), updatedAt: ts },
    { id: 'st-14', employeeId: 'LEO-EMP-014', name: 'Lakshmi Narayanan', roleId: 'purchase_manager', title: 'Purchase Manager', specialisation: 'Timber & Hardware Sourcing', branchId: 'br-erode', phone: '+91 00000 20014', email: 'purchase@leofurniture.demo', hourlyRatePaise: 38000, skills: ['Negotiation', 'GRN'], active: true, isWorkshopStaff: false, createdAt: daysAgoISO(300), updatedAt: ts },
    { id: 'st-15', employeeId: 'LEO-EMP-015', name: 'Vignesh Kumar', roleId: 'delivery_coordinator', title: 'Delivery Coordinator', specialisation: 'Fleet & Installations', branchId: 'br-salem', phone: '+91 00000 20015', email: 'delivery@leofurniture.demo', hourlyRatePaise: 30000, skills: ['Scheduling', 'Installation'], active: true, isWorkshopStaff: false, createdAt: daysAgoISO(280), updatedAt: ts },
    { id: 'st-16', employeeId: 'LEO-EMP-016', name: 'Anitha Krishnan', roleId: 'accountant', title: 'Senior Accountant', specialisation: 'Receivables & Daybook', branchId: 'br-erode', phone: '+91 00000 20016', email: 'accounts@leofurniture.demo', hourlyRatePaise: 36000, skills: ['Reconciliation', 'Profitability'], active: true, isWorkshopStaff: false, createdAt: daysAgoISO(300), updatedAt: ts },
  ];

  // 5. Categories (hierarchical — 24 categories)
  const parentCats: Category[] = [
    { id: 'cat-living', code: 'LIV', name: 'Living Room', parentId: null, defaultUnit: 'pcs', defaultWarrantyMonths: 24, defaultReorderLevel: 3, description: 'Sofas, coffee tables, TV units and living seating.', imageUrl: FURNITURE_IMAGES.sofa, active: true, createdAt: daysAgoISO(350), updatedAt: ts },
    { id: 'cat-bedroom', code: 'BED', name: 'Bedroom', parentId: null, defaultUnit: 'pcs', defaultWarrantyMonths: 36, defaultReorderLevel: 3, description: 'Beds, wardrobes, dressing tables and mattresses.', imageUrl: FURNITURE_IMAGES.bed, active: true, createdAt: daysAgoISO(350), updatedAt: ts },
    { id: 'cat-dining', code: 'DIN', name: 'Dining Room', parentId: null, defaultUnit: 'pcs', defaultWarrantyMonths: 24, defaultReorderLevel: 2, description: 'Dining tables, chairs, dining sets and crockery units.', imageUrl: FURNITURE_IMAGES.dining, active: true, createdAt: daysAgoISO(350), updatedAt: ts },
    { id: 'cat-office', code: 'OFF', name: 'Office Furniture', parentId: null, defaultUnit: 'pcs', defaultWarrantyMonths: 24, defaultReorderLevel: 4, description: 'Executive desks, ergonomic chairs and workstations.', imageUrl: FURNITURE_IMAGES.desk, active: true, createdAt: daysAgoISO(350), updatedAt: ts },
    { id: 'cat-modular', code: 'MOD', name: 'Modular Furniture', parentId: null, defaultUnit: 'pcs', defaultWarrantyMonths: 60, defaultReorderLevel: 2, description: 'Modular kitchens, wardrobes and storage systems.', imageUrl: FURNITURE_IMAGES.kitchen, active: true, createdAt: daysAgoISO(350), updatedAt: ts },
    { id: 'cat-outdoor', code: 'OUT', name: 'Outdoor Furniture', parentId: null, defaultUnit: 'pcs', defaultWarrantyMonths: 12, defaultReorderLevel: 3, description: 'Garden chairs, patio tables and outdoor benches.', imageUrl: FURNITURE_IMAGES.outdoor, active: true, createdAt: daysAgoISO(350), updatedAt: ts },
    { id: 'cat-custom', code: 'CST', name: 'Custom Furniture', parentId: null, defaultUnit: 'pcs', defaultWarrantyMonths: 36, defaultReorderLevel: 0, description: 'Bespoke wooden, upholstered and commercial builds.', imageUrl: FURNITURE_IMAGES.wardrobe, active: true, createdAt: daysAgoISO(350), updatedAt: ts },
  ];
  const subCatDefs = [
    ['cat-sofas', 'SOF', 'Sofas & Sectionals', 'cat-living', FURNITURE_IMAGES.sofa],
    ['cat-recliners', 'REC', 'Recliners', 'cat-living', FURNITURE_IMAGES.armchair],
    ['cat-coffee', 'CFT', 'Coffee Tables', 'cat-living', FURNITURE_IMAGES.coffeeTable],
    ['cat-tvunit', 'TVU', 'TV Units', 'cat-living', FURNITURE_IMAGES.tvUnit],
    ['cat-beds', 'BDS', 'Beds', 'cat-bedroom', FURNITURE_IMAGES.bed],
    ['cat-wardrobes', 'WRD', 'Wardrobes', 'cat-bedroom', FURNITURE_IMAGES.wardrobe],
    ['cat-mattress', 'MTR', 'Mattresses', 'cat-bedroom', FURNITURE_IMAGES.bed2],
    ['cat-dintables', 'DTB', 'Dining Tables & Sets', 'cat-dining', FURNITURE_IMAGES.dining],
    ['cat-crockery', 'CRK', 'Crockery Units', 'cat-dining', FURNITURE_IMAGES.cabinet],
    ['cat-desks', 'DSK', 'Executive Desks', 'cat-office', FURNITURE_IMAGES.desk],
    ['cat-chairs', 'OCH', 'Office Chairs', 'cat-office', FURNITURE_IMAGES.officeChair],
    ['cat-modkitchen', 'MKC', 'Modular Kitchens', 'cat-modular', FURNITURE_IMAGES.kitchen],
    ['cat-storage', 'STR', 'Storage Units', 'cat-modular', FURNITURE_IMAGES.cabinet],
    ['cat-garden', 'GRD', 'Patio & Benches', 'cat-outdoor', FURNITURE_IMAGES.outdoor],
  ] as const;
  const categories: Category[] = [
    ...parentCats,
    ...subCatDefs.map(([id, code, name, parentId, imageUrl]) => ({
      id, code, name, parentId, defaultUnit: 'pcs', defaultWarrantyMonths: 24, defaultReorderLevel: 3,
      description: `${name} collection crafted for residential and commercial spaces.`, imageUrl, active: true,
      createdAt: daysAgoISO(340), updatedAt: ts,
    })),
  ];

  // 6. Suppliers (12)
  const supplierDefs = [
    ['SP-001', 'Malabar Teak Timbers', 'Timber', 'Rajan Menon', 'Thrissur'],
    ['SP-002', 'Century Ply & Boards Depot', 'Plywood & Board', 'Vinod Sharma', 'Coimbatore'],
    ['SP-003', 'Hettich Hardware Distributors', 'Hardware', 'Anand Kulkarni', 'Bengaluru'],
    ['SP-004', 'Kanchipuram Loom Upholstery', 'Upholstery Fabric', 'Meenakshi R', 'Erode'],
    ['SP-005', 'SleepWell Foam & Latex Co.', 'Foam', 'Suresh Iyer', 'Salem'],
    ['SP-006', 'Deccan Veneers & Laminates', 'Plywood & Board', 'Mahesh Patel', 'Chennai'],
    ['SP-007', 'GreenWood Sheesham Mills', 'Timber', 'Kiran Joshi', 'Jodhpur'],
    ['SP-008', 'RestComfort Mattress Agency', 'Mattress Distributor', 'Pradeep Nair', 'Coimbatore'],
    ['SP-009', 'Apex Corrugated Packaging', 'Packaging', 'Balaji M', 'Erode'],
    ['SP-010', 'Nordic Home Wholesale India', 'Furniture Wholesaler', 'Neha Kapoor', 'Bengaluru'],
    ['SP-011', 'Ebco Architectural Fittings', 'Hardware', 'Ravi Verma', 'Chennai'],
    ['SP-012', 'Asian Wood Finishes Supply', 'Hardware', 'Ganesh S', 'Salem'],
  ] as const;
  const suppliers: Supplier[] = supplierDefs.map(([code, name, category, contactPerson, city], idx) => ({
    id: `sup-${idx + 1}`, code, name, category: category as Supplier['category'],
    contactPerson, phone: `+91 00000 3${String(idx + 1).padStart(4, '0')}`,
    email: `${code.toLowerCase()}@supplier.demo`, city,
    address: `Industrial Zone ${idx + 1}, ${city} (Demo Address)`,
    paymentTermsDays: idx % 2 === 0 ? 30 : 45,
    leadTimeDays: 5 + (idx % 10),
    creditLimitPaise: rupeesToPaise(500000 + idx * 100000),
    openingBalancePaise: rupeesToPaise(idx % 3 === 0 ? 25000 : 0),
    active: true, createdAt: daysAgoISO(300 - idx * 5), updatedAt: ts,
  }));

  // 7. Material & Finish Library (18)
  const materialDefs = [
    ['MF-01', 'Burma Teak Wood', 'Wood', 'cft', 'Honey Amber', '#8C5B32', '50 mm', 'Natural Oil'],
    ['MF-02', 'Indian Sheesham Wood', 'Wood', 'cft', 'Warm Chestnut', '#6F4528', '45 mm', 'Satin Wax'],
    ['MF-03', 'Rubber Wood Kiln-Dried', 'Wood', 'cft', 'Pale Blonde', '#C9A87C', '38 mm', 'Clear Lacquer'],
    ['MF-04', 'European White Oak', 'Wood', 'cft', 'Light Oak', '#BFA07A', '40 mm', 'Matte PU'],
    ['MF-05', 'BWP Marine Plywood 18mm', 'Board', 'sheets', 'Natural Birch', '#D2BA95', '18 mm', 'Raw Calibrated'],
    ['MF-06', 'Commercial MR Plywood 12mm', 'Board', 'sheets', 'Cream', '#DFCCA8', '12 mm', 'Sanded'],
    ['MF-07', 'HDHMR Moisture Board 18mm', 'Board', 'sheets', 'Green Core', '#7C8E75', '18 mm', 'Raw'],
    ['MF-08', 'Nordic Walnut Laminate', 'Surface Finish', 'sheets', 'Deep Walnut', '#5B402D', '1 mm', 'Matte Suede'],
    ['MF-09', 'Warm Sand Acrylic Laminate', 'Surface Finish', 'sheets', 'Warm Sand', '#DCCAB3', '1.5 mm', 'High Gloss'],
    ['MF-10', 'Olive Velvet Upholstery', 'Upholstery', 'lm', 'Forest Olive', '#465642', '420 gsm', 'Woven Velvet'],
    ['MF-11', 'Terracotta Linen Fabric', 'Upholstery', 'lm', 'Terracotta', '#C17C59', '310 gsm', 'Textured Linen'],
    ['MF-12', 'Espresso Leatherette', 'Upholstery', 'lm', 'Espresso', '#3B2C24', '1.2 mm', 'Pebble Grain'],
    ['MF-13', 'Oatmeal Cotton Bouclé', 'Upholstery', 'lm', 'Oatmeal', '#E4DACB', '480 gsm', 'Looped Bouclé'],
    ['MF-14', 'PU Clear Matte Topcoat', 'Surface Finish', 'L', 'Transparent', '#EEECE6', '—', 'Dead Matte'],
    ['MF-15', 'Soft-Close Concealed Hinges', 'Hardware', 'pcs', 'Brushed Nickel', '#9EA3A6', '35 mm cup', 'Nickel Plated'],
    ['MF-16', 'Telescopic Drawer Channel 18"', 'Hardware', 'pcs', 'Zinc Silver', '#B5BAC0', '450 mm', 'Ball Bearing'],
    ['MF-17', 'Hydraulic Bed Lift Mechanism', 'Hardware', 'pcs', 'Matte Black', '#2F3335', '1200 mm', 'Powder Coated'],
    ['MF-18', 'Brushed Brass Cabinet Handle', 'Hardware', 'pcs', 'Antique Brass', '#B6934B', '160 mm', 'Brushed Satin'],
  ] as const;
  const materials: MaterialFinish[] = materialDefs.map(([code, name, category, unit, colour, swatchHex, thickness, surfaceFinish], idx) => ({
    id: `mf-${idx + 1}`, code, name, category: category as MaterialFinish['category'],
    unit: unit as MaterialFinish['unit'], colour, swatchHex, thickness, surfaceFinish,
    supplierId: pick(suppliers, idx).id,
    standardCostPaise: rupeesToPaise(idx < 4 ? 2200 + idx * 650 : idx < 9 ? 1600 + idx * 250 : idx < 13 ? 480 + idx * 45 : 190 + idx * 90),
    reorderLevel: 10,
    imageUrl: idx < 4 ? FURNITURE_IMAGES.wood : FURNITURE_IMAGES.fabric,
    notes: `Standard showroom & workshop specification for ${name}.`,
    active: true, createdAt: daysAgoISO(300), updatedAt: ts,
  }));

  // 8. Raw Materials (20)
  const rawMaterialDefs = [
    ['RM-001', 'Burma Teak Planks (Seasoned)', 'Solid Wood', 'cft', 48, 12, 18, 4200],
    ['RM-002', 'Sheesham Wood Beams', 'Solid Wood', 'cft', 62, 14, 20, 2600],
    ['RM-003', 'Rubber Wood Finger-Joint Board', 'Solid Wood', 'sheets', 34, 6, 12, 3100],
    ['RM-004', 'BWP Marine Plywood 18mm (8x4)', 'Plywood & Board', 'sheets', 86, 22, 25, 2450],
    ['RM-005', 'Commercial MR Plywood 12mm (8x4)', 'Plywood & Board', 'sheets', 54, 15, 20, 1650],
    ['RM-006', 'HDHMR Board 18mm (8x4)', 'Plywood & Board', 'sheets', 28, 12, 20, 2200],
    ['RM-007', 'Back Panel Ply 6mm (8x4)', 'Plywood & Board', 'sheets', 42, 8, 15, 820],
    ['RM-008', 'Nordic Walnut Laminate 1mm', 'Laminate & Veneer', 'sheets', 36, 10, 18, 1180],
    ['RM-009', 'Warm Sand Matte Laminate', 'Laminate & Veneer', 'sheets', 14, 8, 15, 1320],
    ['RM-010', 'Natural Teak Veneer Sheet', 'Laminate & Veneer', 'sheets', 22, 6, 10, 1850],
    ['RM-011', 'Olive Velvet Fabric (54")', 'Upholstery & Foam', 'lm', 64, 18, 25, 620],
    ['RM-012', 'Terracotta Linen Fabric (54")', 'Upholstery & Foam', 'lm', 18, 10, 20, 540],
    ['RM-013', 'Espresso Leatherette Roll', 'Upholstery & Foam', 'lm', 46, 8, 15, 480],
    ['RM-014', 'HR PU Foam 40D (4" thick)', 'Upholstery & Foam', 'sheets', 26, 6, 10, 2150],
    ['RM-015', 'Soft-Close Hinges (Pair)', 'Hardware', 'pcs', 240, 60, 80, 260],
    ['RM-016', 'Telescopic Drawer Channels 18"', 'Hardware', 'pcs', 110, 32, 40, 420],
    ['RM-017', 'Hydraulic Storage Lift Kit', 'Hardware', 'pcs', 9, 4, 10, 3400],
    ['RM-018', 'Antique Brass Handles 160mm', 'Hardware', 'pcs', 165, 24, 50, 185],
    ['RM-019', 'PU Wood Sealer & Matte Polish', 'Polish & Adhesive', 'L', 44, 10, 18, 690],
    ['RM-020', 'Corrugated Foam Edge Guard Roll', 'Packaging', 'rolls', 19, 4, 12, 850],
  ] as const;
  const rawMaterials: RawMaterial[] = rawMaterialDefs.map(([code, name, category, unit, physicalQty, allocatedQty, reorderLevel, costRs], idx) => ({
    id: `rm-${idx + 1}`, code, name, category: category as RawMaterial['category'],
    unit: unit as RawMaterial['unit'], physicalQty, allocatedQty, reorderLevel,
    avgCostPaise: rupeesToPaise(costRs),
    warehouseId: 'wh-erode-raw',
    supplierId: pick(suppliers, idx).id,
    active: true, createdAt: daysAgoISO(240), updatedAt: ts,
  }));

  // 9. Furniture Products (24 flagship products) + Variants (48)
  const productDefs = [
    ['LEO-BED-0001', 'Heritage Teak King Size Bed', 'cat-beds', 'Teak Wood', 'Walnut', 31500, 48500, 1980, 2130, 1050, FURNITURE_IMAGES.bed, 'Ready-Made', true],
    ['LEO-SOF-0002', 'Nordic Oak Three-Seater Sofa', 'cat-sofas', 'European Oak', 'Olive Velvet', 29000, 46900, 2150, 860, 880, FURNITURE_IMAGES.sofa, 'Ready-Made', false],
    ['LEO-SOF-0003', 'Modern Fabric L-Shaped Sofa', 'cat-sofas', 'Rubber Wood', 'Terracotta Linen', 42000, 68500, 2780, 1750, 850, FURNITURE_IMAGES.sectional, 'Configurable', true],
    ['LEO-DIN-0004', 'Scandinavian Six-Seater Dining Set', 'cat-dintables', 'Sheesham Wood', 'Natural Oil', 36000, 56900, 1800, 900, 760, FURNITURE_IMAGES.dining, 'Ready-Made', true],
    ['LEO-TVU-0005', 'Urban Walnut TV Entertainment Unit', 'cat-tvunit', 'BWP Plywood', 'Nordic Walnut', 14200, 24500, 1800, 420, 480, FURNITURE_IMAGES.tvUnit, 'Ready-Made', true],
    ['LEO-WRD-0006', 'Elegant Sliding Door Wardrobe', 'cat-wardrobes', 'HDHMR Board', 'Warm Sand', 34000, 54000, 1800, 2100, 600, FURNITURE_IMAGES.wardrobe, 'Made-to-Order', true],
    ['LEO-OCH-0007', 'Executive Leather Office Chair', 'cat-chairs', 'Steel & Leatherette', 'Espresso', 8400, 14900, 660, 1180, 650, FURNITURE_IMAGES.officeChair, 'Ready-Made', false],
    ['LEO-CFT-0008', 'Classic Wooden Coffee Table', 'cat-coffee', 'Sheesham Wood', 'Walnut Polish', 6800, 11900, 1100, 420, 600, FURNITURE_IMAGES.coffeeTable, 'Ready-Made', false],
    ['LEO-BED-0009', 'Premium Hydraulic Storage Bed', 'cat-beds', 'Teak Wood', 'Natural Matte', 38500, 59900, 1950, 2100, 1100, FURNITURE_IMAGES.bed2, 'Ready-Made', true],
    ['LEO-DSK-0010', 'Contemporary Office Workstation', 'cat-desks', 'Engineered Wood', 'Oak Laminate', 11500, 19500, 1500, 750, 750, FURNITURE_IMAGES.desk, 'Ready-Made', true],
    ['LEO-REC-0011', 'Upholstered Accent Chair', 'cat-recliners', 'Teak & Bouclé', 'Oatmeal', 10200, 17800, 740, 820, 780, FURNITURE_IMAGES.armchair, 'Ready-Made', false],
    ['LEO-CRK-0012', 'Premium Dining Buffet Cabinet', 'cat-crockery', 'Teak Wood', 'Walnut Finish', 21500, 34900, 1500, 850, 450, FURNITURE_IMAGES.cabinet, 'Ready-Made', true],
    ['LEO-MTR-0013', 'Orthopaedic Queen Size Mattress', 'cat-mattress', 'HR Foam & Latex', 'Knitted Cotton', 11800, 20500, 1524, 1981, 200, FURNITURE_IMAGES.bed2, 'Mattress', false],
    ['LEO-DSK-0014', 'Minimal Study Desk', 'cat-desks', 'Rubber Wood', 'Natural Finish', 7900, 13800, 1200, 750, 600, FURNITURE_IMAGES.desk, 'Ready-Made', true],
    ['LEO-STR-0015', 'Walnut Bookshelf Tower', 'cat-storage', 'Sheesham Wood', 'Walnut Polish', 12400, 21500, 900, 1950, 350, FURNITURE_IMAGES.cabinet, 'Ready-Made', true],
    ['LEO-MKC-0016', 'Modular Kitchen Base Cabinet', 'cat-modkitchen', 'BWP Marine Ply', 'Warm Sand', 18000, 29500, 1800, 850, 600, FURNITURE_IMAGES.kitchen, 'Made-to-Order', true],
    ['LEO-STR-0017', 'Compact Shoe Storage Cabinet', 'cat-storage', 'MDF & Laminate', 'Teak Matte', 5200, 9400, 800, 1050, 340, FURNITURE_IMAGES.cabinet, 'Ready-Made', false],
    ['LEO-GRD-0018', 'Natural Finish Outdoor Bench', 'cat-garden', 'Burma Teak', 'Outdoor Oil', 9800, 16900, 1500, 850, 580, FURNITURE_IMAGES.outdoor, 'Ready-Made', false],
    ['LEO-BED-0019', 'Solid Wood Bedside Cabinet', 'cat-beds', 'Sheesham Wood', 'Honey Teak', 4200, 7600, 480, 520, 400, FURNITURE_IMAGES.bed, 'Accessory', false],
    ['LEO-DSK-0020', 'Custom Reception Counter', 'cat-desks', 'BWP Ply & Veneer', 'Walnut & Brass', 44000, 72000, 2400, 1100, 700, FURNITURE_IMAGES.desk, 'Made-to-Order', true],
    ['LEO-SOF-0021', 'Emerald Velvet Loveseat', 'cat-sofas', 'Rubber Wood', 'Forest Olive', 19500, 32900, 1550, 840, 820, FURNITURE_IMAGES.sofa, 'Ready-Made', false],
    ['LEO-DIN-0022', 'Round Four-Seater Bistro Set', 'cat-dintables', 'European Oak', 'Natural Matte', 22000, 35500, 1100, 760, 1100, FURNITURE_IMAGES.dining, 'Ready-Made', true],
    ['LEO-REC-0023', 'Plush Single Manual Recliner', 'cat-recliners', 'Steel & Fabric', 'Warm Taupe', 16500, 27900, 860, 1020, 920, FURNITURE_IMAGES.armchair, 'Ready-Made', false],
    ['LEO-WRD-0024', 'Three-Door Hinged Wardrobe', 'cat-wardrobes', 'HDHMR Board', 'Oak Matte', 26500, 42500, 1350, 2050, 560, FURNITURE_IMAGES.wardrobe, 'Ready-Made', true],
  ] as const;

  const products: FurnitureProduct[] = [];
  const variants: ProductVariant[] = [];

  productDefs.forEach(([sku, name, categoryId, woodType, finish, costRs, priceRs, w, h, d, imageUrl, productType, installReq], idx) => {
    const pid = `prod-${idx + 1}`;
    const branch = pick(branches, idx);
    const wh = branch.id === 'br-erode' ? 'wh-erode-main' : branch.id === 'br-salem' ? 'wh-salem-store' : 'wh-cbe-dc';
    products.push({
      id: pid, sku, barcode: `8901234${String(10000 + idx)}`, name, categoryId,
      subCategoryName: categories.find((c) => c.id === categoryId)?.name ?? 'Furniture',
      collection: idx % 3 === 0 ? 'Heritage Craft' : idx % 3 === 1 ? 'Nordic Living' : 'Urban Studio',
      manufacturer: 'LEO Woodcraft Studio',
      supplierId: pick(suppliers, idx).id,
      productType: productType as FurnitureProduct['productType'],
      description: `${name} crafted with ${woodType} and ${finish} finish. Engineered for everyday durability and timeless proportions.`,
      widthMm: w, heightMm: h, depthMm: d, weightKg: 18 + (idx % 6) * 14,
      primaryMaterial: woodType, secondaryMaterial: 'Hardware & Joinery', woodType,
      upholstery: finish, finish, colour: finish,
      purchaseCostPaise: rupeesToPaise(costRs), sellingPricePaise: rupeesToPaise(priceRs),
      mrpPaise: rupeesToPaise(Math.round(priceRs * 1.15)),
      taxPercent: 18, warrantyMonths: idx % 2 === 0 ? 24 : 36,
      installationRequired: installReq, deliveryRequired: true,
      branchId: branch.id, warehouseId: wh, reorderLevel: 3, imageUrl,
      status: 'Active', createdAt: daysAgoISO(200 - idx * 3), updatedAt: ts,
    });

    const vFinishes = idx % 2 === 0 ? [finish, 'Natural Matte'] : [finish, 'Walnut Polish'];
    vFinishes.forEach((vf, vIdx) => {
      const stockQty = 4 + ((idx + vIdx * 3) % 9);
      const reservedQty = vIdx === 0 && idx < 10 ? 1 + (idx % 2) : 0;
      variants.push({
        id: `var-${idx + 1}-${vIdx + 1}`,
        productId: pid,
        sku: `${sku}-V${vIdx + 1}`,
        barcode: `8901234${String(10000 + idx)}${vIdx + 1}`,
        name: `${vf}${vIdx === 0 && categoryId === 'cat-beds' ? ' / With Storage' : vIdx === 1 && categoryId === 'cat-beds' ? ' / Without Storage' : ''}`,
        attributes: {
          finish: vf,
          colour: vf,
          woodType,
          storage: categoryId === 'cat-beds' ? (vIdx === 0 ? 'Hydraulic Storage' : 'No Storage') : undefined,
        },
        widthMm: w, heightMm: h, depthMm: d,
        purchaseCostPaise: rupeesToPaise(costRs + vIdx * 1200),
        sellingPricePaise: rupeesToPaise(priceRs + vIdx * 2000),
        stockQty, reservedQty, damagedQty: idx === 4 && vIdx === 1 ? 1 : 0,
        inTransitQty: idx === 1 && vIdx === 0 ? 2 : 0,
        reorderLevel: 2, warehouseId: wh, active: true,
        createdAt: daysAgoISO(200 - idx * 3), updatedAt: ts,
      });
    });
  });

  // 10. Customers (28)
  const customerNames = [
    ['Meera Subramanian', 'Erode', 'Residential'],
    ['Arunachalam Textiles Pvt Ltd', 'Erode', 'Corporate'],
    ['Kavitha Design Studio', 'Coimbatore', 'Interior Designer'],
    ['Nagarajan & Sons', 'Salem', 'Commercial'],
    ['Sangeetha Balakrishnan', 'Coimbatore', 'Residential'],
    ['Vikramaditya Builders', 'Erode', 'Builder'],
    ['Revathi Ramachandran', 'Salem', 'Residential'],
    ['Prashanth Architects', 'Coimbatore', 'Architect'],
    ['Dr. Shankar Clinic', 'Erode', 'Commercial'],
    ['Deepa Venkatraman', 'Salem', 'Residential'],
    ['Kovai Tech Park Offices', 'Coimbatore', 'Corporate'],
    ['Anbazhagan Murthy', 'Erode', 'Residential'],
    ['Bharani Homes & Interiors', 'Salem', 'Interior Designer'],
    ['Sujatha Krishnan', 'Coimbatore', 'Residential'],
    ['Gowtham Rajendran', 'Erode', 'Residential'],
    ['Sri Lakshmi Hospitality', 'Salem', 'Commercial'],
    ['Nandhini Selvaraj', 'Coimbatore', 'Residential'],
    ['Madurai Wholesale Mart', 'Erode', 'Wholesale'],
    ['Jeyanthi Kumar', 'Salem', 'Residential'],
    ['Vellore Residency Project', 'Coimbatore', 'Builder'],
    ['Raghavendra Rao', 'Erode', 'Residential'],
    ['Abinaya Interiors', 'Salem', 'Interior Designer'],
    ['Karthikeyan Palanisamy', 'Coimbatore', 'Residential'],
    ['Chola Corporate Suites', 'Erode', 'Corporate'],
    ['Pavithra Dhamodaran', 'Salem', 'Residential'],
    ['Saranya Muthusamy', 'Coimbatore', 'Residential'],
    ['Velavan Hardware Traders', 'Erode', 'Commercial'],
    ['Latha Srinivasan', 'Salem', 'Residential'],
  ] as const;

  const customers: Customer[] = customerNames.map(([name, city, type], idx) => ({
    id: `cust-${idx + 1}`,
    code: `CUS-${String(idx + 1).padStart(4, '0')}`,
    name, phone: `+91 00000 5${String(idx + 1).padStart(4, '0')}`,
    email: `customer${idx + 1}@example.demo`, city,
    billingAddress: `${12 + idx * 3} Anna Nagar, ${city} (Demo)`,
    deliveryAddress: `${12 + idx * 3} Anna Nagar, ${city} (Demo)`,
    type: type as Customer['type'],
    preferredCategory: pick(['Living Room', 'Bedroom', 'Dining Room', 'Office Furniture', 'Modular Furniture'], idx),
    creditLimitPaise: rupeesToPaise(type === 'Corporate' || type === 'Builder' ? 800000 : 200000),
    paymentTermsDays: type === 'Corporate' ? 30 : 15,
    branchId: city === 'Erode' ? 'br-erode' : city === 'Salem' ? 'br-salem' : 'br-cbe',
    notes: 'Fictional demonstration customer record.',
    active: true, createdAt: daysAgoISO(190 - idx * 4), updatedAt: ts,
  }));

  // 11. Invoices (28), Sales Orders (22), Payments (28), Warranties (18)
  const invoices: SalesInvoice[] = [];
  const salesOrders: SalesOrder[] = [];
  const payments: Payment[] = [];
  const warranties: Warranty[] = [];
  const stockMovements: StockMovement[] = [];

  variants.slice(0, 20).forEach((v, i) => {
    stockMovements.push({
      id: `mv-open-${i + 1}`, movementNo: `MOV-OPEN-${String(i + 1).padStart(3, '0')}`,
      date: daysAgoISO(120), itemType: 'variant', itemId: v.id,
      itemName: `${products.find((p) => p.id === v.productId)?.name ?? ''} (${v.name})`,
      skuOrCode: v.sku, qty: v.stockQty + 2, unit: 'pcs',
      fromLocation: 'Initial Setup', toLocation: v.warehouseId,
      movementType: 'Opening Stock', referenceDoc: 'OP-2026',
      performedBy: 'Karthik Sundaram', branchId: products.find((p) => p.id === v.productId)?.branchId ?? 'br-erode',
      notes: 'Opening showroom inventory balance.', createdAt: daysAgoISO(120), updatedAt: ts,
    });
  });

  for (let i = 0; i < 28; i++) {
    const cust = pick(customers, i);
    const v1 = pick(variants, i * 2);
    const p1 = products.find((p) => p.id === v1.productId)!;
    const qty = 1 + (i % 2);
    const discPct = i % 4 === 0 ? 5 : 0;
    const gross = v1.sellingPricePaise * qty;
    const disc = Math.round((gross * discPct) / 100);
    const net = gross - disc;
    const tax = Math.round(net * 0.18);
    const deliv = i % 3 === 0 ? 0 : rupeesToPaise(750);
    const inst = p1.installationRequired ? rupeesToPaise(1200) : 0;
    const total = net + tax + deliv + inst;
    const cogs = v1.purchaseCostPaise * qty;
    const paid = i < 19 ? total : i < 24 ? Math.round(total * 0.55) : 0;
    const status: SalesInvoice['status'] = paid >= total ? 'Paid' : paid > 0 ? 'Partially Paid' : 'Finalised';
    const invDate = daysAgoISO(Math.max(1, 55 - i * 2));
    const invNo = `LEO-INV-${String(1001 + i)}`;

    const line: DocumentLine = {
      id: `ln-${i + 1}`, itemType: 'variant', productId: p1.id, variantId: v1.id,
      sku: v1.sku, name: p1.name, specification: v1.name, qty,
      unitPricePaise: v1.sellingPricePaise, discountPercent: discPct, taxPercent: 18,
      lineTotalPaise: net + tax,
    };

    const inv: SalesInvoice = {
      id: `inv-${i + 1}`, invoiceNo: invNo, customerId: cust.id, customerName: cust.name,
      branchId: cust.branchId, warehouseId: p1.warehouseId,
      salesOrderId: i < 22 ? `so-${i + 1}` : undefined,
      date: invDate, dueDate: daysFromNowISO(15 - i),
      lines: [line], subtotalPaise: gross, discountPaise: disc,
      deliveryChargePaise: deliv, installationChargePaise: inst,
      taxPaise: tax, roundingPaise: 0, totalPaise: total,
      costOfGoodsPaise: cogs, amountPaidPaise: paid, advanceAllocatedPaise: 0,
      returnAdjustedPaise: 0, status,
      fulfilmentType: i % 3 === 0 ? 'Immediate Handover' : p1.installationRequired ? 'Delivery & Installation' : 'Delivery',
      isCustomOrderInvoice: i % 6 === 5,
      notes: 'Demonstration invoice — not a valid tax invoice.',
      createdAt: invDate, updatedAt: ts,
    };
    invoices.push(inv);

    if (i < 22) {
      salesOrders.push({
        id: `so-${i + 1}`, orderNo: `LEO-SO-${String(501 + i)}`, customerId: cust.id, customerName: cust.name,
        branchId: cust.branchId, warehouseId: p1.warehouseId, orderDate: invDate,
        expectedDeliveryDate: daysFromNowISO(i % 5 === 0 ? -2 : 4 + (i % 7)),
        lines: [line], subtotalPaise: gross, discountPaise: disc,
        deliveryChargePaise: deliv, installationChargePaise: inst, taxPaise: tax, totalPaise: total,
        advanceReceivedPaise: Math.round(paid * 0.4),
        fulfilmentType: inv.fulfilmentType,
        status: i < 12 ? 'Delivered' : i < 16 ? 'Dispatched' : i < 19 ? 'Ready for Dispatch' : 'Stock Allocated',
        paymentStatus: paid >= total ? 'Paid' : paid > 0 ? 'Partial' : 'Unpaid',
        assignedStaffName: pick(['Priya Venkatesh', 'Deepak Raj', 'Divya Bharathi', 'Harish Balaji'], i),
        notes: 'Standard showroom sales order.', createdAt: invDate, updatedAt: ts,
      });
    }

    if (paid > 0) {
      payments.push({
        id: `pay-${i + 1}`, receiptNo: `LEO-RCP-${String(3001 + i)}`, type: 'customer_payment',
        partyId: cust.id, partyName: cust.name, invoiceId: inv.id, invoiceNo: invNo,
        branchId: cust.branchId, date: invDate, amountPaise: paid,
        mode: pick(['UPI', 'Bank Transfer', 'Credit Card', 'Cash', 'Debit Card'], i),
        reference: `DEMO-TXN-${10000 + i}`, notes: 'Recorded demonstration payment.',
        createdAt: invDate, updatedAt: ts,
      });
    }

    if (i < 18) {
      warranties.push({
        id: `war-${i + 1}`, warrantyNo: `LEO-WAR-${String(7001 + i)}`,
        customerId: cust.id, customerName: cust.name, invoiceNo: invNo,
        productName: p1.name, sku: v1.sku, startDate: invDate,
        durationMonths: p1.warrantyMonths,
        expiryDate: daysFromNowISO(p1.warrantyMonths * 30 - 30),
        coverageNotes: 'Covers structural manufacturing defects and hardware mechanisms under normal indoor use.',
        status: i === 2 ? 'Claim Registered' : 'Active', createdAt: invDate, updatedAt: ts,
      });
    }
  }

  // 12. Enquiries (18) & Quotations (14) & Reservations (8) & Advances (10) & Sales Returns (4)
  const enquiries: CustomerEnquiry[] = Array.from({ length: 18 }, (_, i) => ({
    id: `enq-${i + 1}`, enquiryNo: `LEO-ENQ-${String(201 + i)}`,
    customerId: pick(customers, i).id, customerName: pick(customers, i).name,
    phone: pick(customers, i).phone, date: daysAgoISO(25 - (i % 18)),
    source: pick(['Showroom Visit', 'Referral', 'Website Enquiry', 'Exhibition', 'Phone Enquiry'], i),
    category: pick(['Living Room', 'Bedroom', 'Modular Furniture', 'Office Furniture', 'Dining Room'], i),
    roomType: pick(['Master Bedroom', 'Living Room', 'Kitchen', 'Home Office', 'Dining Hall'], i),
    budgetRange: pick(['₹40K – ₹75K', '₹75K – ₹1.5L', '₹1.5L – ₹3L', '₹3L+'], i),
    estimatedQty: 1 + (i % 4), expectedPurchaseDate: daysFromNowISO(7 + i * 2),
    assignedStaffId: pick(['st-04', 'st-05', 'st-06'], i),
    followUpDate: daysFromNowISO((i % 5) - 1),
    branchId: pick(customers, i).branchId,
    isCustom: i % 3 === 0,
    status: pick(['New', 'Contacted', 'Requirement Collected', 'Quotation Sent', 'Negotiation', 'Converted'], i),
    notes: 'Customer interested in warm walnut & natural teak finishes.', createdAt: daysAgoISO(25 - i), updatedAt: ts,
  }));

  const quotations: Quotation[] = Array.from({ length: 14 }, (_, i) => {
    const cust = pick(customers, i + 2);
    const p = pick(products, i);
    const qty = 1 + (i % 2);
    const sub = p.sellingPricePaise * qty;
    const tax = Math.round(sub * 0.18);
    return {
      id: `qtn-${i + 1}`, quotationNo: `LEO-QTN-${String(801 + i)}`, revision: i % 3 === 0 ? 2 : 1,
      customerId: cust.id, customerName: cust.name, branchId: cust.branchId,
      date: daysAgoISO(20 - i), expiryDate: daysFromNowISO(10 + i),
      lines: [{ id: `ql-${i}`, itemType: 'variant', productId: p.id, sku: p.sku, name: p.name, specification: p.finish, qty, unitPricePaise: p.sellingPricePaise, discountPercent: 5, taxPercent: 18, lineTotalPaise: sub + tax }],
      subtotalPaise: sub, discountPaise: Math.round(sub * 0.05),
      deliveryChargePaise: rupeesToPaise(750), installationChargePaise: rupeesToPaise(1200),
      taxPaise: tax, totalPaise: Math.round(sub * 0.95) + tax + rupeesToPaise(1950),
      expectedDeliveryDate: daysFromNowISO(14 + i), paymentTerms: '40% Advance, 60% before dispatch',
      status: pick(['Issued', 'Under Negotiation', 'Accepted', 'Draft', 'Converted', 'Issued'], i),
      notes: 'Valid for 15 days. Prices illustrative.', createdAt: daysAgoISO(20 - i), updatedAt: ts,
    };
  });

  const reservations: Reservation[] = Array.from({ length: 8 }, (_, i) => {
    const cust = pick(customers, i + 4);
    const v = pick(variants, i * 2);
    const p = products.find((x) => x.id === v.productId)!;
    return {
      id: `res-${i + 1}`, reservationNo: `LEO-RES-${String(101 + i)}`,
      customerId: cust.id, customerName: cust.name, productId: p.id, variantId: v.id,
      itemName: `${p.name} (${v.name})`, qty: 1, branchId: cust.branchId,
      date: daysAgoISO(5 - (i % 4)), expiryDate: daysFromNowISO(2 + i),
      quotedPricePaise: v.sellingPricePaise, advancePaise: rupeesToPaise(5000),
      salespersonName: pick(['Priya Venkatesh', 'Deepak Raj', 'Divya Bharathi'], i),
      status: i < 5 ? 'Active' : i === 5 ? 'Converted' : 'Released',
      notes: 'Hold pending customer site readiness.', createdAt: daysAgoISO(4), updatedAt: ts,
    };
  });

  const advances: CustomerAdvance[] = Array.from({ length: 10 }, (_, i) => {
    const cust = pick(customers, i + 1);
    const amt = rupeesToPaise(15000 + i * 5000);
    return {
      id: `adv-${i + 1}`, receiptNo: `LEO-ADV-${String(401 + i)}`,
      customerId: cust.id, customerName: cust.name, branchId: cust.branchId,
      date: daysAgoISO(18 - i), relatedRef: i % 2 === 0 ? `LEO-CO-${101 + i}` : `LEO-QTN-${801 + i}`,
      mode: pick(['UPI', 'Bank Transfer', 'Credit Card', 'Cash'], i),
      amountPaise: amt, allocatedPaise: i < 3 ? Math.round(amt * 0.6) : 0, refundedPaise: 0,
      notes: 'Customer advance held separately from recognised revenue.', createdAt: daysAgoISO(18 - i), updatedAt: ts,
    };
  });

  const salesReturns: SalesReturn[] = [
    { id: 'sr-1', returnNo: 'LEO-SR-001', invoiceId: 'inv-4', invoiceNo: 'LEO-INV-1004', customerId: customers[3].id, customerName: customers[3].name, branchId: 'br-salem', date: daysAgoISO(9), itemName: products[3].name, qty: 1, reason: 'Damaged on Delivery', condition: 'Repairable', refundAmountPaise: rupeesToPaise(12000), refundMethod: 'Replacement', status: 'Approved', notes: 'Minor edge dent noticed during unboxing.' , createdAt: daysAgoISO(9), updatedAt: ts},
    { id: 'sr-2', returnNo: 'LEO-SR-002', invoiceId: 'inv-7', invoiceNo: 'LEO-INV-1007', customerId: customers[6].id, customerName: customers[6].name, branchId: 'br-salem', date: daysAgoISO(6), itemName: products[7].name, qty: 1, reason: 'Incorrect Variant', condition: 'Resaleable', refundAmountPaise: rupeesToPaise(11900), refundMethod: 'Store Credit', status: 'Completed', notes: 'Swapped for darker walnut finish.', createdAt: daysAgoISO(6), updatedAt: ts },
    { id: 'sr-3', returnNo: 'LEO-SR-003', invoiceId: 'inv-10', invoiceNo: 'LEO-INV-1010', customerId: customers[9].id, customerName: customers[9].name, branchId: 'br-salem', date: daysAgoISO(3), itemName: products[10].name, qty: 1, reason: 'Approved Customer Return', condition: 'Resaleable', refundAmountPaise: rupeesToPaise(17800), refundMethod: 'Refund', status: 'Pending', notes: 'Did not fit stairwell clearance.', createdAt: daysAgoISO(3), updatedAt: ts },
  ];

  // 13. Custom Furniture Orders (12), Measurements (10), Design Approvals (10), BOMs (8), Production Orders (10), Workshop Jobs (22), QC (8)
  const customStages: CustomOrder['stage'][] = ['Design', 'Material Allocation', 'Cutting', 'Assembly', 'Finishing', 'Quality Check', 'Ready', 'Delivered'];
  const customDefs = [
    ['Floor-to-Ceiling Sliding Wardrobe', 'Master Bedroom', 'BWP Marine Ply', 'Warm Sand Laminate', 2700, 2600, 620, 145000],
    ['Modular L-Shaped Kitchen', 'Kitchen', 'HDHMR Board', 'Olive & Oak Acrylic', 3600, 2400, 650, 285000],
    ['Bespoke 8-Seater Teak Dining Table', 'Dining Hall', 'Burma Teak', 'Natural Oil', 2400, 760, 1050, 132000],
    ['Floating Walnut TV Feature Unit', 'Living Room', 'BWP Plywood', 'Nordic Walnut Veneer', 3200, 2200, 400, 78000],
    ['Custom Corner L-Sofa in Velvet', 'Living Room', 'Teak Frame & Velvet', 'Forest Olive', 3100, 860, 2100, 98000],
    ['Executive Reception Counter', 'Lobby', 'BWP Ply & Brass', 'Walnut & Antique Brass', 2800, 1120, 720, 115000],
    ['Kids Twin Bunk Bed with Study', 'Kids Bedroom', 'Rubber Wood', 'Matte Sand & Teak', 2100, 1850, 1150, 94000],
    ['Walk-In Closet Organiser', 'Dressing Area', 'HDHMR Board', 'Smoked Oak', 3400, 2500, 580, 198000],
    ['Conference Table 12-Seater', 'Boardroom', 'Sheesham & Steel', 'Deep Walnut PU', 4200, 760, 1350, 168000],
    ['Pooja Mandir Carved Unit', 'Foyer', 'Burma Teak', 'Honey Gloss', 1200, 2250, 500, 86000],
    ['Library Wall Bookshelf', 'Study Room', 'Sheesham Wood', 'Walnut Matte', 2600, 2450, 380, 108000],
    ['Upholstered King Platform Bed', 'Guest Suite', 'Teak & Bouclé', 'Oatmeal', 2050, 1150, 2180, 79000],
  ] as const;

  const customOrders: CustomOrder[] = customDefs.map(([furnitureType, roomType, mat, fin, w, h, d, quoteRs], i) => {
    const cust = pick(customers, i);
    const stage = pick(customStages, i);
    const progMap: Record<CustomOrder['stage'], number> = {
      Design: 15, 'Material Allocation': 30, Cutting: 45, Assembly: 62, Finishing: 78, 'Quality Check': 90, Ready: 96, Delivered: 100, Installed: 100, Closed: 100,
    };
    return {
      id: `co-${i + 1}`, orderNo: `LEO-CO-${String(101 + i)}`, customerId: cust.id, customerName: cust.name,
      branchId: cust.branchId, projectName: `${cust.name.split(' ')[0]} ${roomType} Project`,
      roomType, furnitureType, widthMm: w, heightMm: h, depthMm: d,
      materialPreference: mat, finishPreference: fin, colourPreference: fin,
      hardwareNotes: 'Soft-close hinges & concealed channels', qty: 1,
      estimatedMaterialCostPaise: rupeesToPaise(Math.round(quoteRs * 0.42)),
      estimatedLabourCostPaise: rupeesToPaise(Math.round(quoteRs * 0.16)),
      estimatedHardwareCostPaise: rupeesToPaise(Math.round(quoteRs * 0.08)),
      actualMaterialCostPaise: i >= 2 ? rupeesToPaise(Math.round(quoteRs * (0.4 + (i % 3) * 0.025))) : 0,
      actualLabourCostPaise: i >= 2 ? rupeesToPaise(Math.round(quoteRs * 0.15)) : 0,
      quotedPricePaise: rupeesToPaise(quoteRs),
      advancePaidPaise: rupeesToPaise(Math.round(quoteRs * 0.4)),
      orderDate: daysAgoISO(30 - i * 2),
      expectedCompletionDate: daysFromNowISO(i === 2 ? -2 : 6 + i * 2),
      expectedDeliveryDate: daysFromNowISO(i === 2 ? -1 : 10 + i * 2),
      assignedManagerName: 'Manikandan S', workshopName: 'LEO Erode Woodcraft Workshop',
      priority: i % 4 === 0 ? 'Urgent' : i % 3 === 0 ? 'High' : 'Normal',
      stage,
      status: stage === 'Design' ? 'Awaiting Design Approval' : i === 3 ? 'Material Shortage' : stage === 'Ready' ? 'Ready for Delivery' : stage === 'Delivered' ? 'Completed' : 'Active',
      progressPercent: progMap[stage],
      notes: `Custom specification: ${w} × ${h} × ${d} mm in ${mat}.`,
      createdAt: daysAgoISO(30 - i * 2), updatedAt: ts,
    };
  });

  const measurements: MeasurementRecord[] = customOrders.slice(0, 10).map((co, i) => ({
    id: `ms-${i + 1}`, measurementNo: `LEO-MSR-${String(301 + i)}`,
    customerId: co.customerId, customerName: co.customerName, customOrderId: co.id,
    projectName: co.projectName, roomName: co.roomType,
    propertyType: pick(['Apartment', 'Villa', 'Office', 'Showroom'], i),
    date: daysAgoISO(24 - i), revision: i % 3 === 0 ? 2 : 1,
    measuredBy: pick(['Ramesh Babu', 'Muthuvel G', 'Manikandan S'], i),
    widthMm: co.widthMm, heightMm: co.heightMm, depthMm: co.depthMm,
    wallLengthMm: co.widthMm + 450, doorClearanceMm: 920,
    windowNotes: 'Standard sill height 900 mm from finished floor.',
    accessNotes: 'Lift access verified — panel split required for >2400mm lengths.',
    placementNotes: 'Flush against primary accent wall.', createdAt: daysAgoISO(24 - i), updatedAt: ts,
  }));

  const designApprovals: DesignApproval[] = customOrders.slice(0, 10).map((co, i) => ({
    id: `da-${i + 1}`, designNo: `LEO-DSN-${String(501 + i)}`,
    customOrderId: co.id, customOrderNo: co.orderNo, customerName: co.customerName,
    title: `${co.furnitureType} — Concept Elevations`, revision: i % 3 === 0 ? 2 : 1,
    materialSelection: co.materialPreference, finishSelection: co.finishPreference,
    description: `Architectural elevation & internal partition layout for ${co.furnitureType}.`,
    imageUrl: i % 2 === 0 ? FURNITURE_IMAGES.wardrobe : FURNITURE_IMAGES.kitchen,
    status: i < 2 ? 'Awaiting Review' : i === 4 ? 'Revision Requested' : 'Approved',
    approvedBy: i < 2 || i === 4 ? undefined : 'Priya Venkatesh',
    approvalDate: i < 2 || i === 4 ? undefined : daysAgoISO(15 - i),
    notes: 'Demonstration local approval record.', createdAt: daysAgoISO(20 - i), updatedAt: ts,
  }));

  const boms: BillOfMaterials[] = customOrders.slice(0, 8).map((co, i) => {
    const lines = [
      { materialId: rawMaterials[3].id, materialName: rawMaterials[3].name, unit: rawMaterials[3].unit, qtyPerUnit: 8 + i, wastagePercent: 8, unitCostPaise: rawMaterials[3].avgCostPaise },
      { materialId: rawMaterials[7].id, materialName: rawMaterials[7].name, unit: rawMaterials[7].unit, qtyPerUnit: 6 + (i % 4), wastagePercent: 6, unitCostPaise: rawMaterials[7].avgCostPaise },
      { materialId: rawMaterials[14].id, materialName: rawMaterials[14].name, unit: rawMaterials[14].unit, qtyPerUnit: 12, wastagePercent: 2, unitCostPaise: rawMaterials[14].avgCostPaise },
      { materialId: rawMaterials[15].id, materialName: rawMaterials[15].name, unit: rawMaterials[15].unit, qtyPerUnit: 4, wastagePercent: 0, unitCostPaise: rawMaterials[15].avgCostPaise },
    ];
    const estTotal = lines.reduce((sum, l) => sum + Math.round(l.qtyPerUnit * (1 + l.wastagePercent / 100) * l.unitCostPaise), 0);
    return {
      id: `bom-${i + 1}`, bomNo: `LEO-BOM-${String(601 + i)}`,
      name: `${co.furnitureType} BOM`, customOrderId: co.id, customOrderNo: co.orderNo,
      orderQty: 1, lines, estimatedTotalCostPaise: estTotal,
      status: i < 2 ? 'Draft' : i < 5 ? 'Approved' : 'Allocated',
      notes: 'Estimated planning BOM — deducted only via controlled Material Issue.',
      createdAt: daysAgoISO(18 - i), updatedAt: ts,
    };
  });

  const productionOrders: ProductionOrder[] = customOrders.slice(0, 10).map((co, i) => ({
    id: `po-prod-${i + 1}`, productionNo: `LEO-PRD-${String(901 + i)}`,
    customOrderId: co.id, customOrderNo: co.orderNo, customerName: co.customerName,
    itemName: co.furnitureType, qty: 1, workshop: 'Erode Woodcraft Workshop',
    supervisorName: 'Manikandan S', plannedStart: daysAgoISO(12 - i),
    plannedEnd: co.expectedCompletionDate, priority: co.priority,
    stage: pick(['Cutting', 'Joinery', 'Assembly', 'Polishing', 'Quality Inspection', 'Completed'], i),
    progressPercent: co.progressPercent,
    status: i === 3 ? 'Material Shortage' : i === 5 ? 'Quality Check' : i >= 7 ? 'Completed' : 'In Progress',
    notes: 'Follow approved drawing revision.', createdAt: daysAgoISO(12 - i), updatedAt: ts,
  }));

  const workshopStaffList = staff.filter((s) => s.isWorkshopStaff);
  const workshopJobs: WorkshopJob[] = Array.from({ length: 22 }, (_, i) => {
    const pr = pick(productionOrders, i);
    const ws = pick(workshopStaffList, i);
    return {
      id: `wj-${i + 1}`, jobNo: `LEO-JOB-${String(1201 + i)}`,
      productionOrderId: pr.id, productionNo: pr.productionNo, customOrderNo: pr.customOrderNo,
      componentName: pick(['Carcass & Side Panels', 'Shutter Doors', 'Drawer Boxes', 'Solid Frame Joinery', 'Surface Sanding & Polish', 'Hardware Fitting'], i),
      stage: pick(['Cutting', 'Joinery', 'Assembly', 'Polishing', 'Hardware Install'], i),
      assignedStaffId: ws.id, assignedStaffName: ws.name,
      plannedStart: daysAgoISO(8 - (i % 6)), plannedEnd: daysFromNowISO(2 + (i % 5)),
      estimatedHours: 6 + (i % 8), actualHours: i < 10 ? 5 + (i % 7) : 0,
      status: i < 8 ? 'Completed' : i < 14 ? 'In Progress' : i === 15 ? 'Rework' : 'Assigned',
      notes: 'Verify dimensions against approved sheet before moving stage.',
      createdAt: daysAgoISO(8), updatedAt: ts,
    };
  });

  const qualityInspections: QualityInspection[] = productionOrders.slice(0, 8).map((pr, i) => ({
    id: `qi-${i + 1}`, inspectionNo: `LEO-QC-${String(401 + i)}`,
    customOrderId: pr.customOrderId, customOrderNo: pr.customOrderNo,
    productionNo: pr.productionNo, productName: pr.itemName,
    inspectorName: 'Selvam R', date: daysAgoISO(7 - i),
    passedChecks: i === 3 ? 11 : 14, failedChecks: i === 3 ? 3 : 0,
    dimensionsOk: true, workmanshipOk: i !== 3, finishOk: i !== 3, packagingOk: i >= 4,
    status: i === 3 ? 'Rework Required' : i < 2 ? 'Pending' : 'Passed',
    remarks: i === 3 ? 'Re-sand edge band near bottom shutter hinge.' : 'Passed all local demonstration checklist points.',
    createdAt: daysAgoISO(7 - i), updatedAt: ts,
  }));

  // 14. Purchases: Requisitions (6), POs (10), GRNs (8), Purchase Invoices (8), Purchase Returns (2)
  const purchaseRequisitions: PurchaseRequisition[] = [
    { id: 'prq-1', reqNo: 'LEO-PRQ-001', sourceRef: 'LEO-CO-104', materialId: 'rm-6', materialName: 'HDHMR Board 18mm (8x4)', unit: 'sheets', requiredQty: 30, availableQty: 16, purchaseQty: 20, requiredDate: daysFromNowISO(4), suggestedSupplierId: 'sup-2', suggestedSupplierName: 'Century Ply & Boards Depot', priority: 'Urgent', status: 'Awaiting Approval', reason: 'Material shortage for custom kitchen & wardrobe orders.' , createdAt: daysAgoISO(2), updatedAt: ts},
    { id: 'prq-2', reqNo: 'LEO-PRQ-002', sourceRef: 'LEO-CO-105', materialId: 'rm-12', materialName: 'Terracotta Linen Fabric (54")', unit: 'lm', requiredQty: 28, availableQty: 8, purchaseQty: 25, requiredDate: daysFromNowISO(6), suggestedSupplierId: 'sup-4', suggestedSupplierName: 'Kanchipuram Loom Upholstery', priority: 'High', status: 'Approved', reason: 'Reorder threshold breached.', createdAt: daysAgoISO(3), updatedAt: ts },
    { id: 'prq-3', reqNo: 'LEO-PRQ-003', sourceRef: 'Reorder Alert', materialId: 'rm-17', materialName: 'Hydraulic Storage Lift Kit', unit: 'pcs', requiredQty: 15, availableQty: 5, purchaseQty: 12, requiredDate: daysFromNowISO(7), suggestedSupplierId: 'sup-3', suggestedSupplierName: 'Hettich Hardware Distributors', priority: 'High', status: 'Converted to PO', reason: 'Low stock in Erode Raw Material Store.', createdAt: daysAgoISO(5), updatedAt: ts },
    { id: 'prq-4', reqNo: 'LEO-PRQ-004', sourceRef: 'Reorder Alert', materialId: 'rm-9', materialName: 'Warm Sand Matte Laminate', unit: 'sheets', requiredQty: 25, availableQty: 6, purchaseQty: 20, requiredDate: daysFromNowISO(5), suggestedSupplierId: 'sup-6', suggestedSupplierName: 'Deccan Veneers & Laminates', priority: 'Normal', status: 'Draft', reason: 'Upcoming sliding wardrobe batch.', createdAt: daysAgoISO(1), updatedAt: ts },
  ];

  const purchaseOrders: PurchaseOrder[] = Array.from({ length: 10 }, (_, i) => {
    const sup = pick(suppliers, i);
    const rm = pick(rawMaterials, i * 2);
    const qty = 20 + (i % 4) * 10;
    const sub = rm.avgCostPaise * qty;
    const freight = rupeesToPaise(1500);
    const tax = Math.round(sub * 0.18);
    return {
      id: `po-${i + 1}`, poNo: `LEO-PO-${String(2101 + i)}`, supplierId: sup.id, supplierName: sup.name,
      branchId: 'br-erode', warehouseId: 'wh-erode-raw', orderDate: daysAgoISO(35 - i * 3),
      expectedDeliveryDate: daysFromNowISO(3 + i), itemName: rm.name, itemType: 'material', itemId: rm.id,
      unit: rm.unit, orderedQty: qty, receivedQty: i < 5 ? qty : i < 7 ? Math.round(qty / 2) : 0,
      unitCostPaise: rm.avgCostPaise, freightPaise: freight, taxPaise: tax, totalPaise: sub + freight + tax,
      status: i < 5 ? 'Fully Received' : i < 7 ? 'Partially Received' : i < 9 ? 'Issued' : 'Approved',
      notes: 'Deliver to Erode Raw Material Workshop Store.', createdAt: daysAgoISO(35 - i * 3), updatedAt: ts,
    };
  });

  const goodsReceipts: GoodsReceipt[] = purchaseOrders.slice(0, 7).map((po, i) => ({
    id: `grn-${i + 1}`, grnNo: `LEO-GRN-${String(501 + i)}`, poId: po.id, poNo: po.poNo,
    supplierId: po.supplierId, supplierName: po.supplierName, warehouseId: po.warehouseId,
    date: daysAgoISO(22 - i * 2), itemName: po.itemName, orderedQty: po.orderedQty,
    receivedQty: po.receivedQty, acceptedQty: i === 2 ? po.receivedQty - 2 : po.receivedQty,
    damagedQty: i === 2 ? 2 : 0, rejectedQty: 0, unitCostPaise: po.unitCostPaise,
    packagingCondition: i === 2 ? 'Minor Wear' : 'Good',
    status: i === 2 ? 'Partially Accepted' : 'Stock Registered',
    notes: 'Inspected at warehouse dock.', createdAt: daysAgoISO(22 - i * 2), updatedAt: ts,
  }));

  const purchaseInvoices: PurchaseInvoice[] = goodsReceipts.map((grn, i) => {
    const po = purchaseOrders.find((x) => x.id === grn.poId)!;
    const paid = i < 4 ? po.totalPaise : i < 6 ? Math.round(po.totalPaise * 0.5) : 0;
    return {
      id: `pinv-${i + 1}`, invoiceNo: `LEO-PINV-${String(601 + i)}`,
      supplierInvoiceRef: `SUP-${grn.supplierName.slice(0, 3).toUpperCase()}-${900 + i}`,
      supplierId: grn.supplierId, supplierName: grn.supplierName, branchId: 'br-erode',
      grnNo: grn.grnNo, date: grn.date, dueDate: daysFromNowISO(12 - i * 4),
      amountPaise: po.totalPaise - po.freightPaise - po.taxPaise,
      freightPaise: po.freightPaise, taxPaise: po.taxPaise, totalPaise: po.totalPaise,
      paidPaise: paid, returnCreditPaise: 0,
      status: paid >= po.totalPaise ? 'Paid' : paid > 0 ? 'Partially Paid' : 'Unpaid',
      createdAt: grn.date, updatedAt: ts,
    };
  });

  const purchaseReturns: PurchaseReturn[] = [
    { id: 'prt-1', returnNo: 'LEO-PRT-001', purchaseInvoiceNo: 'LEO-PINV-603', supplierId: suppliers[2].id, supplierName: suppliers[2].name, warehouseId: 'wh-erode-raw', date: daysAgoISO(7), itemName: rawMaterials[4].name, qty: 2, reason: 'Edge warping detected on goods receipt', amountPaise: rupeesToPaise(3300), status: 'Approved', createdAt: daysAgoISO(7), updatedAt: ts },
  ];

  // 15. Transfers (5), Audits (3), Damage Records (4)
  const stockTransfers: StockTransfer[] = [
    { id: 'tr-1', transferNo: 'LEO-TRF-001', sourceWarehouseId: 'wh-erode-main', destinationWarehouseId: 'wh-salem-store', itemType: 'variant', itemId: variants[2].id, itemName: `${products[1].name} (${variants[2].name})`, qty: 2, unit: 'pcs', transferDate: daysAgoISO(2), expectedReceiptDate: daysFromNowISO(1), status: 'In Transit', assignedStaff: 'Senthil Murugan', reason: 'Showroom replenishment', notes: 'Dispatched via TN-33-DEMO-102.', createdAt: daysAgoISO(2), updatedAt: ts },
    { id: 'tr-2', transferNo: 'LEO-TRF-002', sourceWarehouseId: 'wh-erode-main', destinationWarehouseId: 'wh-cbe-dc', itemType: 'variant', itemId: variants[0].id, itemName: `${products[0].name} (${variants[0].name})`, qty: 3, unit: 'pcs', transferDate: daysAgoISO(11), expectedReceiptDate: daysAgoISO(9), status: 'Received', assignedStaff: 'Senthil Murugan', reason: 'Branch demand balance', notes: 'Verified and received at Coimbatore.', createdAt: daysAgoISO(11), updatedAt: ts },
    { id: 'tr-3', transferNo: 'LEO-TRF-003', sourceWarehouseId: 'wh-cbe-dc', destinationWarehouseId: 'wh-erode-main', itemType: 'variant', itemId: variants[8].id, itemName: `${products[4].name} (${variants[8].name})`, qty: 2, unit: 'pcs', transferDate: daysAgoISO(1), expectedReceiptDate: daysFromNowISO(2), status: 'Approved', assignedStaff: 'Vignesh Kumar', reason: 'Customer order fulfilment', notes: 'Awaiting vehicle dispatch.', createdAt: daysAgoISO(1), updatedAt: ts },
  ];

  const stockAudits: StockAudit[] = [
    { id: 'aud-1', auditNo: 'LEO-AUD-001', branchId: 'br-erode', warehouseId: 'wh-erode-main', category: 'Finished Furniture', auditDate: daysAgoISO(14), assignedStaff: 'Senthil Murugan', status: 'Reconciled', totalItemsChecked: 48, discrepancyCount: 2, netVarianceValuePaise: rupeesToPaise(-4200), notes: 'Minor barcode mismatch resolved.', createdAt: daysAgoISO(14), updatedAt: ts },
    { id: 'aud-2', auditNo: 'LEO-AUD-002', branchId: 'br-erode', warehouseId: 'wh-erode-raw', category: 'Plywood & Hardware', auditDate: daysAgoISO(5), assignedStaff: 'Manikandan S', status: 'In Progress', totalItemsChecked: 16, discrepancyCount: 1, netVarianceValuePaise: rupeesToPaise(-1650), notes: 'Awaiting final timber count.', createdAt: daysAgoISO(5), updatedAt: ts },
  ];

  const damageRecords: DamageRecord[] = [
    { id: 'dmg-1', recordNo: 'LEO-DMG-001', itemType: 'variant', itemId: variants[9].id, itemName: `${products[4].name} (${variants[9].name})`, qty: 1, warehouseId: 'wh-erode-main', damageCategory: 'Scratch / Dent', description: 'Side corner scratch during unloading.', acquisitionValuePaise: rupeesToPaise(14200), estimatedRepairCostPaise: rupeesToPaise(1800), disposition: 'Clearance Sale', status: 'Approved', createdAt: daysAgoISO(12), updatedAt: ts },
    { id: 'dmg-2', recordNo: 'LEO-DMG-002', itemType: 'material', itemId: 'rm-5', itemName: 'Commercial MR Plywood 12mm (8x4)', qty: 2, warehouseId: 'wh-erode-raw', damageCategory: 'Moisture Damage', description: 'Edge warping in transit.', acquisitionValuePaise: rupeesToPaise(3300), estimatedRepairCostPaise: 0, disposition: 'Supplier Return', status: 'Open', createdAt: daysAgoISO(7), updatedAt: ts },
  ];

  // 16. Vehicles (5), Deliveries (14), Installations (10), Service Requests (8)
  const vehicles: Vehicle[] = [
    { id: 'veh-1', vehicleNo: 'TN-33-DEMO-101', type: 'Furniture Delivery Van', capacityLabel: '1.8 Ton / Covered', branchId: 'br-erode', driverName: 'Murugan K', status: 'In Delivery', notes: 'Padded interior walls.', createdAt: daysAgoISO(300), updatedAt: ts },
    { id: 'veh-2', vehicleNo: 'TN-33-DEMO-102', type: 'Mini Truck', capacityLabel: '2.5 Ton / Closed Body', branchId: 'br-erode', driverName: 'Siva N', status: 'Available', notes: 'Inter-branch transfers.', createdAt: daysAgoISO(300), updatedAt: ts },
    { id: 'veh-3', vehicleNo: 'TN-30-DEMO-204', type: 'Pickup Vehicle', capacityLabel: '1.2 Ton / Open', branchId: 'br-salem', driverName: 'Arjun P', status: 'Assigned', notes: 'Local showroom runs.', createdAt: daysAgoISO(260), updatedAt: ts },
    { id: 'veh-4', vehicleNo: 'TN-37-DEMO-308', type: 'Light Commercial Vehicle', capacityLabel: '3.2 Ton / Box', branchId: 'br-cbe', driverName: 'Deepan R', status: 'Available', notes: 'Heavy custom order deliveries.', createdAt: daysAgoISO(240), updatedAt: ts },
    { id: 'veh-5', vehicleNo: 'TN-33-DEMO-109', type: 'Furniture Delivery Van', capacityLabel: '1.5 Ton / Covered', branchId: 'br-erode', driverName: 'Kannan S', status: 'Under Maintenance', notes: 'Scheduled servicing.', createdAt: daysAgoISO(200), updatedAt: ts },
  ];

  const deliveries: Delivery[] = Array.from({ length: 14 }, (_, i) => {
    const so = pick(salesOrders, i);
    const veh = pick(vehicles, i % 4);
    return {
      id: `del-${i + 1}`, deliveryNo: `LEO-DEL-${String(1501 + i)}`, orderNo: so.orderNo,
      customerId: so.customerId, customerName: so.customerName, branchId: so.branchId,
      warehouseId: so.warehouseId, deliveryAddress: pick(customers, i).deliveryAddress,
      deliveryArea: pick(customers, i).city,
      scheduledDate: daysFromNowISO(i < 5 ? -2 + i : i - 3),
      timeWindow: pick(['09:30 AM – 12:30 PM', '01:30 PM – 04:30 PM', '04:30 PM – 07:30 PM'], i),
      vehicleId: veh.id, vehicleNo: veh.vehicleNo, driverName: veh.driverName,
      packageCount: 2 + (i % 5), installationRequired: so.fulfilmentType === 'Delivery & Installation',
      status: i < 4 ? 'Delivered' : i < 6 ? 'Out for Delivery' : i < 9 ? 'Assigned' : 'Scheduled',
      notes: 'Manually recorded demonstration delivery event.', createdAt: daysAgoISO(6), updatedAt: ts,
    };
  });

  const installations: InstallationJob[] = deliveries.filter((d) => d.installationRequired).slice(0, 10).map((d, i) => ({
    id: `ins-${i + 1}`, jobNo: `LEO-INS-${String(801 + i)}`, orderNo: d.orderNo,
    customerId: d.customerId, customerName: d.customerName, branchId: d.branchId,
    productSummary: 'Bedroom / Modular Furniture Assembly', address: d.deliveryAddress,
    scheduledDate: d.scheduledDate, technicianName: pick(['Ramesh Babu', 'Muthuvel G', 'Prakash V'], i),
    estimatedHours: 3 + (i % 3), chargePaise: rupeesToPaise(1200),
    status: i < 2 ? 'Completed' : i < 4 ? 'In Progress' : 'Scheduled',
    notes: 'Carry cordless drill, level and hardware spares.', createdAt: daysAgoISO(4), updatedAt: ts,
  }));

  const serviceRequests: ServiceRequest[] = Array.from({ length: 8 }, (_, i) => ({
    id: `srv-${i + 1}`, serviceNo: `LEO-SRV-${String(301 + i)}`,
    customerId: pick(customers, i).id, customerName: pick(customers, i).name,
    branchId: pick(customers, i).branchId, productName: pick(products, i).name,
    invoiceNo: pick(invoices, i).invoiceNo, warrantyNo: warranties[i]?.warrantyNo,
    serviceType: pick(['Wardrobe Hinge Replacement', 'Surface Polishing', 'Sofa Upholstery Repair', 'Drawer Repair', 'Bed Assembly Correction', 'Cabinet Alignment'], i),
    issueDescription: 'Minor alignment / finish touch-up requested by customer.',
    requestDate: daysAgoISO(12 - i), assignedTechnician: pick(['Ramesh Babu', 'Saravanan T', 'Prakash V'], i),
    appointmentDate: daysFromNowISO(i - 1), estimatedChargePaise: i % 2 === 0 ? 0 : rupeesToPaise(1800),
    status: i < 2 ? 'Completed' : i < 5 ? 'In Service' : 'Registered',
    createdAt: daysAgoISO(12 - i), updatedAt: ts,
  }));

  // 17. Expenses (18) & Cash Counter (2)
  const expenseDefs = [
    ['Showroom Rent', 'Erode Showroom monthly lease', 95000, 'Bank Transfer'],
    ['Showroom Rent', 'Salem Showroom monthly lease', 68000, 'Bank Transfer'],
    ['Workshop Rent', 'Erode Woodcraft Workshop lease', 54000, 'Bank Transfer'],
    ['Electricity', 'Showroom & CNC workshop power', 28400, 'UPI'],
    ['Salaries', 'Showroom & dispatch staff payroll (demo)', 245000, 'Bank Transfer'],
    ['Transportation', 'Fuel & toll for inter-branch transfers', 18600, 'Cash'],
    ['Vehicle Maintenance', 'Van TN-33-DEMO-109 servicing', 9400, 'UPI'],
    ['Marketing', 'Local festive catalogue print run', 24000, 'Credit Card'],
    ['Packaging', 'Bubble wrap, tape & foam corners', 14200, 'Cash'],
    ['Workshop Maintenance', 'Blade sharpening & compressor oil', 6800, 'Cash'],
    ['Office Expenses', 'Stationery & broadband', 7500, 'UPI'],
    ['Miscellaneous', 'Customer hospitality & refreshments', 4600, 'Cash'],
  ] as const;
  const expenses: Expense[] = expenseDefs.map(([category, description, amtRs, mode], i) => ({
    id: `exp-${i + 1}`, expenseNo: `LEO-EXP-${String(401 + i)}`,
    date: daysAgoISO(24 - i * 2), branchId: pick(branches, i).id,
    category: category as Expense['category'], description,
    amountPaise: rupeesToPaise(amtRs), mode: mode as Expense['mode'],
    payee: `${category} Vendor (Demo)`, status: 'Approved', createdAt: daysAgoISO(24 - i * 2), updatedAt: ts,
  }));

  const cashCounters: CashCounterSession[] = [
    {
      id: 'cc-1', counterNo: 'CSH-ERD-TODAY', branchId: 'br-erode', cashierName: 'Priya Venkatesh',
      openedAt: daysAgoISO(0), openingBalancePaise: rupeesToPaise(15000),
      cashSalesPaise: rupeesToPaise(46500), cashAdvancesPaise: rupeesToPaise(10000),
      cashRefundsPaise: 0, cashExpensesPaise: rupeesToPaise(4600),
      expectedClosingPaise: rupeesToPaise(66900), variancePaise: 0, status: 'Open',
      notes: 'Active showroom cash counter session.', createdAt: daysAgoISO(0), updatedAt: ts,
    },
    {
      id: 'cc-2', counterNo: 'CSH-ERD-YEST', branchId: 'br-erode', cashierName: 'Deepak Raj',
      openedAt: daysAgoISO(1), closedAt: daysAgoISO(1), openingBalancePaise: rupeesToPaise(15000),
      cashSalesPaise: rupeesToPaise(32000), cashAdvancesPaise: rupeesToPaise(5000),
      cashRefundsPaise: 0, cashExpensesPaise: rupeesToPaise(2200),
      expectedClosingPaise: rupeesToPaise(49800), countedClosingPaise: rupeesToPaise(49800),
      variancePaise: 0, status: 'Closed', notes: 'Balanced with zero variance.',
      createdAt: daysAgoISO(1), updatedAt: ts,
    },
  ];

  // 18. Notifications (10)
  const notifications: NotificationItem[] = [
    { id: 'nt-1', title: 'Low Raw Material Stock', message: 'Warm Sand Matte Laminate (14 sheets) is below reorder level (15).', category: 'Inventory', priority: 'High', route: '/raw-materials', read: false, dismissed: false, createdAt: daysAgoISO(0), updatedAt: ts },
    { id: 'nt-2', title: 'Material Shortage on Custom Order', message: 'LEO-CO-104 requires HDHMR Board 18mm allocation before cutting.', category: 'Custom Order', priority: 'Critical', route: '/custom-orders', read: false, dismissed: false, createdAt: daysAgoISO(0), updatedAt: ts },
    { id: 'nt-3', title: 'Design Approval Pending', message: '2 custom furniture design revisions are awaiting review.', category: 'Custom Order', priority: 'Medium', route: '/design-approvals', read: false, dismissed: false, createdAt: daysAgoISO(1), updatedAt: ts },
    { id: 'nt-4', title: 'Quality Rework Required', message: 'Inspection LEO-QC-404 flagged shutter edge finish for rework.', category: 'Production', priority: 'High', route: '/quality-inspections', read: false, dismissed: false, createdAt: daysAgoISO(1), updatedAt: ts },
    { id: 'nt-5', title: 'Hydraulic Lift Kit Low Stock', message: 'Only 9 pcs physical (5 available) remaining in Erode raw store.', category: 'Purchase', priority: 'High', route: '/purchase-requisitions', read: false, dismissed: false, createdAt: daysAgoISO(1), updatedAt: ts },
    { id: 'nt-6', title: 'Upcoming Furniture Delivery', message: '3 deliveries are assigned for dispatch in the next 48 hours.', category: 'Delivery', priority: 'Medium', route: '/deliveries', read: false, dismissed: false, createdAt: daysAgoISO(1), updatedAt: ts },
    { id: 'nt-7', title: 'Warranty Claim Registered', message: 'Warranty LEO-WAR-7003 has an active service claim.', category: 'Service', priority: 'Medium', route: '/warranties', read: true, dismissed: false, createdAt: daysAgoISO(2), updatedAt: ts },
    { id: 'nt-8', title: 'Open Cash Counter Session', message: 'Counter CSH-ERD-TODAY is currently open for Erode Showroom.', category: 'Finance', priority: 'Low', route: '/cash-counter', read: true, dismissed: false, createdAt: daysAgoISO(0), updatedAt: ts },
  ];

  // 19. Activity Logs (10)
  const activityLogs: ActivityLog[] = [
    { id: 'al-1', actorName: 'Karthik Sundaram', actorRole: 'System Administrator', action: 'Initialised Demonstration Database', module: 'Administration', referenceDoc: 'SEED-V1', branchId: 'br-erode', notes: 'Populated interconnected fictional furniture business data.', createdAt: daysAgoISO(0), updatedAt: ts },
    { id: 'al-2', actorName: 'Priya Venkatesh', actorRole: 'Showroom Manager', action: 'Finalised Sales Invoice', module: 'Sales', referenceDoc: 'LEO-INV-1028', branchId: 'br-erode', notes: 'Recorded payment via UPI.', createdAt: daysAgoISO(1), updatedAt: ts },
    { id: 'al-3', actorName: 'Manikandan S', actorRole: 'Production Manager', action: 'Approved Bill of Materials', module: 'Custom Orders', referenceDoc: 'LEO-BOM-604', branchId: 'br-erode', notes: 'Verified wastage allowance and sheet counts.', createdAt: daysAgoISO(1), updatedAt: ts },
    { id: 'al-4', actorName: 'Selvam R', actorRole: 'Workshop Supervisor', action: 'Flagged QC Rework', module: 'Quality Control', referenceDoc: 'LEO-QC-404', branchId: 'br-erode', notes: 'Shutter edge sanding required.', createdAt: daysAgoISO(2), updatedAt: ts },
    { id: 'al-5', actorName: 'Lakshmi Narayanan', actorRole: 'Purchase Manager', action: 'Issued Purchase Order', module: 'Purchases', referenceDoc: 'LEO-PO-2109', branchId: 'br-erode', notes: 'Timber & plywood replenishment.', createdAt: daysAgoISO(2), updatedAt: ts },
  ];

  await db.transaction('rw', db.tables, async () => {
    await db.branches.bulkPut(branches);
    await db.warehouses.bulkPut(warehouses);
    await db.staff.bulkPut(staff);
    await db.categories.bulkPut(categories);
    await db.suppliers.bulkPut(suppliers);
    await db.materials.bulkPut(materials);
    await db.rawMaterials.bulkPut(rawMaterials);
    await db.products.bulkPut(products);
    await db.variants.bulkPut(variants);
    await db.customers.bulkPut(customers);
    await db.invoices.bulkPut(invoices);
    await db.salesOrders.bulkPut(salesOrders);
    await db.payments.bulkPut(payments);
    await db.warranties.bulkPut(warranties);
    await db.stockMovements.bulkPut(stockMovements);
    await db.enquiries.bulkPut(enquiries);
    await db.quotations.bulkPut(quotations);
    await db.reservations.bulkPut(reservations);
    await db.advances.bulkPut(advances);
    await db.salesReturns.bulkPut(salesReturns);
    await db.customOrders.bulkPut(customOrders);
    await db.measurements.bulkPut(measurements);
    await db.designApprovals.bulkPut(designApprovals);
    await db.boms.bulkPut(boms);
    await db.productionOrders.bulkPut(productionOrders);
    await db.workshopJobs.bulkPut(workshopJobs);
    await db.qualityInspections.bulkPut(qualityInspections);
    await db.purchaseRequisitions.bulkPut(purchaseRequisitions);
    await db.purchaseOrders.bulkPut(purchaseOrders);
    await db.goodsReceipts.bulkPut(goodsReceipts);
    await db.purchaseInvoices.bulkPut(purchaseInvoices);
    await db.purchaseReturns.bulkPut(purchaseReturns);
    await db.stockTransfers.bulkPut(stockTransfers);
    await db.stockAudits.bulkPut(stockAudits);
    await db.damageRecords.bulkPut(damageRecords);
    await db.vehicles.bulkPut(vehicles);
    await db.deliveries.bulkPut(deliveries);
    await db.installations.bulkPut(installations);
    await db.serviceRequests.bulkPut(serviceRequests);
    await db.expenses.bulkPut(expenses);
    await db.cashCounters.bulkPut(cashCounters);
    await db.notifications.bulkPut(notifications);
    await db.activityLogs.bulkPut(activityLogs);
  });
}
