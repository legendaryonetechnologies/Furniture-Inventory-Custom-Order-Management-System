import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { RoleId } from '@/config/roles';

export type ThemeMode = 'light' | 'dark' | 'system';

interface AppState {
  theme: ThemeMode;
  sidebarCollapsed: boolean;
  mobileMenuOpen: boolean;
  activeRoleId: RoleId;
  activeBranchId: string; // 'all' or branch id
  activePeriod: '7d' | '30d' | '90d' | 'all';
  commandOpen: boolean;
  setTheme: (theme: ThemeMode) => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setMobileMenuOpen: (open: boolean) => void;
  setActiveRoleId: (roleId: RoleId) => void;
  setActiveBranchId: (branchId: string) => void;
  setActivePeriod: (period: '7d' | '30d' | '90d' | 'all') => void;
  setCommandOpen: (open: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme: 'light',
      sidebarCollapsed: false,
      mobileMenuOpen: false,
      activeRoleId: 'admin',
      activeBranchId: 'all',
      activePeriod: '30d',
      commandOpen: false,
      setTheme: (theme) => set({ theme }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
      setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),
      setActiveRoleId: (roleId) => set({ activeRoleId: roleId }),
      setActiveBranchId: (branchId) => set({ activeBranchId: branchId }),
      setActivePeriod: (period) => set({ activePeriod: period }),
      setCommandOpen: (open) => set({ commandOpen: open }),
    }),
    {
      name: 'leo-furniture-prefs',
      partialize: (s) => ({
        theme: s.theme,
        sidebarCollapsed: s.sidebarCollapsed,
        activeRoleId: s.activeRoleId,
        activeBranchId: s.activeBranchId,
        activePeriod: s.activePeriod,
      }),
    }
  )
);
