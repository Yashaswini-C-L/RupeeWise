import React from 'react';
import { formatRupees } from '../../utils/formatCurrency.js';

function TrajectoryChart({ monthlyComparison = [] }) {
  if (!monthlyComparison.length) return null;

  const width = 640;
  const height = 190;
  const padX = 44;
  const padY = 22;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const allVals = monthlyComparison.flatMap((d) => [d.yourNetWorth, d.optimalNetWorth, 0]);
  const minVal = Math.min(...allVals);
  const maxVal = Math.max(...allVals, 1000);
  const range = Math.max(1, maxVal - minVal);

  const toX = (idx) => padX + (idx / Math.max(1, monthlyComparison.length - 1)) * innerW;
  const toY = (val) => padY + ((maxVal - val) / range) * innerH;

  const zeroY = toY(0);
  const yourPoints = monthlyComparison.map((d, i) => `${toX(i)},${toY(d.yourNetWorth)}`).join(' ');
  const optimalPoints = monthlyComparison
    .map((d, i) => `${toX(i)},${toY(d.optimalNetWorth)}`)
    .join(' ');

  const lastPoint = monthlyComparison[monthlyComparison.length - 1];
  const yourIsNegative = lastPoint.yourNetWorth < 0;

  return (
    <div className="pt-4 border-t border-[#E5E0D8] space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-[#1C1917]">12-Month Net Worth Trajectory</span>
        <div className="flex items-center gap-4 text-[11px] font-medium">
          <span className="inline-flex items-center gap-1.5 text-[#134E4A]">
            <span className="w-3 h-0.5 bg-[#134E4A] inline-block" /> Optimal Smart Path
          </span>
          <span
            className={`inline-flex items-center gap-1.5 ${
              yourIsNegative ? 'text-[#B43E1B]' : 'text-[#E09F3E]'
            }`}
          >
            <span
              className={`w-3 h-0.5 inline-block ${
                yourIsNegative ? 'bg-[#D95D39]' : 'bg-[#E09F3E]'
              }`}
            />{' '}
            Your Path
          </span>
        </div>
      </div>

      <div className="w-full overflow-hidden rounded-2xl bg-[#F8F6F1] border border-[#E5E0D8] p-2 sm:p-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-40 sm:h-48"
          role="img"
          aria-label="12-month compounding trajectory comparing Your Path and Optimal Smart Path"
        >
          {/* Baseline ₹0 line */}
          <line
            x1={padX}
            y1={zeroY}
            x2={width - padX}
            y2={zeroY}
            stroke="#E5E0D8"
            strokeDasharray="4 4"
            strokeWidth="1.5"
          />
          <text x={4} y={zeroY + 4} fill="#57534E" fontSize="10" fontFamily="JetBrains Mono">
            ₹0
          </text>

          {/* Optimal Smart Path Line */}
          <polyline
            fill="none"
            stroke="#134E4A"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={optimalPoints}
          />

          {/* Your Path Line */}
          <polyline
            fill="none"
            stroke={yourIsNegative ? '#D95D39' : '#E09F3E'}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={yourPoints}
          />

          {/* End Points */}
          <circle
            cx={toX(monthlyComparison.length - 1)}
            cy={toY(lastPoint.optimalNetWorth)}
            r="4.5"
            fill="#134E4A"
          />
          <circle
            cx={toX(monthlyComparison.length - 1)}
            cy={toY(lastPoint.yourNetWorth)}
            r="4.5"
            fill={yourIsNegative ? '#D95D39' : '#E09F3E'}
          />

          {/* X-axis month markers */}
          {[0, 3, 6, 9, 12].map((mIdx) => (
            <text
              key={mIdx}
              x={toX(mIdx)}
              y={height - 4}
              textAnchor="middle"
              fill="#57534E"
              fontSize="10"
              fontFamily="JetBrains Mono"
            >
              {mIdx === 0 ? 'Start' : `M${mIdx}`}
            </text>
          ))}
        </svg>
      </div>
    </div>
  );
}

export default function YearComparisonBars({ projection }) {
  if (!projection) return null;

  const { yourPath, optimalPath, rupeeGap, monthlyComparison } = projection;
  const maxAbs = Math.max(
    Math.abs(yourPath.projectedOneYearNet),
    Math.abs(optimalPath.projectedOneYearNet),
    1000
  );

  const yourWidth = Math.max(8, Math.round((Math.abs(yourPath.projectedOneYearNet) / maxAbs) * 100));
  const optimalWidth = Math.max(
    8,
    Math.round((Math.abs(optimalPath.projectedOneYearNet) / maxAbs) * 100)
  );
  const yourIsNegative = yourPath.projectedOneYearNet < 0;

  return (
    <section className="passbook-surface rounded-3xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#57534E]">
            Fast-Forward 1 Year Comparison
          </p>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-[#1C1917]">
            Your 1-Year Path vs. Optimal Smart Path
          </h2>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FEF8EC] border border-[#E09F3E]/50 self-start">
          <span className="text-xs font-semibold text-[#925E12]">1-Year Rupee Gap:</span>
          <span className="font-mono font-bold text-sm sm:text-base text-[#1C1917] tabular-nums">
            {rupeeGap <= 0 ? '₹0 (Optimal!)' : formatRupees(rupeeGap)}
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {/* Your 1-Year Path Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-[#1C1917]">Your 1-Year Path</span>
            <span
              className={`font-mono font-bold text-base sm:text-lg tabular-nums ${
                yourIsNegative ? 'text-[#B43E1B]' : 'text-[#134E4A]'
              }`}
            >
              {formatRupees(yourPath.projectedOneYearNet)}
            </span>
          </div>
          <div className="w-full h-8 rounded-xl bg-[#F8F6F1] border border-[#E5E0D8] p-1 flex items-center">
            <div
              className={`h-full rounded-lg transition-all duration-500 ${
                yourIsNegative ? 'bg-[#D95D39]' : 'bg-[#134E4A]/80'
              }`}
              style={{ width: `${yourWidth}%` }}
            />
          </div>
          {yourIsNegative && (
            <p className="text-xs text-[#B43E1B] font-medium">
              Negative net worth driven by revolving credit card debt and/or scam losses.
            </p>
          )}
        </div>

        {/* Optimal Smart Path Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-[#134E4A]">
              Optimal Smart Path ({projection.personaName})
            </span>
            <span className="font-mono font-bold text-base sm:text-lg text-[#134E4A] tabular-nums">
              {formatRupees(optimalPath.projectedOneYearNet)}
            </span>
          </div>
          <div className="w-full h-8 rounded-xl bg-[#F8F6F1] border border-[#E5E0D8] p-1 flex items-center">
            <div
              className="h-full rounded-lg bg-[#134E4A] transition-all duration-500"
              style={{ width: `${optimalWidth}%` }}
            />
          </div>
          <p className="text-xs text-[#57534E]">
            Avoids UPI scams, clears the ₹4,500 card bill in full (₹0 APR), and automates ₹2,500/mo
            at 10% p.a.
          </p>
        </div>
      </div>

      <TrajectoryChart monthlyComparison={monthlyComparison} />
    </section>
  );
}
