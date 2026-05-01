import React, { useState } from 'react';

const data = [
  { name: 'Jan', revenue: 4000 },
  { name: 'Feb', revenue: 5000 },
  { name: 'Mar', revenue: 3000 },
  { name: 'Apr', revenue: 7000 },
  { name: 'May', revenue: 5000 },
  { name: 'Jun', revenue: 8000 },
  { name: 'Jul', revenue: 12000 },
  { name: 'Aug', revenue: 10000 },
  { name: 'Sep', revenue: 14000 },
  { name: 'Oct', revenue: 16000 },
  { name: 'Nov', revenue: 12000 },
  { name: 'Dec', revenue: 18000 },
];

const PADDING = { top: 16, right: 24, bottom: 32, left: 56 };
const COLOR = '#4361ee';

function formatDollar(value) {
  if (value >= 1000) return '$' + value / 1000 + 'k';
  return '$' + value;
}

const RevenueChart = () => {
  const [tooltip, setTooltip] = useState(null);

  const maxVal = Math.max(...data.map((d) => d.revenue));
  const minVal = 0;
  const range = maxVal - minVal || 1;

  // Chart inner dimensions — use viewBox so it scales
  const vbW = 600;
  const vbH = 260;
  const innerW = vbW - PADDING.left - PADDING.right;
  const innerH = vbH - PADDING.top - PADDING.bottom;

  const xStep = innerW / (data.length - 1);

  const toX = (i) => PADDING.left + i * xStep;
  const toY = (val) => PADDING.top + innerH - ((val - minVal) / range) * innerH;

  // Build smooth area path using cubic bezier
  const points = data.map((d, i) => ({ x: toX(i), y: toY(d.revenue) }));

  const linePath = points.reduce((acc, pt, i) => {
    if (i === 0) return `M ${pt.x},${pt.y}`;
    const prev = points[i - 1];
    const cpx = (prev.x + pt.x) / 2;
    return acc + ` C ${cpx},${prev.y} ${cpx},${pt.y} ${pt.x},${pt.y}`;
  }, '');

  const areaPath =
    linePath +
    ` L ${points[points.length - 1].x},${PADDING.top + innerH}` +
    ` L ${points[0].x},${PADDING.top + innerH} Z`;

  // Y axis ticks (5 levels)
  const yTicks = Array.from({ length: 5 }, (_, i) => {
    const val = Math.round((minVal + (range / 4) * i) / 1000) * 1000;
    return { val, y: toY(val) };
  });

  return (
    <div className="chart-container" style={{ width: '100%', height: '100%', minHeight: 220, position: 'relative' }}>
      <svg
        viewBox={`0 0 ${vbW} ${vbH}`}
        preserveAspectRatio="none"
        style={{ width: '100%', height: '100%', display: 'block', overflow: 'visible' }}
        onMouseLeave={() => setTooltip(null)}
      >
        <defs>
          <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={COLOR} stopOpacity={0.25} />
            <stop offset="95%" stopColor={COLOR} stopOpacity={0} />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {yTicks.map((tick) => (
          <g key={tick.val}>
            <line
              x1={PADDING.left}
              y1={tick.y}
              x2={PADDING.left + innerW}
              y2={tick.y}
              stroke="#e5e7eb"
              strokeDasharray="4 4"
              strokeWidth={1}
            />
            <text
              x={PADDING.left - 8}
              y={tick.y + 4}
              textAnchor="end"
              fontSize={11}
              fill="#9ca3af"
            >
              {formatDollar(tick.val)}
            </text>
          </g>
        ))}

        {/* Area fill */}
        <path d={areaPath} fill="url(#revGrad)" />

        {/* Line */}
        <path d={linePath} fill="none" stroke={COLOR} strokeWidth={2.5} strokeLinejoin="round" />

        {/* X axis labels */}
        {data.map((d, i) => (
          <text
            key={d.name}
            x={toX(i)}
            y={PADDING.top + innerH + 20}
            textAnchor="middle"
            fontSize={11}
            fill="#9ca3af"
          >
            {d.name}
          </text>
        ))}

        {/* Invisible hit targets + dots */}
        {data.map((d, i) => {
          const cx = toX(i);
          const cy = toY(d.revenue);
          return (
            <g key={d.name}>
              <rect
                x={cx - xStep / 2}
                y={PADDING.top}
                width={xStep}
                height={innerH}
                fill="transparent"
                onMouseEnter={() => setTooltip({ index: i, x: cx, y: cy, d })}
              />
              {tooltip && tooltip.index === i && (
                <circle cx={cx} cy={cy} r={5} fill={COLOR} stroke="#fff" strokeWidth={2} />
              )}
            </g>
          );
        })}

        {/* Tooltip */}
        {tooltip && (() => {
          const ttW = 100;
          const ttH = 44;
          const ttX = Math.min(tooltip.x - ttW / 2, vbW - ttW - 4);
          const ttY = Math.max(tooltip.y - ttH - 10, PADDING.top);
          return (
            <g>
              <rect x={ttX} y={ttY} width={ttW} height={ttH} rx={6} fill="#1f2937" />
              <text x={ttX + ttW / 2} y={ttY + 16} textAnchor="middle" fontSize={11} fill="#d1d5db">
                {tooltip.d.name}
              </text>
              <text x={ttX + ttW / 2} y={ttY + 33} textAnchor="middle" fontSize={13} fontWeight="600" fill="#fff">
                ${tooltip.d.revenue.toLocaleString()}
              </text>
            </g>
          );
        })()}
      </svg>
    </div>
  );
};

export default RevenueChart;
