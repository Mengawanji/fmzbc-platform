import React, { useEffect, useState, useCallback } from 'react';
import { KpiCard } from './KpiCard';
import { PillarProgress } from './PillarProgress';
import { TrendChart } from '../charts/TrendChart';
import { metricsService } from '../../services/metrics.service';
import { useDashboardStore } from '../../store/dashboard.store';
import type { DashboardMetric, MetricSnapshot } from '../../types';

const PILLAR_ORDER = [
  'spiritual_growth',
  'community_engagement',
  'congregational_stabilization',
  'operational_effectiveness',
] as const;

export const Dashboard: React.FC = () => {
  const {
    metrics, pillars, series, isLoading, error, lastFetched,
    setMetrics, setPillars, setSeries, setLoading, setError,
  } = useDashboardStore();

  const [selectedMetric, setSelectedMetric] = useState<DashboardMetric | null>(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [m, p] = await Promise.all([
        metricsService.getDashboardSummary(),
        metricsService.getPillarSummary(),
      ]);
      setMetrics(m);
      setPillars(p);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, [setMetrics, setPillars, setLoading, setError]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleSelectMetric = useCallback(async (metric: DashboardMetric) => {
    setSelectedMetric(metric);
    if (!series[metric.id]) {
      try {
        const data = await metricsService.getTimeSeries(metric.id, {
          periodType: 'quarterly', limit: 8,
        });
        setSeries(metric.id, data);
      } catch { /* non-critical */ }
    }
  }, [series, setSeries]);

  if (isLoading && !metrics.length) {
    return <div className="dashboard-loading" role="status">Loading dashboard…</div>;
  }

  if (error) {
    return (
      <div className="dashboard-error" role="alert">
        <p>{error}</p>
        <button onClick={fetchAll}>Retry</button>
      </div>
    );
  }

  return (
    <main className="dashboard" aria-label="FMZBC Leadership Dashboard">
      {/* Pillar summaries */}
      <section className="dashboard__pillars" aria-label="Strategic pillar overview">
        <h2 className="section-title">Strategic pillars</h2>
        <div className="pillar-grid">
          {PILLAR_ORDER.map((p) => {
            const summary = pillars.find((s) => s.pillar === p);
            if (!summary) return null;
            return <PillarProgress key={p} summary={summary} />;
          })}
        </div>
      </section>

      {/* KPI metric cards */}
      {PILLAR_ORDER.map((pillar) => {
        const group = metrics.filter((m) => m.pillar === pillar);
        if (!group.length) return null;
        return (
          <section key={pillar} className="dashboard__section" aria-label={pillar.replace(/_/g, ' ')}>
            <h3 className="section-subtitle">
              {pillar.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
            </h3>
            <div className="kpi-grid">
              {group.map((metric) => (
                <KpiCard
                  key={metric.id}
                  metric={metric}
                  onClick={() => handleSelectMetric(metric)}
                />
              ))}
            </div>
          </section>
        );
      })}

      {/* Trend chart panel */}
      {selectedMetric && (
        <section className="dashboard__trend" aria-label="Trend detail">
          <div className="trend-panel">
            <div className="trend-panel__header">
              <h3>{selectedMetric.name} — quarterly trend</h3>
              <button
                className="btn-icon"
                onClick={() => setSelectedMetric(null)}
                aria-label="Close trend panel"
              >
                ✕
              </button>
            </div>
            {series[selectedMetric.id]?.length ? (
              <TrendChart
                snapshots={series[selectedMetric.id]}
                label={selectedMetric.name}
                height={240}
              />
            ) : (
              <p className="trend-panel__empty">No trend data available</p>
            )}
          </div>
        </section>
      )}

      {lastFetched && (
        <p className="dashboard__timestamp">
          Last updated: {lastFetched.toLocaleTimeString()}
          <button className="btn-link" onClick={fetchAll} aria-label="Refresh dashboard">
            Refresh
          </button>
        </p>
      )}
    </main>
  );
};
