import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { ensureDatabaseSeeded } from '@/database/seed';
import { AppShell } from '@/app/layouts/AppShell';
import { BrandLogo } from '@/components/branding/BrandLogo';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { OperationalCalendarPage } from '@/features/dashboard/OperationalCalendarPage';
import { NotificationsPage } from '@/features/notifications/NotificationsPage';
import { CataloguePage } from '@/features/catalogue/CataloguePage';
import { PosPage } from '@/features/sales-pos/PosPage';
import { ProductsPage } from '@/features/products/ProductsPage';
import { InvoicesPage } from '@/features/sales-invoices/InvoicesPage';
import { BarcodesPage } from '@/features/barcodes/BarcodesPage';
import { CustomOrdersPage } from '@/features/custom-orders/CustomOrdersPage';
import { MaterialLibraryPage } from '@/features/materials/MaterialLibraryPage';
import { BomPage } from '@/features/bill-of-materials/BomPage';
import { ReportsPage } from '@/features/reports/ReportsPage';
import { SettingsPage } from '@/features/settings/SettingsPage';
import { BackupRestorePage } from '@/features/backup-restore/BackupRestorePage';
import {
  ActivityHistoryPage,
  AdvancesPage,
  BranchesPage,
  CashCounterPage,
  CategoriesPage,
  CustomersPage,
  DamagedStockPage,
  DaybookPage,
  DeliveriesPage,
  DesignApprovalsPage,
  EnquiriesPage,
  ExpensesPage,
  FinanceSummaryPage,
  GoodsReceiptsPage,
  InstallationsPage,
  MeasurementsPage,
  PayablesPage,
  PaymentsPage,
  ProductionPage,
  PurchaseInvoicesPage,
  PurchaseOrdersPage,
  PurchaseRequisitionsPage,
  PurchaseReturnsPage,
  QualityInspectionsPage,
  QuotationsPage,
  RawMaterialsPage,
  ReceivablesPage,
  ReservationsPage,
  RolesPage,
  SalesOrdersPage,
  SalesReturnsPage,
  ServicesPage,
  StaffPage,
  StockAuditsPage,
  StockMovementsPage,
  StockTransfersPage,
  SuppliersPage,
  VariantsPage,
  VehiclesPage,
  WarehousesPage,
  WarehouseStockPage,
  WarrantiesPage,
  WorkshopJobsPage,
} from '@/features/shared/ModuleViews';

export function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    ensureDatabaseSeeded()
      .catch((err) => console.error('Database seed error:', err))
      .finally(() => setReady(true));
  }, []);

  if (!ready) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#F6F5F1] text-[#262D28]">
        <BrandLogo size="lg" showText darkText />
        <div className="text-[13px] text-[#606A61] animate-pulse">Initialising local furniture operations workspace...</div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Toaster position="top-right" richColors closeButton />
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<DashboardPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/calendar" element={<OperationalCalendarPage />} />

          {/* Sales & Showroom */}
          <Route path="/catalogue" element={<CataloguePage />} />
          <Route path="/pos" element={<PosPage />} />
          <Route path="/enquiries" element={<EnquiriesPage />} />
          <Route path="/quotations" element={<QuotationsPage />} />
          <Route path="/sales-orders" element={<SalesOrdersPage />} />
          <Route path="/invoices" element={<InvoicesPage />} />
          <Route path="/sales-returns" element={<SalesReturnsPage />} />
          <Route path="/payments" element={<PaymentsPage typeFilter="customer_payment" />} />

          {/* Inventory */}
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/variants" element={<VariantsPage />} />
          <Route path="/raw-materials" element={<RawMaterialsPage />} />
          <Route path="/material-library" element={<MaterialLibraryPage />} />
          <Route path="/warehouse-stock" element={<WarehouseStockPage />} />
          <Route path="/stock-movements" element={<StockMovementsPage />} />
          <Route path="/stock-transfers" element={<StockTransfersPage />} />
          <Route path="/stock-audits" element={<StockAuditsPage />} />
          <Route path="/barcodes" element={<BarcodesPage />} />
          <Route path="/damaged-stock" element={<DamagedStockPage />} />

          {/* Custom Furniture */}
          <Route path="/custom-enquiries" element={<EnquiriesPage customOnly />} />
          <Route path="/measurements" element={<MeasurementsPage />} />
          <Route path="/custom-orders" element={<CustomOrdersPage />} />
          <Route path="/design-approvals" element={<DesignApprovalsPage />} />
          <Route path="/bom" element={<BomPage />} />
          <Route path="/production" element={<ProductionPage />} />
          <Route path="/workshop-jobs" element={<WorkshopJobsPage />} />
          <Route path="/quality-inspections" element={<QualityInspectionsPage />} />

          {/* Purchases */}
          <Route path="/suppliers" element={<SuppliersPage />} />
          <Route path="/purchase-requisitions" element={<PurchaseRequisitionsPage />} />
          <Route path="/purchase-orders" element={<PurchaseOrdersPage />} />
          <Route path="/goods-receipts" element={<GoodsReceiptsPage />} />
          <Route path="/purchase-invoices" element={<PurchaseInvoicesPage />} />
          <Route path="/purchase-returns" element={<PurchaseReturnsPage />} />
          <Route path="/supplier-payments" element={<PaymentsPage typeFilter="supplier_payment" />} />

          {/* Customers & Services */}
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/customer-ledger" element={<ReceivablesPage />} />
          <Route path="/reservations" element={<ReservationsPage />} />
          <Route path="/advances" element={<AdvancesPage />} />
          <Route path="/warranties" element={<WarrantiesPage />} />
          <Route path="/services" element={<ServicesPage />} />

          {/* Delivery & Installation */}
          <Route path="/dispatch" element={<DeliveriesPage title="Dispatch Management" />} />
          <Route path="/delivery-calendar" element={<OperationalCalendarPage />} />
          <Route path="/vehicles" element={<VehiclesPage />} />
          <Route path="/deliveries" element={<DeliveriesPage title="Delivery Tracking" />} />
          <Route path="/installations" element={<InstallationsPage />} />
          <Route path="/delivery-returns" element={<SalesReturnsPage />} />

          {/* Finance */}
          <Route path="/receivables" element={<ReceivablesPage />} />
          <Route path="/payables" element={<PayablesPage />} />
          <Route path="/cash-counter" element={<CashCounterPage />} />
          <Route path="/expenses" element={<ExpensesPage />} />
          <Route path="/daybook" element={<DaybookPage />} />
          <Route path="/finance-summary" element={<FinanceSummaryPage />} />

          {/* Reports */}
          <Route path="/reports/sales" element={<ReportsPage reportType="sales" />} />
          <Route path="/reports/inventory" element={<ReportsPage reportType="inventory" />} />
          <Route path="/reports/custom-orders" element={<ReportsPage reportType="custom-orders" />} />
          <Route path="/reports/production" element={<ReportsPage reportType="production" />} />
          <Route path="/reports/materials" element={<ReportsPage reportType="materials" />} />
          <Route path="/reports/purchases" element={<ReportsPage reportType="purchases" />} />
          <Route path="/reports/deliveries" element={<ReportsPage reportType="deliveries" />} />
          <Route path="/reports/profitability" element={<ReportsPage reportType="profitability" />} />
          <Route path="/reports/customers" element={<ReportsPage reportType="customers" />} />

          {/* Administration */}
          <Route path="/branches" element={<BranchesPage />} />
          <Route path="/warehouses" element={<WarehousesPage />} />
          <Route path="/staff" element={<StaffPage />} />
          <Route path="/roles" element={<RolesPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/activity-history" element={<ActivityHistoryPage />} />
          <Route path="/import-export" element={<BackupRestorePage importMode />} />
          <Route path="/backup-restore" element={<BackupRestorePage />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
export default App;
