import { useEffect } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Menu,
  Moon,
  Plus,
  Search,
  Sun,
  X,
  Building2,
  UserCheck,
} from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { NAV_GROUPS, ALL_NAV_ITEMS } from '@/config/navigation';
import { ROLES, getRoleById } from '@/config/roles';
import { useAppStore } from '@/stores/appStore';
import { BrandLogo } from '@/components/branding/BrandLogo';
import { DeveloperCredit } from '@/components/branding/DeveloperCredit';
import { NavIcon } from '@/components/navigation/NavIcon';
import { CommandPalette } from '@/components/navigation/CommandPalette';
import { cn } from '@/utils/cn';
import { useState } from 'react';

export function AppShell() {
  const {
    theme,
    setTheme,
    sidebarCollapsed,
    toggleSidebar,
    mobileMenuOpen,
    setMobileMenuOpen,
    activeRoleId,
    setActiveRoleId,
    activeBranchId,
    setActiveBranchId,
    activePeriod,
    setActivePeriod,
    setCommandOpen,
  } = useAppStore();

  const location = useLocation();
  const navigate = useNavigate();
  const [quickMenuOpen, setQuickMenuOpen] = useState(false);

  const branches = useLiveQuery(() => db.branches.toArray(), []) ?? [];
  const unreadCount = useLiveQuery(
    () => db.notifications.filter((n) => !n.read && !n.dismissed).count(),
    [],
    0
  );

  const currentRole = getRoleById(activeRoleId);
  const currentNav = ALL_NAV_ITEMS.find((i) => i.path === location.pathname);

  // Apply theme class to html
  useEffect(() => {
    const root = document.documentElement;
    const isDark =
      theme === 'dark' ||
      (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    root.classList.toggle('dark', isDark);
  }, [theme]);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setQuickMenuOpen(false);
  }, [location.pathname, setMobileMenuOpen]);

  const SidebarContent = ({ mobile = false }: { mobile?: boolean }) => (
    <div className="flex flex-col h-full bg-[var(--bg-sidebar)] text-[var(--text-sidebar)]">
      <div className={cn('h-15 px-4 flex items-center justify-between border-b border-white/10 shrink-0')}>
        <BrandLogo showText={mobile || !sidebarCollapsed} size="sm" />
        {mobile ? (
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="p-1.5 rounded-md hover:bg-white/10 text-[#D6DFD6] cursor-pointer"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          <button
            onClick={toggleSidebar}
            className="hidden lg:flex h-7 w-7 items-center justify-center rounded-md hover:bg-white/10 text-[#D6DFD6]/80 hover:text-white cursor-pointer"
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto sidebar-scroll py-3 px-2.5 space-y-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {(!sidebarCollapsed || mobile) && (
              <div className="px-2.5 mb-1.5 text-[10px] font-semibold tracking-wider text-[#D6DFD6]/45 uppercase">
                {group.label}
              </div>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  title={sidebarCollapsed && !mobile ? item.title : undefined}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[12.5px] font-medium transition-colors duration-150',
                      isActive
                        ? 'bg-[var(--bg-sidebar-active)] text-white shadow-xs'
                        : 'text-[#D6DFD6]/82 hover:bg-white/7 hover:text-white',
                      sidebarCollapsed && !mobile && 'justify-center px-2'
                    )
                  }
                >
                  <NavIcon name={item.icon} className="h-4 w-4 shrink-0 opacity-90" />
                  {(!sidebarCollapsed || mobile) && (
                    <>
                      <span className="truncate flex-1">{item.title}</span>
                      {item.badgeKey === 'unreadNotifications' && unreadCount > 0 && (
                        <span className="bg-[#C17C59] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none tabular-nums">
                          {unreadCount}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-white/10 shrink-0">
        {!sidebarCollapsed || mobile ? (
          <div className="space-y-1">
            <div className="text-[10px] uppercase tracking-wider text-[#D6DFD6]/50 text-center">
              Demo Environment
            </div>
            <DeveloperCredit compact inverse />
          </div>
        ) : (
          <div className="text-[10px] font-bold text-[#DCCAB3] text-center" title="Powered by Legendary One">
            L1
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--bg-app)] text-[var(--text-primary)] overflow-x-hidden">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:block fixed top-0 left-0 bottom-0 z-30 transition-all duration-200 border-r border-black/10 no-print',
          sidebarCollapsed ? 'w-[72px]' : 'w-[260px]'
        )}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div className="w-[272px] max-w-[85vw] h-full shadow-2xl">
            <SidebarContent mobile />
          </div>
          <div className="flex-1 bg-black/50 backdrop-blur-[1px]" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Main Content Area */}
      <div
        className={cn(
          'flex-1 flex flex-col min-w-0 transition-all duration-200',
          sidebarCollapsed ? 'lg:pl-[72px]' : 'lg:pl-[260px]'
        )}
      >
        {/* Top Header */}
        <header className="sticky top-0 z-20 h-15 bg-[var(--bg-card)]/95 backdrop-blur-sm border-b border-[var(--border-color)] px-3 sm:px-5 flex items-center justify-between gap-2 no-print">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-[var(--bg-surface)] text-[var(--text-primary)] cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-[12.5px] min-w-0">
              <span className="text-[var(--text-muted)] truncate">{currentNav?.group ?? 'OVERVIEW'}</span>
              <span className="text-[var(--text-muted)]">/</span>
              <span className="font-semibold text-[var(--text-primary)] truncate">
                {currentNav?.title ?? 'Dashboard'}
              </span>
            </div>
            <div className="sm:hidden">
              <BrandLogo size="sm" showText darkText />
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Global Search Trigger */}
            <button
              onClick={() => setCommandOpen(true)}
              className="flex items-center gap-2 h-8.5 px-2.5 sm:px-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)]/70 hover:bg-[var(--bg-surface)] text-[12.5px] text-[var(--text-muted)] transition-colors cursor-pointer"
              aria-label="Open global search"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Search...</span>
              <kbd className="hidden md:inline text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-color)]">
                Ctrl K
              </kbd>
            </button>

            {/* Branch Selector */}
            <div className="hidden xl:flex items-center gap-1.5 border border-[var(--border-color)] rounded-lg bg-[var(--bg-card)] px-2 h-8.5">
              <Building2 className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              <select
                value={activeBranchId}
                onChange={(e) => setActiveBranchId(e.target.value)}
                className="bg-transparent text-[12px] text-[var(--text-primary)] outline-none cursor-pointer max-w-[165px]"
                aria-label="Select branch"
              >
                <option value="all">All Branches</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.city} Showroom
                  </option>
                ))}
              </select>
            </div>

            {/* Period Selector */}
            <select
              value={activePeriod}
              onChange={(e) => setActivePeriod(e.target.value as '7d' | '30d' | '90d' | 'all')}
              className="hidden md:block h-8.5 px-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] text-[12px] text-[var(--text-primary)] outline-none cursor-pointer"
              aria-label="Reporting period"
            >
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
              <option value="all">All Time</option>
            </select>

            {/* Quick Create */}
            <div className="relative">
              <button
                onClick={() => setQuickMenuOpen((v) => !v)}
                className="h-8.5 px-2.5 rounded-lg bg-[#465642] text-white hover:bg-[#364632] dark:bg-[#A7BE96] dark:text-[#171C19] flex items-center gap-1 text-[12px] font-medium cursor-pointer"
                aria-label="Quick create menu"
              >
                <Plus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">New</span>
              </button>
              {quickMenuOpen && (
                <div
                  className="absolute right-0 mt-1.5 w-52 card-surface py-1.5 shadow-xl z-40"
                  onMouseLeave={() => setQuickMenuOpen(false)}
                >
                  {[
                    ['Showroom Sale (POS)', '/pos'],
                    ['Custom Furniture Order', '/custom-orders'],
                    ['Quotation / Estimate', '/quotations'],
                    ['Furniture Product', '/products'],
                    ['Purchase Order', '/purchase-orders'],
                    ['Delivery Schedule', '/deliveries'],
                    ['Service Request', '/services'],
                  ].map(([label, path]) => (
                    <button
                      key={path}
                      onClick={() => {
                        navigate(path);
                        setQuickMenuOpen(false);
                      }}
                      className="w-full px-3.5 py-2 text-left text-[12.5px] text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors cursor-pointer"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Notifications */}
            <button
              onClick={() => navigate('/notifications')}
              className="relative h-8.5 w-8.5 rounded-lg border border-[var(--border-color)] hover:bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-secondary)] cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-[#C17C59] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Theme Toggle */}
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="h-8.5 w-8.5 rounded-lg border border-[var(--border-color)] hover:bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-secondary)] cursor-pointer"
              title="Toggle light/dark theme"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-[#D6A280]" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Role Switcher */}
            <div className="hidden sm:flex items-center gap-1.5 border border-[var(--border-color)] rounded-lg bg-[var(--bg-surface)]/70 px-2 h-8.5">
              <UserCheck className="h-3.5 w-3.5 text-[#465642] dark:text-[#A7BE96]" />
              <select
                value={activeRoleId}
                onChange={(e) => setActiveRoleId(e.target.value as typeof activeRoleId)}
                className="bg-transparent text-[12px] font-medium text-[var(--text-primary)] outline-none cursor-pointer max-w-[130px]"
                aria-label="Switch simulated role"
                title={currentRole.description}
              >
                {ROLES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.shortName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </header>

        {/* Workspace */}
        <main className="flex-1 p-3.5 sm:p-5 lg:p-6 max-w-[1600px] w-full mx-auto min-w-0">
          <Outlet />
        </main>

        <footer className="px-5 py-3 border-t border-[var(--border-color)] flex flex-col sm:flex-row items-center justify-between gap-1 text-[11px] text-[var(--text-muted)] no-print">
          <span>
            LEO Furniture OMS · Simulated local demonstration · Role: <strong>{currentRole.name}</strong>
          </span>
          <DeveloperCredit />
        </footer>
      </div>

      <CommandPalette />
    </div>
  );
}
