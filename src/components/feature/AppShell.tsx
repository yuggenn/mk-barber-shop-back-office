import React from 'react';
import {
  LayoutDashboard,
  Receipt,
  Scissors,
  BarChart3,
  Plus,
  Building2,
  Sun,
  Moon,
  Monitor,
  LogOut,
} from 'lucide-react';
import { BRANCHES, BranchId, ShopId } from '../../mocks/branches';

export type NavTab = 'overview' | 'sales' | 'barbers' | 'reports';
export type ThemeMode = 'peach' | 'dark';

interface AppShellProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  selectedBranch: BranchId;
  onSelectBranch: (branch: BranchId) => void;
  onOpenRecordSale: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onSwitchToStaffSheet: (branchId: ShopId) => void;
  onLogout: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'sales', label: 'Sales & Tickets', icon: Receipt },
  { id: 'barbers', label: 'Barbers & Rota', icon: Scissors },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
];

export function AppShell({
  activeTab,
  onSelectTab,
  selectedBranch,
  onSelectBranch,
  onOpenRecordSale,
  theme,
  onToggleTheme,
  onSwitchToStaffSheet,
  onLogout,
  children,
}: AppShellProps) {
  const activeNavLabel = NAV_ITEMS.find((item) => item.id === activeTab)?.label ?? 'Overview';
  const activeBranchLabel =
    selectedBranch === 'all'
      ? 'All 3 Branches (Setia Alam)'
      : BRANCHES.find((b) => b.id === selectedBranch)?.shortName ?? 'All Branches';

  const targetStaffBranch: ShopId =
    selectedBranch === 'all' ? 'setia-prima' : selectedBranch;

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 flex flex-col lg:flex-row items-stretch">
      {/* Left Sidebar Navigation (Desktop Sticky — stays in place while middle scrolls) */}
      <aside
        data-testid="app-sidebar"
        className="w-full lg:w-64 xl:w-68 shrink-0 bg-[#0E131F] border-b lg:border-b-0 lg:border-r border-slate-800/80 flex flex-col justify-between lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:self-start z-30"
      >
        <div>
          {/* Brand Header */}
          <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between">
            <div>
              <span className="text-base font-extrabold tracking-tight text-white font-display block">
                MK BARBER SHOP
              </span>
              <span className="text-xs text-slate-400 block mt-0.5">
                Boss Back Office · Setia Alam
              </span>
            </div>
            <div className="flex items-center gap-2 lg:hidden">
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={theme === 'peach' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
                className="p-2 rounded-lg bg-[#0B0F17] border border-slate-800 text-slate-300 hover:text-white cursor-pointer"
              >
                {theme === 'peach' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={onOpenRecordSale}
                className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Record Sale</span>
              </button>
            </div>
          </div>

          {/* Primary Navigation */}
          <nav aria-label="Main navigation" className="p-2.5 flex lg:flex-col gap-1 overflow-x-auto">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-3 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-amber-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-slate-950' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Branch Directory Quick-Switch in Sidebar (Desktop) */}
          <div className="hidden lg:block px-4 py-3 border-t border-slate-800/80">
            <div className="flex items-center justify-between px-2 mb-1.5">
              <span className="text-xs font-semibold text-slate-400">Branches (3)</span>
              {selectedBranch !== 'all' && (
                <button
                  type="button"
                  onClick={() => onSelectBranch('all')}
                  className="text-xs text-amber-400 hover:underline cursor-pointer"
                >
                  Show all
                </button>
              )}
            </div>
            <div className="space-y-1">
              {BRANCHES.map((branch) => {
                const isSelected = selectedBranch === branch.id;
                return (
                  <button
                    key={branch.id}
                    type="button"
                    onClick={() =>
                      onSelectBranch(selectedBranch === branch.id ? 'all' : branch.id)
                    }
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'bg-slate-800 text-amber-400 font-semibold'
                        : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{branch.shortName}</span>
                    </span>
                    <span className="font-mono tabular-nums text-[11px] text-slate-400">
                      {branch.totalChairs} {branch.totalChairs === 1 ? 'barber' : 'barbers'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Open Shop PC Staff Excel Sheet Switcher (Desktop) */}
          <div className="hidden lg:block px-4 py-3 border-t border-slate-800/80">
            <div className="px-2 mb-1.5 text-xs font-semibold text-slate-400">
              Shop PC Staff Excel Sheets
            </div>
            <div className="space-y-1">
              {BRANCHES.map((branch) => (
                <button
                  key={branch.id}
                  type="button"
                  onClick={() => onSwitchToStaffSheet(branch.id)}
                  className="w-full text-left px-3 py-1.5 rounded-lg text-xs text-slate-300 hover:bg-slate-800/60 hover:text-white flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2 truncate">
                    <Monitor className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="truncate">{branch.shortName} Sheet</span>
                  </span>
                  <span className="text-[11px] font-mono text-amber-400">Open</span>
                </button>
              ))}
            </div>
          </div>

          {/* Theme Switcher in Sidebar (Desktop) */}
          <div className="hidden lg:block px-4 py-3 border-t border-slate-800/80">
            <div className="px-2 mb-1.5 text-xs font-semibold text-slate-400">
              Appearance Mode
            </div>
            <div
              role="group"
              aria-label="Select appearance theme"
              className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#0B0F17] border border-slate-800"
            >
              <button
                type="button"
                onClick={() => theme !== 'peach' && onToggleTheme()}
                aria-pressed={theme === 'peach'}
                className={`py-1.5 px-2.5 rounded-md text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  theme === 'peach'
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Sun className="w-3.5 h-3.5 shrink-0" />
                <span>Light Mode</span>
              </button>
              <button
                type="button"
                onClick={() => theme !== 'dark' && onToggleTheme()}
                aria-pressed={theme === 'dark'}
                className={`py-1.5 px-2.5 rounded-md text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  theme === 'dark'
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Moon className="w-3.5 h-3.5 shrink-0" />
                <span>Dark Mode</span>
              </button>
            </div>
          </div>
        </div>

        {/* Boss Profile Footer (Desktop) */}
        <div className="hidden lg:flex p-3.5 border-t border-slate-800/80 bg-[#0B0F17]/60 items-center justify-between">
          <div className="text-xs">
            <p className="font-semibold text-slate-200">Boss / Admin</p>
            <p className="text-slate-400 mt-0.5">All 3 Setia Shops</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            aria-label="Lock session or switch login terminal"
            className="px-2.5 py-1.5 rounded-lg bg-[#111724] border border-slate-700 text-xs text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Lock</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar Contract (Sticky at top while scrolling middle content) */}
        <header className="sticky top-0 z-20 px-6 py-4 bg-[#0E131F]/95 backdrop-blur-xs border-b border-slate-800/80 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm min-w-0">
            <span className="text-slate-400 truncate">MK Barber Shop</span>
            <span className="text-slate-600" aria-hidden="true">/</span>
            <span className="font-semibold text-white whitespace-nowrap">{activeNavLabel}</span>
            <span className="text-slate-600 hidden sm:inline" aria-hidden="true">·</span>
            <span className="text-amber-400 text-xs sm:text-sm font-medium truncate hidden sm:inline">
              {activeBranchLabel}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onSwitchToStaffSheet(targetStaffBranch)}
              className="px-3 py-2 rounded-lg bg-[#0B0F17] hover:bg-slate-800 border border-slate-800 text-xs sm:text-sm font-medium text-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Monitor className="w-4 h-4 text-amber-400" />
              <span>Staff Excel View</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'peach' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              className="px-3 py-2 rounded-lg bg-[#0B0F17] hover:bg-slate-800 border border-slate-800 text-xs sm:text-sm font-medium text-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              {theme === 'peach' ? (
                <>
                  <Moon className="w-4 h-4 text-amber-400" />
                  <span className="hidden sm:inline">Dark Mode</span>
                </>
              ) : (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span className="hidden sm:inline">Light Mode</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenRecordSale}
              className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs sm:text-sm transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Record a Sale</span>
            </button>
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <main className="flex-1 p-5 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
