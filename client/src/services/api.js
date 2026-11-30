import { FINANCIAL_RATES } from '@shared/financialConstants.js';
import { calculateOneYearProjection } from '@shared/financialCalculations.js';

const API_BASE = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  '/api'
).replace(/\/$/, '');
const LOCAL_RUNS_STORAGE_KEY = 'rupeewise_local_runs_v1';

const FALLBACK_STATS_BASELINE = {
  totalRuns: 15,
  demoRuns: 15,
  userRuns: 0,
  scamFallenCount: 9,
  scamFallenPercent: 60,
  minimumDueTrapCount: 7,
  minimumDueTrapPercent: 47,
  averageOneYearNetWorth: 12077,
  averageCreditScore: 697,
  averageSafetyScore: 64,
};

async function fetchWithTimeout(url, options = {}, timeoutMs = FINANCIAL_RATES.API_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new Error('Non-JSON API response');
    }

    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchScenarios(persona = 'hosteller') {
  try {
    const data = await fetchWithTimeout(
      `${API_BASE}/scenarios?persona=${encodeURIComponent(persona)}`
    );
    if (Array.isArray(data?.scenarios) && data.scenarios.length > 0) {
      return {
        persona: data.persona || persona,
        scenarios: data.scenarios,
        source: data.source || 'api',
        usedFallback: false,
      };
    }
  } catch {
    // Fall back to bundled public/scenarios.json if API fails or exceeds 2,000ms
  }

  const fallbackRes = await fetch('/scenarios.json');
  const bundled = await fallbackRes.json();
  const key = String(persona).toLowerCase().includes('intern') ? 'intern' : 'hosteller';

  return {
    persona: key,
    scenarios: bundled[key] || bundled.hosteller,
    source: 'client-fallback',
    usedFallback: true,
  };
}

export async function simulateOneYear(payload) {
  try {
    const data = await fetchWithTimeout(`${API_BASE}/simulate/year`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return { ...data, usedFallback: false };
  } catch {
    const fallbackProjection = calculateOneYearProjection(payload);
    return {
      ...fallbackProjection,
      projectedOneYearNet: fallbackProjection.yourPath.projectedOneYearNet,
      totalInterestPaid: fallbackProjection.yourPath.creditInterestPaid,
      totalInterestEarned: fallbackProjection.yourPath.savingsInterestEarned,
      scamLoss: fallbackProjection.yourPath.scamLoss,
      optimalComparison: fallbackProjection.optimalPath,
      usedFallback: true,
    };
  }
}

function readLocalRuns() {
  try {
    const raw = localStorage.getItem(LOCAL_RUNS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLocalRun(run) {
  try {
    const existing = readLocalRuns();
    existing.push(run);
    localStorage.setItem(LOCAL_RUNS_STORAGE_KEY, JSON.stringify(existing.slice(-50)));
  } catch {
    // Ignore storage quota errors
  }
}

export async function submitResults(payload) {
  try {
    const saved = await fetchWithTimeout(`${API_BASE}/results`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return { ...saved, usedFallback: false };
  } catch {
    const localRecord = {
      runId: `offline-${Date.now()}`,
      ...payload,
      isSeeded: false,
      recordType: 'user_run',
      createdAt: new Date().toISOString(),
      source: 'local-storage',
    };
    writeLocalRun(localRecord);
    return { ...localRecord, usedFallback: true };
  }
}

export async function fetchPeerStats() {
  try {
    const stats = await fetchWithTimeout(`${API_BASE}/stats`);
    return { ...stats, usedFallback: false };
  } catch {
    const localRuns = readLocalRuns();
    const totalRuns = FALLBACK_STATS_BASELINE.totalRuns + localRuns.length;
    const localScams = localRuns.filter((r) => Boolean(r.scamFallen)).length;
    const localMinDue = localRuns.filter((r) => Boolean(r.minimumDueTrap)).length;
    const scamFallenCount = FALLBACK_STATS_BASELINE.scamFallenCount + localScams;
    const minimumDueTrapCount = FALLBACK_STATS_BASELINE.minimumDueTrapCount + localMinDue;

    return {
      ...FALLBACK_STATS_BASELINE,
      userRuns: localRuns.length,
      totalRuns,
      scamFallenCount,
      scamFallenPercent: Math.round((scamFallenCount / totalRuns) * 100),
      minimumDueTrapCount,
      minimumDueTrapPercent: Math.round((minimumDueTrapCount / totalRuns) * 100),
      source: 'client-fallback',
      usedFallback: true,
    };
  }
}
