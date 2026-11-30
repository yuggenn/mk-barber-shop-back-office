import React, { useState } from 'react';
import { Lock, ShieldCheck, Monitor, Sun, Moon } from 'lucide-react';
import { ShopId } from '../../mocks/branches';
import { ThemeMode } from '../../components/feature/AppShell';

export type AuthSession =
  | { role: 'boss' }
  | { role: 'staff'; branchId: ShopId };

interface AccountPreset {
  id: string;
  title: string;
  subtitle: string;
  pin: string;
  session: AuthSession;
  badge: string;
}

export const ACCOUNT_PRESETS: AccountPreset[] = [
  {
    id: 'boss-admin',
    title: 'Boss / Managing Director',
    subtitle: 'Full Back-Office Dashboard · All 3 Setia Alam Branches & Reports',
    pin: '8888',
    session: { role: 'boss' },
    badge: 'ADMIN · ALL SHOPS',
  },
  {
    id: 'staff-prima',
    title: 'Setia Prima — Shop PC',
    subtitle: 'Sojib & Amjad · Cash / QR / Tip Excel Key-In & 10:00 PM Shut Down',
    pin: '1111',
    session: { role: 'staff', branchId: 'setia-prima' },
    badge: 'STAFF · SETIA PRIMA',
  },
  {
    id: 'staff-taipan',
    title: 'Setia Taipan — Shop PC',
    subtitle: 'Choton & Bisnu · Cash / QR / Tip Excel Key-In & 10:00 PM Shut Down',
    pin: '2222',
    session: { role: 'staff', branchId: 'setia-taipan' },
    badge: 'STAFF · SETIA TAIPAN',
  },
  {
    id: 'staff-indah',
    title: 'Setia Indah — Shop PC',
    subtitle: 'Roonie · Cash / QR / Tip Excel Key-In & 10:00 PM Shut Down',
    pin: '3333',
    session: { role: 'staff', branchId: 'setia-indah' },
    badge: 'STAFF · SETIA INDAH',
  },
];

interface LoginPageProps {
  onLogin: (session: AuthSession) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function LoginPage({ onLogin, theme, onToggleTheme }: LoginPageProps) {
  const [selectedPreset, setSelectedPreset] = useState<AccountPreset>(ACCOUNT_PRESETS[0]);
  const [pinInput, setPinInput] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleSelectAccount = (preset: AccountPreset) => {
    setSelectedPreset(preset);
    setPinInput('');
    setError(null);
  };

  const handleSubmitPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === selectedPreset.pin) {
      onLogin(selectedPreset.session);
    } else {
      setError(`Incorrect PIN for ${selectedPreset.title}. Demo PIN is ${selectedPreset.pin}.`);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 flex flex-col justify-between p-5 sm:p-8">
      {/* Top Bar */}
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <div>
          <span className="text-lg font-extrabold tracking-tight text-white font-display block">
            MK BARBER SHOP
          </span>
          <span className="text-xs text-slate-400">
            Private Internal System · Setia Prima · Setia Taipan · Setia Indah
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          className="px-3 py-2 rounded-lg bg-[#111724] border border-slate-800 text-xs font-medium text-slate-200 flex items-center gap-2 cursor-pointer"
        >
          {theme === 'peach' ? (
            <>
              <Moon className="w-4 h-4 text-amber-400" />
              <span>Dark Mode</span>
            </>
          ) : (
            <>
              <Sun className="w-4 h-4 text-amber-400" />
              <span>Light Mode</span>
            </>
          )}
        </button>
      </header>

      {/* Main Login Card */}
      <main className="max-w-5xl w-full mx-auto my-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: Account / Terminal Selection */}
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-xl bg-[#111724] border border-slate-800/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
              <Lock className="w-3.5 h-3.5" />
              <span>RESTRICTED INTERNAL ACCESS (NO PUBLIC INDEXING)</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-2 tracking-tight">
              Select Login Terminal
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Choose Boss Mobile/PC for the full 3-branch dashboard, or select a Shop PC for the 2-barber daily Excel key-in sheet.
            </p>

            <div className="mt-6 space-y-3">
              {ACCOUNT_PRESETS.map((preset) => {
                const isSelected = selectedPreset.id === preset.id;
                const isBoss = preset.session.role === 'boss';
                return (
                  <div
                    key={preset.id}
                    onClick={() => handleSelectAccount(preset)}
                    className={`p-4 rounded-xl border transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-slate-800/80 border-amber-500'
                        : 'bg-[#0B0F17] border-slate-800 hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="p-2.5 rounded-lg bg-[#111724] border border-slate-700/80 text-amber-400 shrink-0 mt-0.5">
                        {isBoss ? (
                          <ShieldCheck className="w-5 h-5" />
                        ) : (
                          <Monitor className="w-5 h-5" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-white">{preset.title}</span>
                          <span className="text-[11px] font-mono text-amber-400">
                            · PIN: {preset.pin}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">{preset.subtitle}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      data-testid={`login-${preset.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onLogin(preset.session);
                      }}
                      className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Instant Enter
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="mt-6 pt-4 border-t border-slate-800/80 text-xs text-slate-400">
            Protected with <span className="font-mono text-slate-300">noindex, nofollow</span> — invisible to Google Search and public directories.
          </p>
        </div>

        {/* Right Column: Passcode Verification Box */}
        <div className="lg:col-span-5 p-6 sm:p-8 rounded-xl bg-[#111724] border border-slate-800/80 flex flex-col justify-between">
          <div>
            <span className="text-xs font-mono text-amber-400 font-semibold">
              {selectedPreset.badge}
            </span>
            <h2 className="text-xl font-bold text-white mt-1">
              Enter PIN for {selectedPreset.title}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Enter the 4-digit security PIN or use Instant Enter on the left.
            </p>

            <form onSubmit={handleSubmitPin} className="mt-6 space-y-4">
              {error && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-red-950/70 border border-red-800 text-xs text-red-200 font-medium"
                >
                  {error}
                </div>
              )}

              <div>
                <label
                  htmlFor="login-pin-input"
                  className="block text-xs font-semibold text-slate-300 mb-1.5"
                >
                  4-Digit Security PIN (Demo PIN: {selectedPreset.pin})
                </label>
                <input
                  id="login-pin-input"
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder={`Enter ${selectedPreset.pin}`}
                  className="w-full px-4 py-3 rounded-lg bg-[#0B0F17] border border-slate-700 text-lg font-mono tracking-widest text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-colors cursor-pointer"
              >
                Unlock {selectedPreset.title}
              </button>
            </form>
          </div>

          <div className="mt-8 pt-4 border-t border-slate-800/80 space-y-1.5 text-xs text-slate-400 font-mono">
            <div className="flex justify-between">
              <span>Boss Mobile / PC PIN:</span>
              <span className="text-white font-semibold">8888</span>
            </div>
            <div className="flex justify-between">
              <span>Setia Prima PC PIN:</span>
              <span className="text-white font-semibold">1111</span>
            </div>
            <div className="flex justify-between">
              <span>Setia Taipan PC PIN:</span>
              <span className="text-white font-semibold">2222</span>
            </div>
            <div className="flex justify-between">
              <span>Setia Indah PC PIN:</span>
              <span className="text-white font-semibold">3333</span>
            </div>
          </div>
        </div>
      </main>

      <footer className="max-w-5xl w-full mx-auto text-center text-xs text-slate-500">
        MK Barber Shop Internal Operations · Setia Alam
      </footer>
    </div>
  );
}
