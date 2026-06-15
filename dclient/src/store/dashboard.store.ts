import { create } from 'zustand';
import type { DashboardMetric, PillarSummary, MetricSnapshot } from '../types';

interface DashboardState {
  metrics: DashboardMetric[];
  pillars: PillarSummary[];
  series: Record<string, MetricSnapshot[]>;
  isLoading: boolean;
  error: string | null;
  lastFetched: Date | null;
  setMetrics: (m: DashboardMetric[]) => void;
  setPillars: (p: PillarSummary[]) => void;
  setSeries: (categoryId: string, data: MetricSnapshot[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  metrics: [],
  pillars: [],
  series: {},
  isLoading: false,
  error: null,
  lastFetched: null,
  setMetrics: (metrics) => set({ metrics, lastFetched: new Date() }),
  setPillars: (pillars) => set({ pillars }),
  setSeries: (categoryId, data) =>
    set((s) => ({ series: { ...s.series, [categoryId]: data } })),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
}));
