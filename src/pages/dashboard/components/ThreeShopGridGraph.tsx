import { useState } from 'react';
import { TrendingUp, TrendingDown, Eye, EyeOff } from 'lucide-react';
import { BranchId, ShopId } from '../../../mocks/branches';
import {
  REVENUE_14_DAYS,
  REVENUE_7_DAYS,
  REVENUE_12_MONTHS,
  YEAR_BY_YEAR_GRID,
} from '../../../mocks/sales';
import { formatRM } from '../../../lib/chartColors';

type CategoryMode = '14d' | '7d' | '12m' | 'yearly';
type AggregateMode = 'revenue' | 'tickets' | 'average';

interface ShopSeriesMeta {
  id: ShopId;
  name: string;
  barbers: string;
  stroke: string;
  dotFill: string;
  badgeBg: string;
  textColor: string;
}

const SHOP_SERIES: ShopSeriesMeta[] = [
  {
    id: 'setia-prima',
    name: 'Setia Prima',
    barbers: 'Sojib & Amjad',
    stroke: '#F59E0B', // Amber / Gold
    dotFill: '#F59E0B',
    badgeBg: 'bg-amber-500',
    textColor: 'text-amber-400',
  },
  {
    id: 'setia-taipan',
    name: 'Setia Taipan',
    barbers: 'Choton & Bisnu',
    stroke: '#0EA5E9', // Sky Blue
    dotFill: '#0EA5E9',
    badgeBg: 'bg-sky-500',
    textColor: 'text-sky-400',
  },
  {
    id: 'setia-indah',
    name: 'Setia Indah',
    barbers: 'Roonie',
    stroke: '#10B981', // Emerald Green
    dotFill: '#10B981',
    badgeBg: 'bg-emerald-500',
    textColor: 'text-emerald-400',
  },
];

interface NormalizedPoint {
  label: string;
  values: Record<ShopId, number>;
}

interface ThreeShopGridGraphProps {
  selectedBranch: BranchId;
  onSelectBranch: (branch: BranchId) => void;
}

export function ThreeShopGridGraph({
  selectedBranch,
  onSelectBranch,
}: ThreeShopGridGraphProps) {
  const [categoryMode, setCategoryMode] = useState<CategoryMode>('12m');
  const [aggregateMode, setAggregateMode] = useState<AggregateMode>('revenue');
  const [visibleShops, setVisibleShops] = useState<Record<ShopId, boolean>>({
    'setia-prima': true,
    'setia-taipan': true,
    'setia-indah': true,
  });
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const toggleShopVisibility = (shopId: ShopId) => {
    setVisibleShops((prev) => {
      const next = { ...prev, [shopId]: !prev[shopId] };
      // Ensure at least one series stays visible
      if (!next['setia-prima'] && !next['setia-taipan'] && !next['setia-indah']) {
        return prev;
      }
      return next;
    });
  };

  // Build normalized data points based on CategoryMode & AggregateMode
  const points: NormalizedPoint[] = (() => {
    if (categoryMode === 'yearly') {
      const chronological = [...YEAR_BY_YEAR_GRID].reverse();
      return chronological.map((row) => {
        const getVal = (id: ShopId) => {
          if (aggregateMode === 'revenue') return row[id];
          if (aggregateMode === 'tickets') return row.tickets[id];
          return Math.round(row[id] / Math.max(row.tickets[id], 1));
        };
        return {
          label: `FY ${row.year}`,
          values: {
            'setia-prima': getVal('setia-prima'),
            'setia-taipan': getVal('setia-taipan'),
            'setia-indah': getVal('setia-indah'),
          },
        };
      });
    }

    const rawSeries =
      categoryMode === '7d'
        ? REVENUE_7_DAYS
        : categoryMode === '14d'
        ? REVENUE_14_DAYS
        : REVENUE_12_MONTHS;

    return rawSeries.map((pt) => {
      const getVal = (id: ShopId) => {
        if (aggregateMode === 'revenue') return pt[id];
        if (aggregateMode === 'tickets') return pt.tickets[id];
        return Math.round(pt[id] / Math.max(pt.tickets[id], 1));
      };
      return {
        label: pt.label,
        values: {
          'setia-prima': getVal('setia-prima'),
          'setia-taipan': getVal('setia-taipan'),
          'setia-indah': getVal('setia-indah'),
        },
      };
    });
  })();

  // Determine Y-axis scale
  const activeShopIds = SHOP_SERIES.map((s) => s.id).filter(
    (id) =>
      visibleShops[id] && (selectedBranch === 'all' || selectedBranch === id)
  );

  const allValues: number[] = [];
  points.forEach((pt) => {
    activeShopIds.forEach((id) => {
      allValues.push(pt.values[id]);
    });
  });

  const rawMax = Math.max(...allValues, 100);
  const rawMin = Math.min(...allValues, 0);

  // Create 5 clean horizontal grid steps (0%, 25%, 50%, 75%, 100%)
  const yMin = rawMin > 0 ? Math.floor((rawMin * 0.75) / 10) * 10 : 0;
  const yMax = Math.ceil((rawMax * 1.08) / 10) * 10;
  const ySpan = Math.max(yMax - yMin, 1);

  const gridTicks = [1, 0.75, 0.5, 0.25, 0].map((ratio) =>
    Math.round(yMin + ySpan * ratio)
  );

  // SVG coordinate system
  const svgWidth = 760;
  const svgHeight = 310;
  const padLeft = 68;
  const padRight = 24;
  const padTop = 22;
  const padBottom = 52;
  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;

  const getX = (idx: number) => {
    if (points.length <= 1) return padLeft + plotW / 2;
    return padLeft + (idx / (points.length - 1)) * plotW;
  };

  const getY = (val: number) => {
    const clamped = Math.max(yMin, Math.min(yMax, val));
    return padTop + plotH - ((clamped - yMin) / ySpan) * plotH;
  };

  const formatAxisValue = (val: number) => {
    if (aggregateMode === 'tickets') return val.toLocaleString();
    if (val >= 10000) return `${(val / 1000).toFixed(0)}k`;
    return val.toLocaleString();
  };

  const formatMetricValue = (val: number) => {
    if (aggregateMode === 'tickets') return `${val.toLocaleString()} cuts`;
    return formatRM(val);
  };

  return (
    <section
      data-testid="three-shop-grid-graph"
      className="rounded-xl bg-[#111724] border border-slate-800/80 overflow-hidden"
    >
      {/* Top Header */}
      <div className="px-6 py-4 border-b border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-white">
            3-Shop Performance Grid Graph (Increase vs Decrease)
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Multi-line grid comparison for Setia Prima, Setia Taipan, and Setia Indah
          </p>
        </div>

        {/* Instant Increase / Decrease Badges per Shop */}
        <div className="flex flex-wrap items-center gap-2">
          {SHOP_SERIES.map((shop) => {
            const firstVal = points[0]?.values[shop.id] ?? 0;
            const prevVal =
              points[Math.max(0, points.length - 2)]?.values[shop.id] ?? firstVal;
            const lastVal = points[points.length - 1]?.values[shop.id] ?? 0;
            const diff = lastVal - prevVal;
            const pct =
              prevVal > 0 ? Number(((diff / prevVal) * 100).toFixed(1)) : 0;
            const isUp = diff >= 0;

            return (
              <div
                key={shop.id}
                className="px-2.5 py-1 rounded-lg bg-[#0B0F17] border border-slate-800 flex items-center gap-1.5 text-xs font-mono tabular-nums"
              >
                <span className={`w-2 h-2 rounded-full ${shop.badgeBg}`} />
                <span className="font-semibold text-white">{shop.name}:</span>
                {isUp ? (
                  <span className="text-emerald-400 font-bold inline-flex items-center gap-0.5">
                    <TrendingUp className="w-3.5 h-3.5" />+{pct}% Increase
                  </span>
                ) : (
                  <span className="text-red-400 font-bold inline-flex items-center gap-0.5">
                    <TrendingDown className="w-3.5 h-3.5" />
                    {pct}% Decrease
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Split Layout: Left Grid Line Chart + Right Data/Series Panel (matching reference image) */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left 8 Columns: Multi-Series Grid Line Graph */}
        <div className="lg:col-span-8 p-5 sm:p-6 border-b lg:border-b-0 lg:border-r border-slate-800/80 flex flex-col justify-between">
          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full h-auto min-w-[540px] select-none"
              role="img"
              aria-label="Three shop performance line grid chart"
            >
              {/* Horizontal Grid Lines & Y-Axis Labels */}
              {gridTicks.map((tickVal, i) => {
                const y = padTop + (i / (gridTicks.length - 1)) * plotH;
                return (
                  <g key={i}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={svgWidth - padRight}
                      y2={y}
                      stroke="#334155"
                      strokeOpacity={0.45}
                      strokeWidth={1}
                    />
                    <text
                      x={padLeft - 10}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-slate-400 text-[11px] font-mono"
                    >
                      {formatAxisValue(tickVal)}
                    </text>
                  </g>
                );
              })}

              {/* Vertical Subtle Grid Guides on Hover or Category */}
              {points.map((pt, idx) => {
                const x = getX(idx);
                const isHovered = hoveredIndex === idx;
                return (
                  <g key={pt.label}>
                    <line
                      x1={x}
                      y1={padTop}
                      x2={x}
                      y2={padTop + plotH}
                      stroke={isHovered ? '#F59E0B' : '#334155'}
                      strokeOpacity={isHovered ? 0.55 : 0.2}
                      strokeDasharray={isHovered ? undefined : '3 3'}
                      strokeWidth={isHovered ? 1.5 : 1}
                    />
                    {/* Angled X-Axis Label like reference sheet chart */}
                    <text
                      x={x}
                      y={padTop + plotH + 22}
                      textAnchor="end"
                      transform={`rotate(-25, ${x}, ${padTop + plotH + 22})`}
                      className="fill-slate-400 text-[11px] font-mono"
                    >
                      {pt.label}
                    </text>
                  </g>
                );
              })}

              {/* Polylines & Data Dots for Each Visible Shop */}
              {SHOP_SERIES.map((shop) => {
                const isVisible =
                  visibleShops[shop.id] &&
                  (selectedBranch === 'all' || selectedBranch === shop.id);
                if (!isVisible) return null;

                const polyPoints = points
                  .map((pt, idx) => `${getX(idx)},${getY(pt.values[shop.id])}`)
                  .join(' ');

                return (
                  <g key={shop.id}>
                    <polyline
                      fill="none"
                      stroke={shop.stroke}
                      strokeWidth={2.75}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={polyPoints}
                    />
                    {points.map((pt, idx) => {
                      const cx = getX(idx);
                      const cy = getY(pt.values[shop.id]);
                      const val = pt.values[shop.id];
                      const isHovered = hoveredIndex === idx;
                      return (
                        <g
                          key={`${shop.id}-${pt.label}`}
                          onMouseEnter={() => setHoveredIndex(idx)}
                          onMouseLeave={() => setHoveredIndex(null)}
                          className="cursor-pointer"
                        >
                          <circle
                            cx={cx}
                            cy={cy}
                            r={isHovered ? 6 : 4.2}
                            fill={shop.dotFill}
                            stroke="#0B0F17"
                            strokeWidth={1.5}
                          />
                          <title>{`${shop.name} (${pt.label}): ${formatMetricValue(val)}`}</title>
                        </g>
                      );
                    })}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Interactive Hover Readout / Period Comparison Footer */}
          <div className="mt-3 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs font-mono tabular-nums">
            {hoveredIndex !== null && points[hoveredIndex] ? (
              <div className="flex flex-wrap items-center gap-4">
                <span className="font-bold text-white">
                  Period: {points[hoveredIndex].label}
                </span>
                {SHOP_SERIES.map((shop) => (
                  <span key={shop.id} className={shop.textColor}>
                    {shop.name}:{' '}
                    <strong>
                      {formatMetricValue(points[hoveredIndex].values[shop.id])}
                    </strong>
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-slate-400">
                Hover any dot on the grid graph to inspect exact shop numbers for that period.
              </span>
            )}
            <span className="text-slate-400">
              Latest vs Previous Step shown in top badges
            </span>
          </div>
        </div>

        {/* Right 4 Columns: Chart Data & Series Control Panel (like Google Sheets / Excel sidebar) */}
        <div className="lg:col-span-4 p-5 sm:p-6 bg-[#0E131F] flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Chart Data & Series
              </span>
              <span className="text-[11px] font-mono text-amber-400">
                3 Branches Active
              </span>
            </div>

            {/* Categories Selector */}
            <div>
              <label
                htmlFor="grid-graph-category"
                className="block text-xs font-semibold text-slate-400 mb-1.5"
              >
                Categories (Time Axis)
              </label>
              <select
                id="grid-graph-category"
                value={categoryMode}
                onChange={(e) => setCategoryMode(e.target.value as CategoryMode)}
                className="w-full px-3 py-2 rounded-lg bg-[#0B0F17] border border-slate-700 text-xs font-semibold text-white focus:outline-none focus:border-amber-500"
              >
                <option value="12m">Monthly (Jan – Dec · 12 Months)</option>
                <option value="14d">Daily (Last 14 Days)</option>
                <option value="7d">Daily (Last 7 Days)</option>
                <option value="yearly">Yearly (FY 2023 – FY 2026)</option>
              </select>
            </div>

            {/* Aggregate Selector */}
            <div>
              <label
                htmlFor="grid-graph-aggregate"
                className="block text-xs font-semibold text-slate-400 mb-1.5"
              >
                Aggregate (Metric)
              </label>
              <select
                id="grid-graph-aggregate"
                value={aggregateMode}
                onChange={(e) => setAggregateMode(e.target.value as AggregateMode)}
                className="w-full px-3 py-2 rounded-lg bg-[#0B0F17] border border-slate-700 text-xs font-semibold text-white focus:outline-none focus:border-amber-500"
              >
                <option value="revenue">Total Sales Revenue (RM)</option>
                <option value="tickets">Total Customer Cuts (Tickets)</option>
                <option value="average">Average Ticket Price (RM)</option>
              </select>
            </div>

            {/* Series List (Setia Prima, Setia Taipan, Setia Indah) */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-400">
                  Series (3 Shops)
                </span>
                {selectedBranch !== 'all' && (
                  <button
                    type="button"
                    onClick={() => onSelectBranch('all')}
                    className="text-[11px] font-semibold text-amber-400 hover:underline cursor-pointer"
                  >
                    Show All 3 Shops
                  </button>
                )}
              </div>

              <div className="space-y-2">
                {SHOP_SERIES.map((shop) => {
                  const isChecked = visibleShops[shop.id];
                  const firstVal = points[0]?.values[shop.id] ?? 0;
                  const lastVal = points[points.length - 1]?.values[shop.id] ?? 0;
                  const overallDiff = lastVal - firstVal;
                  const overallPct =
                    firstVal > 0
                      ? Number(((overallDiff / firstVal) * 100).toFixed(1))
                      : 0;
                  const isOverallUp = overallDiff >= 0;

                  return (
                    <div
                      key={shop.id}
                      onClick={() => toggleShopVisibility(shop.id)}
                      className={`p-3 rounded-lg border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                        isChecked
                          ? 'bg-[#111724] border-slate-700/90'
                          : 'bg-[#0B0F17] border-slate-800 opacity-55'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-3 h-3 rounded-full shrink-0 ${shop.badgeBg}`}
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">
                            {shop.name}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">
                            {shop.barbers}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0 font-mono tabular-nums text-right">
                        <div>
                          <div className="text-xs font-bold text-white">
                            {formatMetricValue(lastVal)}
                          </div>
                          <div
                            className={`text-[10px] font-semibold ${
                              isOverallUp ? 'text-emerald-400' : 'text-red-400'
                            }`}
                          >
                            {isOverallUp ? `+${overallPct}% period` : `${overallPct}% period`}
                          </div>
                        </div>
                        {isChecked ? (
                          <Eye className="w-3.5 h-3.5 text-slate-400" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800 text-[11px] text-slate-400">
            Click any shop series above to toggle its line on the grid chart.
          </div>
        </div>
      </div>
    </section>
  );
}
