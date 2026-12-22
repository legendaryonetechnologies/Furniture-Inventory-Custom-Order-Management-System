export type RoleId =
  | 'business_owner'
  | 'showroom_manager'
  | 'sales_executive'
  | 'warehouse_manager'
  | 'production_manager'
  | 'carpenter'
  | 'purchase_manager'
  | 'delivery_coordinator'
  | 'accountant'
  | 'admin';

export type Permission =
  | 'dashboard:view'
  | 'catalogue:view'
  | 'cost:view'
  | 'inventory:manage'
  | 'stock:adjust'
  | 'sales:create'
  | 'invoice:finalize'
  | 'discount:approve'
  | 'purchase:approve'
  | 'custom_order:manage'
  | 'design:approve'
  | 'material:issue'
  | 'production:manage'
  | 'quality:inspect'
  | 'delivery:schedule'
  | 'installation:track'
  | 'finance:view'
  | 'reports:view'
  | 'settings:manage'
  | 'backup:restore';

export interface RoleDefinition {
  id: RoleId;
  name: string;
  shortName: string;
  description: string;
  permissions: Permission[];
  userName: string;
  userEmail: string;
  branchScope: 'all' | 'assigned';
}

const ALL_PERMISSIONS: Permission[] = [
  'dashboard:view', 'catalogue:view', 'cost:view', 'inventory:manage', 'stock:adjust',
  'sales:create', 'invoice:finalize', 'discount:approve', 'purchase:approve',
  'custom_order:manage', 'design:approve', 'material:issue', 'production:manage',
  'quality:inspect', 'delivery:schedule', 'installation:track', 'finance:view',
  'reports:view', 'settings:manage', 'backup:restore',
];

export const ROLES: RoleDefinition[] = [
  {
    id: 'admin',
    name: 'System Administrator',
    shortName: 'Admin',
    description: 'Full demonstration access across configuration, branches, backups, and all workflows.',
    permissions: ALL_PERMISSIONS,
    userName: 'Karthik Sundaram',
    userEmail: 'admin@leofurniture.demo',
    branchScope: 'all',
  },
  {
    id: 'business_owner',
    name: 'Business Owner',
    shortName: 'Owner',
    description: 'Monitors revenue, profitability, branch performance, and high-value approvals.',
    permissions: ALL_PERMISSIONS.filter((p) => p !== 'backup:restore'),
    userName: 'Aravind Natarajan',
    userEmail: 'owner@leofurniture.demo',
    branchScope: 'all',
  },
  {
    id: 'showroom_manager',
    name: 'Showroom Manager',
    shortName: 'Showroom Mgr',
    description: 'Oversees showroom sales, enquiries, reservations, quotations, and discount approvals.',
    permissions: [
      'dashboard:view', 'catalogue:view', 'sales:create', 'invoice:finalize',
      'discount:approve', 'custom_order:manage', 'design:approve', 'delivery:schedule', 'reports:view',
    ],
    userName: 'Priya Venkatesh',
    userEmail: 'showroom@leofurniture.demo',
    branchScope: 'assigned',
  },
  {
    id: 'sales_executive',
    name: 'Sales Executive',
    shortName: 'Sales Exec',
    description: 'Handles furniture catalogue, customers, enquiries, quotations, and sales orders.',
    permissions: ['dashboard:view', 'catalogue:view', 'sales:create', 'custom_order:manage'],
    userName: 'Deepak Raj',
    userEmail: 'sales@leofurniture.demo',
    branchScope: 'assigned',
  },
  {
    id: 'warehouse_manager',
    name: 'Warehouse Manager',
    shortName: 'Warehouse Mgr',
    description: 'Manages stock registration, raw materials, transfers, audits, and dispatch prep.',
    permissions: [
      'dashboard:view', 'catalogue:view', 'cost:view', 'inventory:manage',
      'stock:adjust', 'material:issue', 'delivery:schedule', 'reports:view',
    ],
    userName: 'Senthil Murugan',
    userEmail: 'warehouse@leofurniture.demo',
    branchScope: 'assigned',
  },
  {
    id: 'production_manager',
    name: 'Production Manager',
    shortName: 'Production Mgr',
    description: 'Plans custom orders, BOMs, material requirements, schedules, and inspections.',
    permissions: [
      'dashboard:view', 'catalogue:view', 'cost:view', 'custom_order:manage',
      'design:approve', 'material:issue', 'production:manage', 'quality:inspect', 'reports:view',
    ],
    userName: 'Manikandan S',
    userEmail: 'production@leofurniture.demo',
    branchScope: 'all',
  },
  {
    id: 'carpenter',
    name: 'Workshop Supervisor / Carpenter',
    shortName: 'Workshop',
    description: 'Updates assigned furniture jobs, labour hours, and material consumption.',
    permissions: ['dashboard:view', 'catalogue:view', 'production:manage', 'material:issue'],
    userName: 'Ramesh Babu',
    userEmail: 'workshop@leofurniture.demo',
    branchScope: 'assigned',
  },
  {
    id: 'purchase_manager',
    name: 'Purchase Manager',
    shortName: 'Purchase Mgr',
    description: 'Handles suppliers, requisitions, purchase orders, goods receipts, and returns.',
    permissions: [
      'dashboard:view', 'catalogue:view', 'cost:view', 'inventory:manage',
      'purchase:approve', 'reports:view',
    ],
    userName: 'Lakshmi Narayanan',
    userEmail: 'purchase@leofurniture.demo',
    branchScope: 'all',
  },
  {
    id: 'delivery_coordinator',
    name: 'Delivery Coordinator',
    shortName: 'Delivery',
    description: 'Coordinates dispatches, vehicle assignments, delivery tracking, and installations.',
    permissions: ['dashboard:view', 'catalogue:view', 'delivery:schedule', 'installation:track', 'reports:view'],
    userName: 'Vignesh Kumar',
    userEmail: 'delivery@leofurniture.demo',
    branchScope: 'all',
  },
  {
    id: 'accountant',
    name: 'Accountant',
    shortName: 'Accountant',
    description: 'Manages invoices, receivables, payables, cash counter, expenses, and financial reports.',
    permissions: ['dashboard:view', 'cost:view', 'invoice:finalize', 'finance:view', 'reports:view'],
    userName: 'Anitha Krishnan',
    userEmail: 'accounts@leofurniture.demo',
    branchScope: 'all',
  },
];

export function getRoleById(id: RoleId): RoleDefinition {
  return ROLES.find((r) => r.id === id) ?? ROLES[0];
}

export function hasPermission(roleId: RoleId, permission: Permission): boolean {
  const role = getRoleById(roleId);
  return role.permissions.includes(permission);
}
