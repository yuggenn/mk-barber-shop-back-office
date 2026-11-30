import { useState, useEffect } from 'react';
import { AppShell, NavTab, ThemeMode } from './components/feature/AppShell';
import { BranchId, BRANCH_MAP, ShopId } from './mocks/branches';
import {
  INITIAL_BARBERS,
  Barber,
  BarberStatus,
  DayOfWeek,
} from './mocks/barbers';
import { INITIAL_TRANSACTIONS, TicketTransaction } from './mocks/transactions';
import { SERVICES } from './mocks/services';
import { getNextShiftCode, NewBarberInput, NewSaleInput } from './lib/analytics';
import { DashboardPage } from './pages/dashboard/page';
import { SalesPage } from './pages/sales/page';
import { BarbersPage } from './pages/barbers/page';
import { ReportsPage } from './pages/reports/page';
import { RecordSaleModal } from './pages/sales/components/RecordSaleModal';
import { AuthSession, LoginPage } from './pages/auth/LoginPage';
import { ShutDownRecord, StaffSheetPage } from './pages/staff/StaffSheetPage';

const STORAGE_KEYS = {
  BARBERS: 'mk_barber_backoffice_barbers_sojib_v4',
  TX: 'mk_barber_backoffice_transactions_sojib_v4',
  THEME: 'mk_barber_backoffice_theme_v1',
  SESSION: 'mk_barber_backoffice_session_v1',
  SHUTDOWN: 'mk_barber_backoffice_shutdown_sojib_v4',
};

const LEGACY_BARBER_NAMES = new Set([
  'Danial Hakim',
  'Luqman Nulhakim',
  'Hafizuddin Razak',
  'Syafiq Aiman',
  'Farhan Zulkifli',
  'Izzat Iskandar',
]);

function getInitialTabFromPath(): NavTab {
  if (typeof window === 'undefined') return 'overview';
  const p = window.location.pathname.toLowerCase();
  if (p.startsWith('/sales')) return 'sales';
  if (p.startsWith('/barbers')) return 'barbers';
  if (p.startsWith('/reports')) return 'reports';
  return 'overview';
}

function getInitialSession(): AuthSession | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') {
    return { role: 'boss' };
  }
  const p = window.location.pathname.toLowerCase();
  if (p.startsWith('/staff')) {
    return { role: 'staff', branchId: 'setia-prima' };
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.SESSION);
    if (saved) return JSON.parse(saved);
  } catch {
    // ignore storage errors
  }
  return null;
}

export default function App() {
  const [session, setSession] = useState<AuthSession | null>(getInitialSession);
  const [activeTab, setActiveTab] = useState<NavTab>(getInitialTabFromPath);
  const [selectedBranch, setSelectedBranch] = useState<BranchId>('all');
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);

  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.THEME);
      if (saved === 'dark' || saved === 'peach') return saved;
    } catch {
      // ignore storage errors
    }
    return 'peach';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      if (session) {
        localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
      } else {
        localStorage.removeItem(STORAGE_KEYS.SESSION);
      }
    } catch {
      // ignore
    }
  }, [session]);

  const [barbers, setBarbers] = useState<Barber[]>(() => {
    try {
      // Clean up any legacy storage keys from earlier versions
      localStorage.removeItem('mk_barber_backoffice_barbers_v1');
      localStorage.removeItem('mk_barber_backoffice_barbers_v2');
      localStorage.removeItem('mk_barber_backoffice_barbers_v3');
      const saved = localStorage.getItem(STORAGE_KEYS.BARBERS);
      if (saved) {
        const parsed: Barber[] = JSON.parse(saved);
        const hasLegacy = parsed.some((b) => LEGACY_BARBER_NAMES.has(b.name));
        if (!hasLegacy && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_BARBERS;
  });

  const [transactions, setTransactions] = useState<TicketTransaction[]>(() => {
    try {
      localStorage.removeItem('mk_barber_backoffice_transactions_v1');
      localStorage.removeItem('mk_barber_backoffice_transactions_v2');
      localStorage.removeItem('mk_barber_backoffice_transactions_v3');
      const saved = localStorage.getItem(STORAGE_KEYS.TX);
      if (saved) {
        const parsed: TicketTransaction[] = JSON.parse(saved);
        const hasLegacy = parsed.some((t) => LEGACY_BARBER_NAMES.has(t.barberName));
        if (!hasLegacy && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_TRANSACTIONS;
  });

  const [shutDownRecords, setShutDownRecords] = useState<
    Partial<Record<ShopId, ShutDownRecord>>
  >(() => {
    try {
      localStorage.removeItem('mk_barber_backoffice_shutdown_v1');
      const saved = localStorage.getItem(STORAGE_KEYS.SHUTDOWN);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {};
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.BARBERS, JSON.stringify(barbers));
    } catch {
      // ignore
    }
  }, [barbers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.TX, JSON.stringify(transactions));
    } catch {
      // ignore
    }
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SHUTDOWN, JSON.stringify(shutDownRecords));
    } catch {
      // ignore
    }
  }, [shutDownRecords]);

  useEffect(() => {
    const onPopState = () => {
      setActiveTab(getInitialTabFromPath());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleSelectTab = (tab: NavTab) => {
    setActiveTab(tab);
    const nextPath = tab === 'overview' ? '/' : `/${tab}`;
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'peach' ? 'dark' : 'peach'));
  };

  const handleSubmitSale = (sale: NewSaleInput) => {
    const branch = BRANCH_MAP[sale.branchId];
    const barber = barbers.find((b) => b.id === sale.barberId);
    const service = SERVICES.find((s) => s.id === sale.serviceId);

    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const nextNum = 1008 + transactions.length + 1;

    const newTx: TicketTransaction = {
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ticketNo: `#MK-${nextNum}`,
      time: `${hh}:${mm}`,
      clientName: sale.clientName,
      serviceId: sale.serviceId,
      serviceName: service?.name ?? 'Signature Skin Fade & Cut',
      barberId: sale.barberId,
      barberName: barber?.name ?? 'Sojib',
      branchId: sale.branchId,
      branchName: branch.shortName,
      price: sale.price,
      cashAmount:
        typeof sale.cashAmount === 'number'
          ? sale.cashAmount
          : sale.paymentMethod === 'Cash'
          ? sale.price
          : 0,
      qrAmount:
        typeof sale.qrAmount === 'number'
          ? sale.qrAmount
          : sale.paymentMethod !== 'Cash'
          ? sale.price
          : 0,
      tip: sale.tip,
      total: sale.price + sale.tip,
      paymentMethod: sale.paymentMethod,
    };

    setTransactions((prev) => [newTx, ...prev]);

    setBarbers((prev) =>
      prev.map((b) => {
        if (b.id !== sale.barberId) return b;
        return {
          ...b,
          cutsToday: b.cutsToday + 1,
          takingsToday: b.takingsToday + sale.price,
          tipsToday: b.tipsToday + sale.tip,
        };
      })
    );
  };

  const handleDeleteTransaction = (txId: string) => {
    const target = transactions.find((t) => t.id === txId);
    if (!target) return;

    setTransactions((prev) => prev.filter((t) => t.id !== txId));
    setBarbers((prev) =>
      prev.map((b) => {
        if (b.id !== target.barberId) return b;
        return {
          ...b,
          cutsToday: Math.max(0, b.cutsToday - 1),
          takingsToday: Math.max(0, b.takingsToday - target.price),
          tipsToday: Math.max(0, b.tipsToday - target.tip),
        };
      })
    );
  };

  const handleAddBarber = (input: NewBarberInput) => {
    const newBarber: Barber = {
      id: `brb-${Date.now()}`,
      name: input.name,
      role: input.role,
      branchId: input.branchId,
      chairNumber: input.chairNumber,
      status: 'available',
      cutsToday: 0,
      takingsToday: 0,
      tipsToday: 0,
      rating: 4.9,
      specialties: ['Skin Fade', 'Scissor Cut', 'Beard Lineup'],
      rota: {
        Mon: '10-10',
        Tue: '10-10',
        Wed: '10-10',
        Thu: 'OFF',
        Fri: '10-10',
        Sat: '10-10',
        Sun: '10-10',
      },
    };
    setBarbers((prev) => [...prev, newBarber]);
  };

  const handleDeleteBarber = (barberId: string) => {
    setBarbers((prev) => prev.filter((b) => b.id !== barberId));
  };

  const handleToggleBarberStatus = (barberId: string) => {
    const statusOrder: BarberStatus[] = ['in-chair', 'available', 'on-break', 'off'];
    setBarbers((prev) =>
      prev.map((b) => {
        if (b.id !== barberId) return b;
        const idx = statusOrder.indexOf(b.status);
        const nextStatus = statusOrder[(idx + 1) % statusOrder.length];
        return {
          ...b,
          status: nextStatus,
          currentClient:
            nextStatus === 'in-chair' ? b.currentClient ?? 'Walk-in Client' : undefined,
          currentService:
            nextStatus === 'in-chair'
              ? b.currentService ?? 'Signature Skin Fade & Cut'
              : undefined,
          startedAt: nextStatus === 'in-chair' ? b.startedAt ?? '14:35' : undefined,
        };
      })
    );
  };

  const handleCycleShift = (barberId: string, day: DayOfWeek) => {
    setBarbers((prev) =>
      prev.map((b) => {
        if (b.id !== barberId) return b;
        return {
          ...b,
          rota: {
            ...b.rota,
            [day]: getNextShiftCode(b.rota[day]),
          },
        };
      })
    );
  };

  const handleConfirmShutDown = (record: ShutDownRecord) => {
    setShutDownRecords((prev) => ({
      ...prev,
      [record.branchId]: record,
    }));
  };

  const handleReopenDay = (branchId: ShopId) => {
    setShutDownRecords((prev) => {
      const next = { ...prev };
      delete next[branchId];
      return next;
    });
  };

  // 1. Login Gate
  if (!session) {
    return (
      <LoginPage
        onLogin={setSession}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />
    );
  }

  // 2. Staff PC Excel Sheet View
  if (session.role === 'staff') {
    return (
      <StaffSheetPage
        branchId={session.branchId}
        onChangeBranchForTesting={(bId) => setSession({ role: 'staff', branchId: bId })}
        barbers={barbers}
        transactions={transactions}
        onAddExcelRow={handleSubmitSale}
        onDeleteTransaction={handleDeleteTransaction}
        shutDownRecord={shutDownRecords[session.branchId]}
        onConfirmShutDown={handleConfirmShutDown}
        onReopenDay={handleReopenDay}
        onSwitchToBoss={() => setSession({ role: 'boss' })}
        onLogout={() => setSession(null)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />
    );
  }

  // 3. Boss Full Back-Office Dashboard
  const defaultModalBranch: ShopId =
    selectedBranch === 'all' ? 'setia-prima' : selectedBranch;

  return (
    <AppShell
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
      selectedBranch={selectedBranch}
      onSelectBranch={setSelectedBranch}
      onOpenRecordSale={() => setIsRecordModalOpen(true)}
      theme={theme}
      onToggleTheme={handleToggleTheme}
      onSwitchToStaffSheet={(branchId) => setSession({ role: 'staff', branchId })}
      onLogout={() => setSession(null)}
    >
      {activeTab === 'overview' && (
        <DashboardPage
          selectedBranch={selectedBranch}
          onSelectBranch={setSelectedBranch}
          barbers={barbers}
          transactions={transactions}
          onNavigateTab={handleSelectTab}
          onOpenRecordSale={() => setIsRecordModalOpen(true)}
        />
      )}

      {activeTab === 'sales' && (
        <SalesPage
          selectedBranch={selectedBranch}
          onSelectBranch={setSelectedBranch}
          barbers={barbers}
          transactions={transactions}
          onOpenRecordSale={() => setIsRecordModalOpen(true)}
        />
      )}

      {activeTab === 'barbers' && (
        <BarbersPage
          selectedBranch={selectedBranch}
          onSelectBranch={setSelectedBranch}
          barbers={barbers}
          onToggleBarberStatus={handleToggleBarberStatus}
          onCycleShift={handleCycleShift}
          onAddBarber={handleAddBarber}
          onDeleteBarber={handleDeleteBarber}
        />
      )}

      {activeTab === 'reports' && (
        <ReportsPage
          selectedBranch={selectedBranch}
          onSelectBranch={setSelectedBranch}
          barbers={barbers}
        />
      )}

      <RecordSaleModal
        isOpen={isRecordModalOpen}
        defaultBranch={defaultModalBranch}
        barbers={barbers}
        onClose={() => setIsRecordModalOpen(false)}
        onSubmitSale={handleSubmitSale}
      />
    </AppShell>
  );
}
