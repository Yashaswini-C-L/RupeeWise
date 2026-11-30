import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { FINANCIAL_RATES, PERSONAS } from '@shared/financialConstants.js';
import { clamp } from '@shared/financialCalculations.js';
import {
  fetchPeerStats,
  fetchScenarios,
  simulateOneYear,
  submitResults,
} from '../services/api.js';
import { findJargonEntry } from '../utils/jargonParser.js';

/**
 * Shared RupeeWise GameContext Contract (Module 1 -> Members 2 & 4)
 *
 * Agreed Shared State Fields:
 * - persona: null | 'hosteller' | 'intern'
 * - currentDay: number (initialized to 3)
 * - currentScenarioIndex: number (initialized to 0)
 * - wallet: number (10000 for hosteller, 20000 for intern)
 * - creditLimit: number (15000 for hosteller, 30000 for intern)
 * - creditScore: number (initialized to 720, clamped 300-900)
 * - safetyScore: number (initialized to 100, clamped 0-100)
 * - monthlySip: number (initialized to 0)
 * - creditDebt: number (initialized to 0)
 * - scamFallen: boolean (initialized to false)
 * - minimumDueTrap: boolean (initialized to false)
 * - choices: Array<Object> (initialized to [])
 * - completed: boolean (initialized to false)
 *
 * State Update Functions for Members 2 & 4:
 * - selectPersona(personaKey: 'hosteller' | 'intern' | null): Promise<string | null>
 *     Sets active persona, starting wallet, creditLimit, resets metrics, and loads scenarios.
 * - applyChoiceOutcome(outcome: {
 *     scenarioId?: string,
 *     day?: number,
 *     pillar?: string,
 *     title?: string,
 *     choiceId?: string,
 *     label?: string,
 *     outcomeType?: string,
 *     walletDelta?: number,
 *     creditDelta?: number,
 *     safetyDelta?: number,
 *     sipDelta?: number,
 *     debtDelta?: number,
 *     scamFallen?: boolean,
 *     minimumDueTrap?: boolean,
 *     explanation?: string,
 *     nextDay?: number,
 *     nextIndex?: number,
 *     isCompleted?: boolean
 *   }): void
 *     Safely clamps numeric bounds, records choice in `choices`, and advances day/index or completion.
 * - resetSimulation(): Promise<void>
 *     Resets all simulation metrics back to initial defaults for the active persona.
 * - openJargon(termOrEntry: string | Object): void
 * - closeJargon(): void
 * - fastForwardOneYear(): Promise<Object>
 * - refreshPeerStats(): Promise<Object>
 */

const GameContext = createContext(null);

const DEFAULT_PERSONA_KEY = 'hosteller';

function resolvePersonaMeta(personaKey) {
  if (!personaKey) return null;
  return PERSONAS[personaKey] || PERSONAS[DEFAULT_PERSONA_KEY];
}

function createInitialStats(personaKey) {
  if (!personaKey) {
    return {
      persona: null,
      wallet: 0,
      creditLimit: 0,
      creditDebt: 0,
      creditScore: FINANCIAL_RATES.INITIAL_CREDIT_SCORE,
      safetyScore: FINANCIAL_RATES.INITIAL_SAFETY_SCORE,
      monthlySip: 0,
      scamFallen: false,
      minimumDueTrap: false,
    };
  }

  const meta = resolvePersonaMeta(personaKey);
  return {
    persona: meta.id,
    wallet: meta.startingWallet,
    creditLimit: meta.creditLimit,
    creditDebt: 0,
    creditScore: meta.initialCreditScore,
    safetyScore: meta.initialSafetyScore,
    monthlySip: 0,
    scamFallen: false,
    minimumDueTrap: false,
  };
}

export function GameProvider({ children }) {
  const initialStats = createInitialStats(DEFAULT_PERSONA_KEY);

  const [persona, setPersona] = useState(initialStats.persona);
  const [scenarios, setScenarios] = useState([]);
  const [scenariosLoading, setScenariosLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);

  const [currentDay, setCurrentDay] = useState(3);
  const [currentScenarioIndex, setCurrentScenarioIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [choices, setChoices] = useState([]);
  const [completed, setCompleted] = useState(false);

  const [wallet, setWallet] = useState(initialStats.wallet);
  const [creditLimit, setCreditLimit] = useState(initialStats.creditLimit);
  const [creditDebt, setCreditDebt] = useState(initialStats.creditDebt);
  const [creditScore, setCreditScore] = useState(initialStats.creditScore);
  const [safetyScore, setSafetyScore] = useState(initialStats.safetyScore);
  const [monthlySip, setMonthlySip] = useState(initialStats.monthlySip);
  const [scamFallen, setScamFallen] = useState(initialStats.scamFallen);
  const [minimumDueTrap, setMinimumDueTrap] = useState(initialStats.minimumDueTrap);
  const [lastDeltas, setLastDeltas] = useState(null);

  const [yearProjection, setYearProjection] = useState(null);
  const [peerStats, setPeerStats] = useState(null);
  const [isProjecting, setIsProjecting] = useState(false);

  const [activeJargon, setActiveJargon] = useState(null);

  const loadDeck = useCallback(async (targetPersona) => {
    setScenariosLoading(true);
    try {
      const response = await fetchScenarios(targetPersona || DEFAULT_PERSONA_KEY);
      const loaded = response.scenarios || [];
      setScenarios(loaded);
      setUsingFallback((prev) => prev || Boolean(response.usedFallback));
      if (loaded[0]?.day) {
        setCurrentDay(loaded[0].day);
      }
    } finally {
      setScenariosLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDeck(DEFAULT_PERSONA_KEY);
  }, [loadDeck]);

  const applyInitialState = useCallback((personaKey) => {
    const init = createInitialStats(personaKey);
    setPersona(init.persona);
    setWallet(init.wallet);
    setCreditLimit(init.creditLimit);
    setCreditDebt(init.creditDebt);
    setCreditScore(init.creditScore);
    setSafetyScore(init.safetyScore);
    setMonthlySip(init.monthlySip);
    setScamFallen(init.scamFallen);
    setMinimumDueTrap(init.minimumDueTrap);

    setCurrentDay(3);
    setCurrentScenarioIndex(0);
    setSelectedOption(null);
    setChoices([]);
    setCompleted(false);
    setLastDeltas(null);
    setYearProjection(null);

    return init.persona;
  }, []);

  /**
   * Sets the active persona ('hosteller' | 'intern' | null), resets metrics, and loads scenarios.
   */
  const selectPersona = useCallback(
    async (personaKey) => {
      const normalized =
        personaKey === null ? null : personaKey === 'intern' ? 'intern' : DEFAULT_PERSONA_KEY;
      const nextPersona = applyInitialState(normalized);
      if (nextPersona) {
        await loadDeck(nextPersona);
      } else {
        setScenarios([]);
      }
      return nextPersona;
    },
    [applyInitialState, loadDeck]
  );

  /**
   * Resets simulation metrics back to initial defaults for the active persona.
   */
  const resetSimulation = useCallback(async () => {
    const targetPersona = persona || DEFAULT_PERSONA_KEY;
    applyInitialState(targetPersona);
    await loadDeck(targetPersona);
  }, [persona, applyInitialState, loadDeck]);

  /**
   * Applies a scenario decision outcome from Member 2, updates bounded HUD metrics,
   * appends the choice record, and updates day/index/completion state.
   */
  const applyChoiceOutcome = useCallback(
    (outcome = {}) => {
      const scenario = scenarios[currentScenarioIndex] || null;
      const resolvedScenarioId = outcome.scenarioId || scenario?.id || `day-${currentDay}`;
      const resolvedDay = outcome.day ?? scenario?.day ?? currentDay;
      const resolvedChoiceId = outcome.choiceId || outcome.id || 'choice';
      const resolvedLabel = outcome.label || '';

      const walletDelta = Number(outcome.walletDelta) || 0;
      const rawCreditDelta =
        outcome.creditDelta !== undefined
          ? Number(outcome.creditDelta) || 0
          : Number(outcome.creditScoreDelta) || 0;
      const safetyDelta = Number(outcome.safetyDelta) || 0;
      const sipDelta =
        outcome.sipDelta !== undefined
          ? Number(outcome.sipDelta) || 0
          : Number(outcome.monthlySipDelta) || 0;
      const debtDelta =
        outcome.debtDelta !== undefined
          ? Number(outcome.debtDelta) || 0
          : Number(outcome.creditDebtDelta) || 0;

      const nextWallet = wallet + walletDelta;
      const nextDebt = Math.max(0, creditDebt + debtDelta);
      const nextCreditScore = clamp(
        creditScore + rawCreditDelta,
        FINANCIAL_RATES.CREDIT_SCORE_MIN,
        FINANCIAL_RATES.CREDIT_SCORE_MAX
      );
      const nextSafetyScore = clamp(
        safetyScore + safetyDelta,
        FINANCIAL_RATES.SAFETY_SCORE_MIN,
        FINANCIAL_RATES.SAFETY_SCORE_MAX
      );
      const nextSip = Math.max(0, monthlySip + sipDelta);
      const nextScam = scamFallen || Boolean(outcome.scamFallen);
      const nextMinDue = minimumDueTrap || Boolean(outcome.minimumDueTrap);

      setWallet(nextWallet);
      setCreditDebt(nextDebt);
      setCreditScore(nextCreditScore);
      setSafetyScore(nextSafetyScore);
      setMonthlySip(nextSip);
      setScamFallen(nextScam);
      setMinimumDueTrap(nextMinDue);

      setLastDeltas({
        walletDelta,
        creditDebtDelta: debtDelta,
        creditScoreDelta: nextCreditScore - creditScore,
        safetyDelta: nextSafetyScore - safetyScore,
        monthlySipDelta: sipDelta,
      });

      const entry = {
        scenarioId: resolvedScenarioId,
        day: resolvedDay,
        pillar: outcome.pillar || scenario?.pillar || '',
        title: outcome.title || scenario?.title || '',
        choiceId: resolvedChoiceId,
        optionId: resolvedChoiceId,
        label: resolvedLabel,
        optionLabel: resolvedLabel,
        outcomeType: outcome.outcomeType || 'caution',
        walletDelta,
        creditDebtDelta: debtDelta,
        creditDelta: nextCreditScore - creditScore,
        creditScoreDelta: nextCreditScore - creditScore,
        safetyDelta: nextSafetyScore - safetyScore,
        sipDelta,
        scamFallen: Boolean(outcome.scamFallen),
        minimumDueTrap: Boolean(outcome.minimumDueTrap),
        explanation: outcome.explanation || outcome.takeaway || '',
        takeaway: outcome.takeaway || outcome.explanation || '',
        walletAfter: nextWallet,
      };

      setChoices([...choices, entry]);
      if (typeof outcome.isCompleted === 'boolean') {
        setCompleted(outcome.isCompleted);
      } else if (scenarios.length > 0 && choices.length + 1 >= scenarios.length) {
        setCompleted(true);
      }

      if (typeof outcome.nextIndex === 'number') {
        setCurrentScenarioIndex(outcome.nextIndex);
      }
      if (typeof outcome.nextDay === 'number') {
        setCurrentDay(outcome.nextDay);
      }
    },
    [
      scenarios,
      currentScenarioIndex,
      currentDay,
      choices,
      wallet,
      creditDebt,
      creditScore,
      safetyScore,
      monthlySip,
      scamFallen,
      minimumDueTrap,
    ]
  );

  // Backward-compatible wrapper used by existing Simulation.js flow
  const startNewSimulation = useCallback(
    async (nextPersonaId = persona || DEFAULT_PERSONA_KEY) => {
      return selectPersona(nextPersonaId);
    },
    [persona, selectPersona]
  );

  // Backward-compatible wrapper used by existing Simulation.js option selection
  const selectOption = useCallback(
    (option) => {
      if (selectedOption || !scenarios[currentScenarioIndex] || !option) return;
      const scenario = scenarios[currentScenarioIndex];
      setSelectedOption(option);

      applyChoiceOutcome({
        scenarioId: scenario.id,
        day: scenario.day,
        pillar: scenario.pillar,
        title: scenario.title,
        choiceId: option.id,
        label: option.label,
        outcomeType: option.outcomeType,
        walletDelta: option.walletDelta || 0,
        creditDelta: option.creditDelta ?? option.creditScoreDelta ?? 0,
        safetyDelta: option.safetyDelta || 0,
        sipDelta: option.sipDelta ?? option.monthlySipDelta ?? 0,
        debtDelta: option.debtDelta ?? option.creditDebtDelta ?? 0,
        scamFallen: Boolean(option.scamFallen),
        minimumDueTrap: Boolean(option.minimumDueTrap),
        explanation: option.explanation || option.takeaway || '',
      });
    },
    [selectedOption, scenarios, currentScenarioIndex, applyChoiceOutcome]
  );

  // Backward-compatible wrapper used by existing Simulation.js next-card button
  const advanceScenario = useCallback(() => {
    setSelectedOption(null);
    setLastDeltas(null);
    setCurrentScenarioIndex((prev) => {
      const nextIdx = Math.min(prev + 1, Math.max(0, scenarios.length - 1));
      if (scenarios[nextIdx]?.day) {
        setCurrentDay(scenarios[nextIdx].day);
      }
      return nextIdx;
    });
  }, [scenarios]);

  const fastForwardOneYear = useCallback(async () => {
    setIsProjecting(true);
    try {
      const activePersonaKey = persona || DEFAULT_PERSONA_KEY;
      const projection = await simulateOneYear({
        persona: activePersonaKey,
        wallet,
        creditDebt,
        monthlySip,
        scamFallen,
      });

      if (projection.usedFallback) {
        setUsingFallback(true);
      }
      setYearProjection(projection);

      const personaMeta = resolvePersonaMeta(activePersonaKey);
      await submitResults({
        persona: personaMeta.name,
        finalWallet: wallet,
        projectedOneYearNet: projection.yourPath.projectedOneYearNet,
        creditScore,
        safetyScore,
        scamFallen,
        minimumDueTrap,
        choices,
      });

      const stats = await fetchPeerStats();
      if (stats.usedFallback) {
        setUsingFallback(true);
      }
      setPeerStats(stats);

      return projection;
    } finally {
      setIsProjecting(false);
    }
  }, [
    persona,
    wallet,
    creditDebt,
    monthlySip,
    scamFallen,
    creditScore,
    safetyScore,
    minimumDueTrap,
    choices,
  ]);

  const refreshPeerStats = useCallback(async () => {
    const stats = await fetchPeerStats();
    if (stats.usedFallback) {
      setUsingFallback(true);
    }
    setPeerStats(stats);
    return stats;
  }, []);

  const openJargon = useCallback((termOrEntry) => {
    if (!termOrEntry) return;
    if (typeof termOrEntry === 'string') {
      const found = findJargonEntry(termOrEntry);
      if (found) setActiveJargon(found);
    } else {
      setActiveJargon(termOrEntry);
    }
  }, []);

  const closeJargon = useCallback(() => {
    setActiveJargon(null);
  }, []);

  const personaDetails = resolvePersonaMeta(persona || DEFAULT_PERSONA_KEY);
  const isLastScenario = scenarios.length > 0 && currentScenarioIndex === scenarios.length - 1;

  const value = {
    // Agreed shared state fields (Module 1 contract)
    persona,
    currentDay,
    currentScenarioIndex,
    wallet,
    creditLimit,
    creditScore,
    safetyScore,
    monthlySip,
    creditDebt,
    scamFallen,
    minimumDueTrap,
    choices,
    completed,

    // Agreed state update helpers for Members 2 & 4
    selectPersona,
    applyChoiceOutcome,
    resetSimulation,

    // Backward-compatible aliases & UI helpers for existing pages/components
    personaId: persona || DEFAULT_PERSONA_KEY,
    personaDetails,
    scenarios,
    scenariosLoading,
    usingFallback,
    currentIndex: currentScenarioIndex,
    currentScenario: scenarios[currentScenarioIndex] || null,
    selectedOption,
    decisionHistory: choices,
    lastDeltas,
    yearProjection,
    peerStats,
    isProjecting,
    isCompleted: completed,
    isLastScenario,
    activeJargon,
    startNewSimulation,
    selectOption,
    advanceScenario,
    fastForwardOneYear,
    refreshPeerStats,
    openJargon,
    closeJargon,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error('useGame must be used inside a GameProvider');
  }
  return ctx;
}
