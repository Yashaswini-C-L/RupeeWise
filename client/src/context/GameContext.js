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

const GameContext = createContext(null);

function createInitialStats(personaId) {
  const persona = PERSONAS[personaId] || PERSONAS.hosteller;
  return {
    personaId: persona.id,
    wallet: persona.startingWallet,
    creditDebt: 0,
    creditScore: persona.initialCreditScore,
    safetyScore: persona.initialSafetyScore,
    monthlySip: 0,
    scamFallen: false,
    minimumDueTrap: false,
  };
}

export function GameProvider({ children }) {
  const [personaId, setPersonaId] = useState('hosteller');
  const [scenarios, setScenarios] = useState([]);
  const [scenariosLoading, setScenariosLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [decisionHistory, setDecisionHistory] = useState([]);

  const [wallet, setWallet] = useState(PERSONAS.hosteller.startingWallet);
  const [creditDebt, setCreditDebt] = useState(0);
  const [creditScore, setCreditScore] = useState(PERSONAS.hosteller.initialCreditScore);
  const [safetyScore, setSafetyScore] = useState(PERSONAS.hosteller.initialSafetyScore);
  const [monthlySip, setMonthlySip] = useState(0);
  const [scamFallen, setScamFallen] = useState(false);
  const [minimumDueTrap, setMinimumDueTrap] = useState(false);
  const [lastDeltas, setLastDeltas] = useState(null);

  const [yearProjection, setYearProjection] = useState(null);
  const [peerStats, setPeerStats] = useState(null);
  const [isProjecting, setIsProjecting] = useState(false);

  const [activeJargon, setActiveJargon] = useState(null);

  const loadDeck = useCallback(async (targetPersona) => {
    setScenariosLoading(true);
    try {
      const response = await fetchScenarios(targetPersona);
      setScenarios(response.scenarios || []);
      setUsingFallback((prev) => prev || Boolean(response.usedFallback));
    } finally {
      setScenariosLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDeck('hosteller');
  }, [loadDeck]);

  const startNewSimulation = useCallback(
    async (nextPersonaId = personaId) => {
      const init = createInitialStats(nextPersonaId);
      setPersonaId(init.personaId);
      setWallet(init.wallet);
      setCreditDebt(init.creditDebt);
      setCreditScore(init.creditScore);
      setSafetyScore(init.safetyScore);
      setMonthlySip(init.monthlySip);
      setScamFallen(init.scamFallen);
      setMinimumDueTrap(init.minimumDueTrap);

      setCurrentIndex(0);
      setSelectedOption(null);
      setDecisionHistory([]);
      setLastDeltas(null);
      setYearProjection(null);

      await loadDeck(init.personaId);
    },
    [personaId, loadDeck]
  );

  const selectOption = useCallback(
    (option) => {
      if (selectedOption || !scenarios[currentIndex]) return;

      const scenario = scenarios[currentIndex];
      const nextWallet = wallet + (option.walletDelta || 0);
      const nextDebt = Math.max(0, creditDebt + (option.creditDebtDelta || 0));
      const nextCreditScore = clamp(
        creditScore + (option.creditScoreDelta || 0),
        FINANCIAL_RATES.CREDIT_SCORE_MIN,
        FINANCIAL_RATES.CREDIT_SCORE_MAX
      );
      const nextSafetyScore = clamp(
        safetyScore + (option.safetyDelta || 0),
        FINANCIAL_RATES.SAFETY_SCORE_MIN,
        FINANCIAL_RATES.SAFETY_SCORE_MAX
      );
      const nextSip = monthlySip + (option.monthlySipDelta || 0);
      const nextScam = scamFallen || Boolean(option.scamFallen);
      const nextMinDue = minimumDueTrap || Boolean(option.minimumDueTrap);

      setWallet(nextWallet);
      setCreditDebt(nextDebt);
      setCreditScore(nextCreditScore);
      setSafetyScore(nextSafetyScore);
      setMonthlySip(nextSip);
      setScamFallen(nextScam);
      setMinimumDueTrap(nextMinDue);

      setLastDeltas({
        walletDelta: option.walletDelta || 0,
        creditDebtDelta: option.creditDebtDelta || 0,
        creditScoreDelta: nextCreditScore - creditScore,
        safetyDelta: nextSafetyScore - safetyScore,
        monthlySipDelta: option.monthlySipDelta || 0,
      });

      setSelectedOption(option);
      setDecisionHistory((prev) => [
        ...prev,
        {
          scenarioId: scenario.id,
          day: scenario.day,
          pillar: scenario.pillar,
          title: scenario.title,
          optionId: option.id,
          optionLabel: option.label,
          outcomeType: option.outcomeType,
          walletDelta: option.walletDelta || 0,
          creditDebtDelta: option.creditDebtDelta || 0,
          creditScoreDelta: nextCreditScore - creditScore,
          safetyDelta: nextSafetyScore - safetyScore,
          scamFallen: Boolean(option.scamFallen),
          minimumDueTrap: Boolean(option.minimumDueTrap),
          takeaway: option.takeaway,
          walletAfter: nextWallet,
        },
      ]);
    },
    [
      selectedOption,
      scenarios,
      currentIndex,
      wallet,
      creditDebt,
      creditScore,
      safetyScore,
      monthlySip,
      scamFallen,
      minimumDueTrap,
    ]
  );

  const advanceScenario = useCallback(() => {
    setSelectedOption(null);
    setLastDeltas(null);
    setCurrentIndex((prev) => Math.min(prev + 1, Math.max(0, scenarios.length - 1)));
  }, [scenarios.length]);

  const fastForwardOneYear = useCallback(async () => {
    setIsProjecting(true);
    try {
      const projection = await simulateOneYear({
        persona: personaId,
        wallet,
        creditDebt,
        monthlySip,
        scamFallen,
      });

      if (projection.usedFallback) {
        setUsingFallback(true);
      }
      setYearProjection(projection);

      const personaMeta = PERSONAS[personaId] || PERSONAS.hosteller;
      await submitResults({
        persona: personaMeta.name,
        finalWallet: wallet,
        projectedOneYearNet: projection.yourPath.projectedOneYearNet,
        creditScore,
        safetyScore,
        scamFallen,
        minimumDueTrap,
        choices: decisionHistory,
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
    personaId,
    wallet,
    creditDebt,
    monthlySip,
    scamFallen,
    creditScore,
    safetyScore,
    minimumDueTrap,
    decisionHistory,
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

  const persona = PERSONAS[personaId] || PERSONAS.hosteller;
  const isCompleted = scenarios.length > 0 && decisionHistory.length >= scenarios.length;
  const isLastScenario = scenarios.length > 0 && currentIndex === scenarios.length - 1;

  const value = {
    persona,
    personaId,
    scenarios,
    scenariosLoading,
    usingFallback,
    currentIndex,
    currentScenario: scenarios[currentIndex] || null,
    selectedOption,
    decisionHistory,
    wallet,
    creditDebt,
    creditScore,
    safetyScore,
    monthlySip,
    scamFallen,
    minimumDueTrap,
    lastDeltas,
    yearProjection,
    peerStats,
    isProjecting,
    isCompleted,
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
