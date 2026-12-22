export interface NavItem {
  title: string;
  path: string;
  icon: string;
  badgeKey?: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'OVERVIEW',
    items: [
      { title: 'Dashboard', path: '/', icon: 'LayoutDashboard' },
      { title: 'Notifications', path: '/notifications', icon: 'Bell', badgeKey: 'unreadNotifications' },
      { title: 'Operational Calendar', path: '/calendar', icon: 'CalendarDays' },
    ],
  },
  {
    label: 'SALES & SHOWROOM',
    items: [
      { title: 'Furniture Catalogue', path: '/catalogue', icon: 'Armchair' },
      { title: 'Showroom POS', path: '/pos', icon: 'ShoppingCart' },
      { title: 'Customer Enquiries', path: '/enquiries', icon: 'MessageSquare' },
      { title: 'Quotations & Estimates', path: '/quotations', icon: 'FileText' },
      { title: 'Sales Orders', path: '/sales-orders', icon: 'ClipboardList' },
      { title: 'Sales Invoices', path: '/invoices', icon: 'Receipt' },
      { title: 'Sales Returns', path: '/sales-returns', icon: 'RotateCcw' },
      { title: 'Payment Receipts', path: '/payments', icon: 'CreditCard' },
    ],
  },
  {
    label: 'INVENTORY',
    items: [
      { title: 'Furniture Products', path: '/products', icon: 'Package' },
      { title: 'Product Categories', path: '/categories', icon: 'FolderTree' },
      { title: 'Product Variants', path: '/variants', icon: 'Layers' },
      { title: 'Raw Materials', path: '/raw-materials', icon: 'Boxes' },
      { title: 'Material & Finish Library', path: '/material-library', icon: 'Palette' },
      { title: 'Warehouse Stock', path: '/warehouse-stock', icon: 'Warehouse' },
      { title: 'Stock Movements', path: '/stock-movements', icon: 'ArrowLeftRight' },
      { title: 'Stock Transfers', path: '/stock-transfers', icon: 'Truck' },
      { title: 'Stock Audits', path: '/stock-audits', icon: 'ClipboardCheck' },
      { title: 'Barcode & Labels', path: '/barcodes', icon: 'ScanBarcode' },
      { title: 'Damaged & Clearance', path: '/damaged-stock', icon: 'AlertTriangle' },
    ],
  },
  {
    label: 'CUSTOM FURNITURE',
    items: [
      { title: 'Custom Enquiries', path: '/custom-enquiries', icon: 'Sparkles' },
      { title: 'Measurement Records', path: '/measurements', icon: 'Ruler' },
      { title: 'Custom Orders', path: '/custom-orders', icon: 'Hammer' },
      { title: 'Design Approvals', path: '/design-approvals', icon: 'PenTool' },
      { title: 'Bill of Materials', path: '/bom', icon: 'ListTree' },
      { title: 'Production Planning', path: '/production', icon: 'Factory' },
      { title: 'Workshop Jobs', path: '/workshop-jobs', icon: 'Wrench' },
      { title: 'Quality Inspections', path: '/quality-inspections', icon: 'ShieldCheck' },
    ],
  },
  {
    label: 'PURCHASES',
    items: [
      { title: 'Suppliers', path: '/suppliers', icon: 'Building2' },
      { title: 'Purchase Requisitions', path: '/purchase-requisitions', icon: 'FilePlus2' },
      { title: 'Purchase Orders', path: '/purchase-orders', icon: 'ShoppingBag' },
      { title: 'Goods Receipt', path: '/goods-receipts', icon: 'PackageCheck' },
      { title: 'Purchase Invoices', path: '/purchase-invoices', icon: 'FileSpreadsheet' },
      { title: 'Purchase Returns', path: '/purchase-returns', icon: 'Undo2' },
      { title: 'Supplier Payments', path: '/supplier-payments', icon: 'Wallet' },
    ],
  },
  {
    label: 'CUSTOMERS & SERVICES',
    items: [
      { title: 'Customers', path: '/customers', icon: 'Users' },
      { title: 'Customer Ledger', path: '/customer-ledger', icon: 'BookOpen' },
      { title: 'Reservations', path: '/reservations', icon: 'BookmarkCheck' },
      { title: 'Advance Payments', path: '/advances', icon: 'Banknote' },
      { title: 'Warranty Management', path: '/warranties', icon: 'Award' },
      { title: 'Repair & Service', path: '/services', icon: 'HeartHandshake' },
    ],
  },
  {
    label: 'DELIVERY & INSTALLATION',
    items: [
      { title: 'Dispatch Management', path: '/dispatch', icon: 'Send' },
      { title: 'Delivery Calendar', path: '/delivery-calendar', icon: 'CalendarClock' },
      { title: 'Vehicle Management', path: '/vehicles', icon: 'Car' },
      { title: 'Delivery Tracking', path: '/deliveries', icon: 'MapPin' },
      { title: 'Installation Jobs', path: '/installations', icon: 'Drill' },
      { title: 'Delivery Returns', path: '/delivery-returns', icon: 'PackageX' },
    ],
  },
  {
    label: 'FINANCE',
    items: [
      { title: 'Customer Receivables', path: '/receivables', icon: 'ArrowDownLeft' },
      { title: 'Supplier Payables', path: '/payables', icon: 'ArrowUpRight' },
      { title: 'Cash Counter', path: '/cash-counter', icon: 'Landmark' },
      { title: 'Expenses', path: '/expenses', icon: 'TrendingDown' },
      { title: 'Daily Daybook', path: '/daybook', icon: 'NotebookPen' },
      { title: 'Financial Summary', path: '/finance-summary', icon: 'PieChart' },
    ],
  },
  {
    label: 'REPORTS',
    items: [
      { title: 'Sales Reports', path: '/reports/sales', icon: 'BarChart3' },
      { title: 'Inventory Reports', path: '/reports/inventory', icon: 'BarChart2' },
      { title: 'Custom Order Reports', path: '/reports/custom-orders', icon: 'FileBarChart' },
      { title: 'Production Reports', path: '/reports/production', icon: 'Activity' },
      { title: 'Material Consumption', path: '/reports/materials', icon: 'Layers3' },
      { title: 'Purchase Reports', path: '/reports/purchases', icon: 'LineChart' },
      { title: 'Delivery Reports', path: '/reports/deliveries', icon: 'Route' },
      { title: 'Profitability Reports', path: '/reports/profitability', icon: 'TrendingUp' },
      { title: 'Customer Reports', path: '/reports/customers', icon: 'UserCheck' },
    ],
  },
  {
    label: 'ADMINISTRATION',
    items: [
      { title: 'Branch Management', path: '/branches', icon: 'GitBranch' },
      { title: 'Warehouse Management', path: '/warehouses', icon: 'Building' },
      { title: 'Staff Management', path: '/staff', icon: 'IdCard' },
      { title: 'Roles & Permissions', path: '/roles', icon: 'Shield' },
      { title: 'Settings', path: '/settings', icon: 'Settings' },
      { title: 'Activity History', path: '/activity-history', icon: 'History' },
      { title: 'Data Import & Export', path: '/import-export', icon: 'ArrowUpDown' },
      { title: 'Backup & Restore', path: '/backup-restore', icon: 'DatabaseBackup' },
    ],
  },
];

export const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) =>
  g.items.map((item) => ({ ...item, group: g.label }))
);
