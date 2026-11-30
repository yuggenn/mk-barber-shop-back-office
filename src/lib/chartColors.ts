export const BRANCH_COLORS: Record<string, { hex: string; bg: string; text: string; border: string }> = {
  'setia-prima': {
    hex: '#D97706', // Copper Amber
    bg: 'bg-amber-500',
    text: 'text-amber-400',
    border: 'border-amber-500/40',
  },
  'setia-taipan': {
    hex: '#0EA5E9', // Crisp Sky
    bg: 'bg-sky-500',
    text: 'text-sky-400',
    border: 'border-sky-500/40',
  },
  'setia-indah': {
    hex: '#10B981', // Emerald Teal
    bg: 'bg-emerald-500',
    text: 'text-emerald-400',
    border: 'border-emerald-500/40',
  },
};

export function formatRM(amount: number, showDecimals = false): string {
  const formatted = amount.toLocaleString('en-MY', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  });
  return `RM ${formatted}`;
}
