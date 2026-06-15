import React from 'react';
import type { PillarSummary } from '../../types';

const PILLAR_LABELS: Record<string, string> = {
  spiritual_growth:             'Spiritual growth',
  community_engagement:         'Community engagement',
  congregational_stabilization: 'Congregational stabilization',
  operational_effectiveness:    'Operational effectiveness',
};

const getStatusLabel = (pct: number | null) => {
  if (pct === null) return { label: 'No data', cls: 'neutral' };
  if (pct >= 80)    return { label: 'On track', cls: 'success' };
  if (pct >= 60)    return { label: 'Improving', cls: 'warning' };
  return              { label: 'Needs focus', cls: 'danger' };
};

interface Props { summary: PillarSummary }

export const PillarProgress: React.FC<Props> = ({ summary }) => {
  const pct    = summary.avgTargetPct !== null ? Math.round(summary.avgTargetPct) : null;
  const status = getStatusLabel(pct);

  return (
    <div className="pillar-progress">
      <div className="pillar-progress__header">
        <span className="pillar-progress__name">
          {PILLAR_LABELS[summary.pillar] ?? summary.pillar}
        </span>
        <span className={`badge badge--${status.cls}`}>{status.label}</span>
      </div>
      <div
        className="pillar-progress__bar"
        role="progressbar"
        aria-valuenow={pct ?? 0}
        aria-valuemax={100}
        aria-label={`${PILLAR_LABELS[summary.pillar]}: ${pct ?? 0}% of target`}
      >
        <div
          className={`pillar-progress__fill pillar-progress__fill--${status.cls}`}
          style={{ width: `${pct ?? 0}%` }}
        />
      </div>
      {pct !== null && (
        <span className="pillar-progress__pct">{pct}% of target</span>
      )}
    </div>
  );
};
