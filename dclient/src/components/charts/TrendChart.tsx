import React, { useRef, useEffect } from 'react';
import {
  Chart, LineController, LineElement, PointElement,
  LinearScale, CategoryScale, Filler, Tooltip, Legend,
} from 'chart.js';
import type { MetricSnapshot } from '../../types';

Chart.register(
  LineController, LineElement, PointElement,
  LinearScale, CategoryScale, Filler, Tooltip, Legend,
);

interface Props {
  snapshots: MetricSnapshot[];
  label: string;
  color?: string;
  height?: number;
}

export const TrendChart: React.FC<Props> = ({
  snapshots,
  label,
  color = '#1a2744',
  height = 200,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef  = useRef<Chart | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    chartRef.current?.destroy();

    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const gridColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
    const labelColor = isDark ? '#9c9a92' : '#6b7280';

    chartRef.current = new Chart(canvasRef.current, {
      type: 'line',
      data: {
        labels: snapshots.map((s) => s.period),
        datasets: [
          {
            label,
            data: snapshots.map((s) => s.value),
            borderColor: color,
            backgroundColor: color + '18',
            fill: true,
            tension: 0.35,
            pointRadius: 4,
            pointHoverRadius: 6,
            pointBackgroundColor: color,
          },
          ...(snapshots.some((s) => s.target)
            ? [{
                label: 'Target',
                data: snapshots.map((s) => s.target ?? null),
                borderColor: labelColor,
                borderDash: [5, 4],
                pointRadius: 0,
                fill: false,
                tension: 0,
              }]
            : []),
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            position: 'top',
            labels: { color: labelColor, font: { size: 12 }, boxWidth: 12 },
          },
          tooltip: {
            callbacks: {
              label: (ctx) =>
                ` ${ctx.dataset.label}: ${ctx.parsed.y?.toLocaleString() ?? '—'}`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: labelColor, font: { size: 11 } },
          },
          y: {
            grid: { color: gridColor },
            ticks: {
              color: labelColor,
              font: { size: 11 },
              callback: (v) => Number(v).toLocaleString(),
            },
          },
        },
      },
    });

    return () => chartRef.current?.destroy();
  }, [snapshots, label, color]);

  return (
    <div style={{ height, position: 'relative' }}>
      <canvas ref={canvasRef} aria-label={`${label} trend chart`} role="img" />
    </div>
  );
};
