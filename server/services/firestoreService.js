import fs from 'node:fs';
import { getDb } from '../config/firebase.js';
import { FINANCIAL_RATES, PERSONAS } from '../../shared/financialConstants.js';
import { clamp } from '../../shared/financialCalculations.js';

const SCENARIO_SCHEMA_VERSION = 2;
const FIRESTORE_OP_TIMEOUT_MS = 3500;
const scenariosPath = new URL('../data/scenarios.json', import.meta.url);
const bundledScenarios = JSON.parse(fs.readFileSync(scenariosPath, 'utf-8'));

function withFirestoreTimeout(promise, ms = FIRESTORE_OP_TIMEOUT_MS) {
  let timer;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`Firestore request timed out after ${ms}ms`)), ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timer));
}

// 15 realistic baseline demonstration runs clearly tagged (`isSeeded: true`)
const SEED_SIMULATION_RUNS = [
  {
    runId: 'seed-01',
    persona: 'College Hosteller',
    startingWallet: 10000,
    finalWallet: 6200,
    projectedOneYearNet: -4850,
    finalCreditScore: 655,
    safetyScore: 40,
    scamFallen: true,
    minimumDueTrap: true,
    isSeeded: true,
    recordType: 'demo_seed',
    createdAt: '2026-11-30T08:15:00.000Z',
  },
  {
    runId: 'seed-02',
    persona: 'College Hosteller',
    startingWallet: 10000,
    finalWallet: 250,
    projectedOneYearNet: 31851,
    finalCreditScore: 775,
    safetyScore: 100,
    scamFallen: false,
    minimumDueTrap: false,
    isSeeded: true,
    recordType: 'demo_seed',
    createdAt: '2026-11-30T08:25:00.000Z',
  },
  {
    runId: 'seed-03',
    persona: 'First-Job Intern',
    startingWallet: 20000,
    finalWallet: 11200,
    projectedOneYearNet: 5400,
    finalCreditScore: 675,
    safetyScore: 40,
    scamFallen: true,
    minimumDueTrap: true,
    isSeeded: true,
    recordType: 'demo_seed',
    createdAt: '2026-11-30T08:40:00.000Z',
  },
  {
    runId: 'seed-04',
    persona: 'College Hosteller',
    startingWallet: 10000,
    finalWallet: 1950,
    projectedOneYearNet: -3800,
    finalCreditScore: 665,
    safetyScore: 40,
    scamFallen: true,
    minimumDueTrap: true,
    isSeeded: true,
    recordType: 'demo_seed',
    createdAt: '2026-11-30T09:00:00.000Z',
  },
  {
    runId: 'seed-05',
    persona: 'First-Job Intern',
    startingWallet: 20000,
    finalWallet: 10250,
    projectedOneYearNet: 41851,
    finalCreditScore: 775,
    safetyScore: 100,
    scamFallen: false,
    minimumDueTrap: false,
    isSeeded: true,
    recordType: 'demo_seed',
    createdAt: '2026-11-30T09:10:00.000Z',
  },
  {
    runId: 'seed-06',
    persona: 'College Hosteller',
    startingWallet: 10000,
    finalWallet: 1700,
    projectedOneYearNet: 14403,
    finalCreditScore: 720,
    safetyScore: 50,
    scamFallen: true,
    minimumDueTrap: false,
    isSeeded: true,
    recordType: 'demo_seed',
    createdAt: '2026-11-30T09:22:00.000Z',
  },
  {
    runId: 'seed-07',
    persona: 'First-Job Intern',
    startingWallet: 20000,
    finalWallet: 9800,
    projectedOneYearNet: 22503,
    finalCreditScore: 690,
    safetyScore: 40,
    scamFallen: true,
    minimumDueTrap: false,
    isSeeded: true,
    recordType: 'demo_seed',
    createdAt: '2026-11-30T09:35:00.000Z',
  },
  {
    runId: 'seed-08',
    persona: 'College Hosteller',
    startingWallet: 10000,
    finalWallet: 3200,
    projectedOneYearNet: -2450,
    finalCreditScore: 645,
    safetyScore: 40,
    scamFallen: true,
    minimumDueTrap: true,
    isSeeded: true,
    recordType: 'demo_seed',
    createdAt: '2026-11-30T09:50:00.000Z',
  },
  {
    runId: 'seed-09',
    persona: 'First-Job Intern',
    startingWallet: 20000,
    finalWallet: 12450,
    projectedOneYearNet: 29800,
    finalCreditScore: 740,
    safetyScore: 100,
    scamFallen: false,
    minimumDueTrap: false,
    isSeeded: true,
    recordType: 'demo_seed',
    createdAt: '2026-11-30T10:05:00.000Z',
  },
  {
    runId: 'seed-10',
    persona: 'College Hosteller',
    startingWallet: 10000,
    finalWallet: 950,
    projectedOneYearNet: 13653,
    finalCreditScore: 700,
    safetyScore: 40,
    scamFallen: true,
    minimumDueTrap: false,
    isSeeded: true,
    recordType: 'demo_seed',
    createdAt: '2026-11-30T10:20:00.000Z',
  },
  {
    runId: 'seed-11',
    persona: 'College Hosteller',
    startingWallet: 10000,
    finalWallet: 2950,
    projectedOneYearNet: -2150,
    finalCreditScore: 660,
    safetyScore: 90,
    scamFallen: false,
    minimumDueTrap: true,
    isSeeded: true,
    recordType: 'demo_seed',
    createdAt: '2026-11-30T10:32:00.000Z',
  },
  {
    runId: 'seed-12',
    persona: 'First-Job Intern',
    startingWallet: 20000,
    finalWallet: 11700,
    projectedOneYearNet: 6580,
    finalCreditScore: 670,
    safetyScore: 40,
    scamFallen: true,
    minimumDueTrap: true,
    isSeeded: true,
    recordType: 'demo_seed',
    createdAt: '2026-11-30T10:45:00.000Z',
  },
  {
    runId: 'seed-13',
    persona: 'College Hosteller',
    startingWallet: 10000,
    finalWallet: 2200,
    projectedOneYearNet: 28100,
    finalCreditScore: 760,
    safetyScore: 100,
    scamFallen: false,
    minimumDueTrap: false,
    isSeeded: true,
    recordType: 'demo_seed',
    createdAt: '2026-11-30T11:00:00.000Z',
  },
  {
    runId: 'seed-14',
    persona: 'First-Job Intern',
    startingWallet: 20000,
    finalWallet: 13200,
    projectedOneYearNet: 7900,
    finalCreditScore: 680,
    safetyScore: 50,
    scamFallen: true,
    minimumDueTrap: false,
    isSeeded: true,
    recordType: 'demo_seed',
    createdAt: '2026-11-30T11:15:00.000Z',
  },
  {
    runId: 'seed-15',
    persona: 'College Hosteller',
    startingWallet: 10000,
    finalWallet: 1450,
    projectedOneYearNet: -3650,
    finalCreditScore: 650,
    safetyScore: 40,
    scamFallen: true,
    minimumDueTrap: true,
    isSeeded: true,
    recordType: 'demo_seed',
    createdAt: '2026-11-30T11:30:00.000Z',
  },
];

const memorySimulationRuns = [...SEED_SIMULATION_RUNS];

function normalizePersonaKey(personaInput = 'hosteller') {
  const lowered = String(personaInput).toLowerCase();
  if (lowered.includes('intern')) return 'intern';
  return 'hosteller';
}

export async function getScenariosByPersona(personaInput = 'hosteller') {
  const personaKey = normalizePersonaKey(personaInput);
  const { db, isFirebaseConnected } = getDb();

  if (db && isFirebaseConnected) {
    try {
      const docRef = db.collection('scenarios').doc(personaKey);
      const snapshot = await withFirestoreTimeout(docRef.get());
      const data = snapshot.exists ? snapshot.data() : null;

      if (
        data &&
        data.schemaVersion === SCENARIO_SCHEMA_VERSION &&
        Array.isArray(data.cards) &&
        data.cards.length > 0
      ) {
        return {
          persona: personaKey,
          scenarios: data.cards,
          source: 'firestore',
        };
      }

      // Auto-seed or refresh scenarios collection to aligned schemaVersion
      const cards = bundledScenarios[personaKey] || bundledScenarios.hosteller;
      await withFirestoreTimeout(
        docRef.set({
          persona: personaKey,
          schemaVersion: SCENARIO_SCHEMA_VERSION,
          cards,
          updatedAt: new Date().toISOString(),
        })
      );

      return {
        persona: personaKey,
        scenarios: cards,
        source: snapshot.exists ? 'firestore-updated' : 'firestore-seeded',
      };
    } catch (error) {
      console.warn('[FirestoreService] Failed reading scenarios from Firestore:', error.message);
    }
  }

  return {
    persona: personaKey,
    scenarios: bundledScenarios[personaKey] || bundledScenarios.hosteller,
    source: 'local-fallback',
  };
}

export async function saveSimulationRun(payload) {
  const personaKey = normalizePersonaKey(payload.persona);
  const personaConfig = PERSONAS[personaKey];
  const choices = Array.isArray(payload.choices) ? payload.choices : [];

  const scamFallen =
    typeof payload.scamFallen === 'boolean'
      ? payload.scamFallen
      : choices.some((c) => Boolean(c.scamFallen));

  const minimumDueTrap =
    typeof payload.minimumDueTrap === 'boolean'
      ? payload.minimumDueTrap
      : choices.some((c) => Boolean(c.minimumDueTrap));

  const record = {
    persona: personaConfig.name,
    startingWallet: personaConfig.startingWallet,
    finalWallet: Math.round(Number(payload.finalWallet) || 0),
    projectedOneYearNet: Math.round(Number(payload.projectedOneYearNet) || 0),
    finalCreditScore: clamp(
      Math.round(Number(payload.creditScore ?? payload.finalCreditScore) || 720),
      FINANCIAL_RATES.CREDIT_SCORE_MIN,
      FINANCIAL_RATES.CREDIT_SCORE_MAX
    ),
    safetyScore: clamp(
      Math.round(Number(payload.safetyScore) || 100),
      FINANCIAL_RATES.SAFETY_SCORE_MIN,
      FINANCIAL_RATES.SAFETY_SCORE_MAX
    ),
    scamFallen,
    minimumDueTrap,
    isSeeded: false,
    recordType: 'user_run',
    createdAt: new Date().toISOString(),
  };

  const { db, isFirebaseConnected } = getDb();
  if (db && isFirebaseConnected) {
    try {
      const colRef = db.collection('simulation_runs');
      const docRef = colRef.doc();
      const fullDoc = { runId: docRef.id, ...record };
      await withFirestoreTimeout(docRef.set(fullDoc));
      return { ...fullDoc, source: 'firestore' };
    } catch (error) {
      console.warn('[FirestoreService] Failed saving simulation run to Firestore:', error.message);
    }
  }

  const memoryDoc = {
    runId: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    ...record,
  };
  memorySimulationRuns.push(memoryDoc);
  return { ...memoryDoc, source: 'memory' };
}

export function computeStatsFromRuns(runs = []) {
  const totalRuns = runs.length;
  if (totalRuns === 0) {
    return {
      totalRuns: 0,
      demoRuns: 0,
      userRuns: 0,
      scamFallenCount: 0,
      scamFallenPercent: 0,
      minimumDueTrapCount: 0,
      minimumDueTrapPercent: 0,
      averageOneYearNetWorth: 0,
      averageCreditScore: 720,
      averageSafetyScore: 100,
    };
  }

  const demoRuns = runs.filter(
    (r) => Boolean(r.isSeeded) || String(r.runId || '').startsWith('seed-')
  ).length;
  const userRuns = totalRuns - demoRuns;
  const scamFallenCount = runs.filter((r) => Boolean(r.scamFallen)).length;
  const minimumDueCount = runs.filter((r) => Boolean(r.minimumDueTrap)).length;
  const totalNet = runs.reduce((sum, r) => sum + (Number(r.projectedOneYearNet) || 0), 0);
  const totalCredit = runs.reduce((sum, r) => sum + (Number(r.finalCreditScore) || 720), 0);
  const totalSafety = runs.reduce((sum, r) => sum + (Number(r.safetyScore) || 100), 0);

  return {
    totalRuns,
    demoRuns,
    userRuns,
    scamFallenCount,
    scamFallenPercent: Math.round((scamFallenCount / totalRuns) * 100),
    minimumDueTrapCount: minimumDueCount,
    minimumDueTrapPercent: Math.round((minimumDueCount / totalRuns) * 100),
    averageOneYearNetWorth: Math.round(totalNet / totalRuns),
    averageCreditScore: Math.round(totalCredit / totalRuns),
    averageSafetyScore: Math.round(totalSafety / totalRuns),
  };
}

export async function getAggregatedStats() {
  const { db, isFirebaseConnected } = getDb();

  if (db && isFirebaseConnected) {
    try {
      const colRef = db.collection('simulation_runs');
      let snapshot = await withFirestoreTimeout(colRef.get());

      if (snapshot.empty) {
        const batch = db.batch();
        SEED_SIMULATION_RUNS.forEach((seedRun) => {
          const ref = colRef.doc(seedRun.runId);
          batch.set(ref, seedRun);
        });
        await withFirestoreTimeout(batch.commit());
        snapshot = await withFirestoreTimeout(colRef.get());
      }

      const runs = snapshot.docs.map((doc) => doc.data());
      return {
        ...computeStatsFromRuns(runs),
        source: 'firestore',
      };
    } catch (error) {
      console.warn('[FirestoreService] Failed querying stats from Firestore:', error.message);
    }
  }

  return {
    ...computeStatsFromRuns(memorySimulationRuns),
    source: 'memory-seed',
  };
}
