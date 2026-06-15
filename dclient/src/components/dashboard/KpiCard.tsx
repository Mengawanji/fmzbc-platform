import React from 'react';
import type { DashboardMetric } from '../../types';

interface Props {
  metric: DashboardMetric;
  onClick?: () => void;
}

const PILLAR_COLORS: Record<string, string> = {
  spiritual_growth:               'var(--color-success-600)',
  community_engagement:           'var(--color-warning-600)',
  congregational_stabilization:   'var(--color-danger-600)',
  operational_effectiveness:      'var(--color-primary-600)',
};

export const KpiCard: React.FC<Props> = ({ metric, onClick }) => {
  const snap = metric.latestSnapshot;
  const pct  = metric.changePct;
  const trendUp = pct !== null && pct !== undefined && pct >= 0;

  return (
    <article
      className="kpi-card"
      onClick={onClick}
      role="button"
      tabIndex={0}
      aria-label={`${metric.name}: ${snap?.value ?? 'no data'}`}
      onKeyDown={(e) => e.key === 'Enter' && onClick?.()}
      style={{
        '--pillar-color': PILLAR_COLORS[metric.pillar],
      } as React.CSSProperties}
    >
      <div className="kpi-card__label">{metric.name}</div>
      <div className="kpi-card__value">
        {snap ? snap.value.toLocaleString() : '—'}
      </div>
      {pct !== null && pct !== undefined && (
        <div className={`kpi-card__delta ${trendUp ? 'up' : 'down'}`}>
          <span aria-hidden>{trendUp ? '↑' : '↓'}</span>
          <span>{Math.abs(pct).toFixed(1)}% vs last period</span>
        </div>
      )}
      {snap?.target && (
        <div className="kpi-card__progress">
          <div
            className="kpi-card__progress-fill"
            style={{ width: `${Math.min((snap.value / snap.target) * 100, 100)}%` }}
            role="progressbar"
            aria-valuenow={snap.value}
            aria-valuemax={snap.target}
            aria-label={`${Math.round((snap.value / snap.target) * 100)}% of target`}
          />
        </div>
      )}
    </article>
  );
};
