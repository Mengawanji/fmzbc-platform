// ─────────────────────────────────────────────────────────────
// src/types/index.ts
// ─────────────────────────────────────────────────────────────
export type Pillar =
  | 'spiritual_growth'
  | 'community_engagement'
  | 'congregational_stabilization'
  | 'operational_effectiveness';

export type PeriodType = 'daily' | 'weekly' | 'monthly' | 'quarterly';

export type UserRole = 'super_admin' | 'admin' | 'editor' | 'viewer';

export interface Role {
  id: string;
  name: UserRole;
  permissions: Record<string, boolean>;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface MetricCategory {
  id: string;
  name: string;
  pillar: Pillar;
  description: string | null;
  sortOrder: number;
}

export interface MetricSnapshot {
  id: string;
  categoryId: string;
  value: number;
  target: number | null;
  period: string;
  periodType: PeriodType;
  recordedAt: string;
  changePct?: number | null;
}

export interface DashboardMetric extends MetricCategory {
  latestSnapshot: MetricSnapshot | null;
  changePct: number | null;
}

export interface PillarSummary {
  pillar: Pillar;
  snapshotCount: number;
  avgTargetPct: number | null;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user: User;
}