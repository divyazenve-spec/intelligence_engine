/**
 * Global Constants for Zenve BI Frontend Application.
 */

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export const METRIC_STATUS = {
  HEALTHY: 'healthy',
  WARNING: 'warning',
  CRITICAL: 'critical',
};

export const REFRESH_INTERVALS = {
  REALTIME: 5000,
  FAST: 15000,
  STANDARD: 30000,
  SLOW: 60000,
};

export const DEFAULT_PAGINATION = {
  PAGE_SIZE: 25,
  MAX_PAGE_SIZE: 100,
};
