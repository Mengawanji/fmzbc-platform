import { api } from './api';
import type { DashboardMetric, PillarSummary, MetricSnapshot, MetricCategory } from '../types';

export const metricsService = {
  async getDashboardSummary(): Promise<DashboardMetric[]> {
    const { data } = await api.get('/metrics/dashboard');
    return data.data;
  },

  async getPillarSummary(): Promise<PillarSummary[]> {
    const { data } = await api.get('/metrics/pillars');
    return data.data;
  },

  async getCategories(pillar?: string): Promise<MetricCategory[]> {
    const { data } = await api.get('/metrics/categories', { params: { pillar } });
    return data.data;
  },

  async getTimeSeries(
    categoryId: string,
    params?: { periodType?: string; from?: string; to?: string; limit?: number },
  ): Promise<MetricSnapshot[]> {
    const { data } = await api.get(`/metrics/${categoryId}/series`, { params });
    return data.data;
  },

  async createSnapshot(payload: {
    categoryId: string; value: number; target?: number;
    period: string; periodType: string; notes?: string;
  }): Promise<MetricSnapshot> {
    const { data } = await api.post('/metrics/snapshots', payload);
    return data.data;
  },
};