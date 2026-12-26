export type RangeKey = '24h' | '7d' | '30d';

export const METRICS_BY_RANGE: Record<RangeKey, { requests: string; delta: string; p95: string; uptime: string; errors: string; points: number[] }> = {
  '24h': { requests: '1.42M', delta: '+12.4%', p95: '38 ms', uptime: '99.98%', errors: '0.02%', points: [28, 34, 31, 46, 52, 48, 61, 58, 72, 68, 79, 84] },
  '7d': { requests: '9.84M', delta: '+18.2%', p95: '42 ms', uptime: '99.96%', errors: '0.04%', points: [42, 45, 51, 49, 57, 63, 60, 68, 74, 71, 82, 88] },
  '30d': { requests: '41.6M', delta: '+27.9%', p95: '44 ms', uptime: '99.97%', errors: '0.03%', points: [22, 31, 38, 44, 41, 54, 62, 59, 69, 77, 81, 91] },
};

export const EVENTS = [
  { id: 'ev-1', time: '14:22:08', route: 'POST /v1/ingest', region: 'fra1', latency: '29ms', level: 'ok' as const, code: 200 },
  { id: 'ev-2', time: '14:22:05', route: 'GET /v1/streams/edge', region: 'iad1', latency: '34ms', level: 'ok' as const, code: 200 },
  { id: 'ev-3', time: '14:21:59', route: 'POST /v1/alerts/eval', region: 'sin1', latency: '112ms', level: 'warn' as const, code: 202 },
  { id: 'ev-4', time: '14:21:54', route: 'GET /v1/metrics/rollup', region: 'sfo1', latency: '41ms', level: 'ok' as const, code: 200 },
  { id: 'ev-5', time: '14:21:48', route: 'POST /v1/tokens/verify', region: 'lhr1', latency: '96ms', level: 'warn' as const, code: 429 },
  { id: 'ev-6', time: '14:21:42', route: 'GET /v1/health/nodes', region: 'fra1', latency: '19ms', level: 'ok' as const, code: 200 },
];
