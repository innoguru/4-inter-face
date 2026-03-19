import React, { createContext, useContext, useEffect, useReducer, useCallback, useRef } from "react";
import {
  AppState, initialState, saveState, loadState,
  calculateBMF, calculateCBF, calculatePCF, calculatePMF,
  runSimulation, checkAndAwardBadges, getLevel,
  detectKnowledgeEntity, generateKnowledgeChunk, addKnowledgeToSlot,
  getAgentWorkflow, generateCEOReadout,
  FitType, BMFInputs, CBFInputs, PCFInputs, PMFInputs,
  StartupSoul, AgentType, RevenueEntry, IntegrationId, ComputationTracker,
} from "./store";

type Action =
  | { type: "LOAD_STATE"; payload: AppState }
  | { type: "SET_STARTUP_NAME"; payload: string }
  | { type: "UPDATE_BMF"; payload: Partial<BMFInputs> }
  | { type: "UPDATE_CBF"; payload: Partial<CBFInputs> }
  | { type: "UPDATE_PCF"; payload: Partial<PCFInputs> }
  | { type: "UPDATE_PMF"; payload: Partial<PMFInputs> }
  | { type: "RUN_SIMULATION"; payload: FitType }
  | { type: "RUN_ALL_SIMULATIONS" }
  | { type: "ADD_XP"; payload: number }
  | { type: "UPDATE_STREAK" }
  | { type: "SET_ONBOARDED" }
  | { type: "EDIT_KNOWLEDGE_SLOT"; payload: { entity: string; slotIdx: number; content: string } }
  // PumaClaw actions
  | { type: "UPDATE_SOUL"; payload: Partial<StartupSoul> }
  | { type: "START_AGENT_RUN"; payload: AgentType }
  | { type: "ADVANCE_AGENT_STEP"; payload: { runId: string; stepId: string } }
  | { type: "COMPLETE_AGENT_RUN"; payload: string }
  | { type: "LOG_REVENUE"; payload: RevenueEntry }
  | { type: "UPDATE_INTEGRATION"; payload: { id: IntegrationId; connected: boolean; config?: Record<string, string> } }
  | { type: "USE_SKILL"; payload: string }
  | { type: "UPDATE_FOUNDER_ANSWERS"; payload: Partial<ComputationTracker["founderAnswers"]> }
  | { type: "START_COMPUTATION" };

function reducer(state: AppState, action: Action): AppState {
  let next = { ...state };

  switch (action.type) {
    case "LOAD_STATE":
      return action.payload;

    case "SET_STARTUP_NAME":
      next.startupName = action.payload;
      break;

    case "UPDATE_BMF": {
      const oldInputs = { ...next.bmfInputs };
      next.bmfInputs = { ...next.bmfInputs, ...action.payload };
      next.bmfResult = calculateBMF(next.bmfInputs);
      next.xp += 10;
      // Auto-capture knowledge
      const changedKey = Object.keys(action.payload)[0];
      if (changedKey && next.bmfResult) {
        const entity = detectKnowledgeEntity(changedKey);
        const chunk = generateKnowledgeChunk("bmf", changedKey, (oldInputs as any)[changedKey], (action.payload as any)[changedKey], next.bmfResult);
        next.knowledge = addKnowledgeToSlot(next.knowledge, entity, chunk, "BMF Update");
      }
      break;
    }

    case "UPDATE_CBF": {
      const oldInputs = { ...next.cbfInputs };
      next.cbfInputs = { ...next.cbfInputs, ...action.payload };
      next.cbfResult = calculateCBF(next.cbfInputs);
      next.xp += 10;
      const changedKey = Object.keys(action.payload)[0];
      if (changedKey && next.cbfResult) {
        const entity = detectKnowledgeEntity(changedKey);
        const chunk = generateKnowledgeChunk("cbf", changedKey, (oldInputs as any)[changedKey], (action.payload as any)[changedKey], next.cbfResult);
        next.knowledge = addKnowledgeToSlot(next.knowledge, entity, chunk, "CBF Update");
      }
      break;
    }

    case "UPDATE_PCF": {
      const oldInputs = { ...next.pcfInputs };
      next.pcfInputs = { ...next.pcfInputs, ...action.payload };
      next.pcfResult = calculatePCF(next.pcfInputs);
      next.xp += 10;
      const changedKey = Object.keys(action.payload)[0];
      if (changedKey && next.pcfResult) {
        const entity = detectKnowledgeEntity(changedKey);
        const chunk = generateKnowledgeChunk("pcf", changedKey, (oldInputs as any)[changedKey], (action.payload as any)[changedKey], next.pcfResult);
        next.knowledge = addKnowledgeToSlot(next.knowledge, entity, chunk, "PCF Update");
      }
      break;
    }

    case "UPDATE_PMF": {
      const oldInputs = { ...next.pmfInputs };
      next.pmfInputs = { ...next.pmfInputs, ...action.payload };
      next.pmfResult = calculatePMF(next.pmfInputs);
      next.xp += 10;
      const changedKey = Object.keys(action.payload)[0];
      if (changedKey && next.pmfResult) {
        const entity = detectKnowledgeEntity(changedKey);
        const chunk = generateKnowledgeChunk("pmf", changedKey, (oldInputs as any)[changedKey], (action.payload as any)[changedKey], next.pmfResult);
        next.knowledge = addKnowledgeToSlot(next.knowledge, entity, chunk, "PMF Update");
      }
      break;
    }

    case "RUN_SIMULATION": {
      const fit = action.payload;
      const inputs = fit === "bmf" ? next.bmfInputs : fit === "cbf" ? next.cbfInputs : fit === "pcf" ? next.pcfInputs : next.pmfInputs;
      next.simulationResults = { ...next.simulationResults, [fit]: runSimulation(fit, inputs) };
      next.totalSimulations += 1;
      next.xp += 25;
      break;
    }

    case "RUN_ALL_SIMULATIONS": {
      next.simulationResults = {
        bmf: runSimulation("bmf", next.bmfInputs),
        cbf: runSimulation("cbf", next.cbfInputs),
        pcf: runSimulation("pcf", next.pcfInputs),
        pmf: runSimulation("pmf", next.pmfInputs),
      };
      next.totalSimulations += 4;
      next.xp += 100;
      break;
    }

    case "ADD_XP":
      next.xp += action.payload;
      break;

    case "UPDATE_STREAK": {
      const today = new Date().toISOString().split("T")[0];
      if (next.lastActiveDate !== today) {
        const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
        next.streak = next.lastActiveDate === yesterday ? next.streak + 1 : 1;
        next.lastActiveDate = today;
        next.xp += 5;
      }
      break;
    }

    case "SET_ONBOARDED":
      next.onboarded = true;
      break;

    case "EDIT_KNOWLEDGE_SLOT": {
      const { entity, slotIdx, content } = action.payload;
      next.knowledge = next.knowledge.map(k => {
        if (k.entity !== entity) return k;
        const slots = [...k.slots];
        slots[slotIdx] = {
          id: Date.now(),
          content,
          updatedAt: new Date().toISOString(),
          source: "Manual Edit",
        };
        return { ...k, slots };
      });
      next.xp += 15;
      break;
    }

    // --- PumaClaw ---

    case "UPDATE_SOUL":
      next.soul = { ...next.soul, ...action.payload };
      break;

    case "START_AGENT_RUN": {
      const agentType = action.payload;
      const agentTitles: Record<AgentType, string> = {
        problem: "Problem: Validation",
        customer: "Customer: ICP Discovery",
        market: "Market: Selection",
        product: "Product: MVP Spec",
        gtm: "GTM: Pilot Validation",
        business: "Business: Revenue Sprint",
      };
      const runId = `run_${agentType}_${Date.now()}`;
      const steps = getAgentWorkflow(agentType).map(s => ({ ...s, status: "pending" as const }));
      // Mark first step as running
      if (steps.length > 0) steps[0].status = "running";
      const newRun = {
        id: runId,
        agentType,
        title: agentTitles[agentType],
        steps,
        startedAt: new Date().toISOString(),
        status: "running" as const,
        xpEarned: 0,
      };
      next.agentRuns = [newRun, ...next.agentRuns];
      // Start computation if not started
      if (next.computation.phase === "not_started" || next.computation.phase === "onboarding") {
        next.computation = {
          ...next.computation,
          phase: "computing",
          startedAt: next.computation.startedAt || new Date().toISOString(),
        };
      }
      next.xp += 10;
      break;
    }

    case "ADVANCE_AGENT_STEP": {
      const { runId, stepId } = action.payload;
      next.agentRuns = next.agentRuns.map(run => {
        if (run.id !== runId) return run;
        const steps = run.steps.map(s => ({ ...s }));
        const idx = steps.findIndex(s => s.id === stepId);
        if (idx < 0) return run;
        steps[idx].status = "completed";
        steps[idx].completedAt = new Date().toISOString();
        // Start next step
        if (idx + 1 < steps.length) steps[idx + 1].status = "running";
        const hoursAdded = steps[idx].hoursUsed;
        // Regenerate CEO readout
        const updatedRun = { ...run, steps };
        updatedRun.ceoReadout = generateCEOReadout(updatedRun, next.soul);
        next.computation = {
          ...next.computation,
          hoursUsed: next.computation.hoursUsed + hoursAdded,
          breakdown: {
            ...next.computation.breakdown,
            [run.agentType]: (next.computation.breakdown[run.agentType] || 0) + hoursAdded,
          },
        };
        next.xp += 5;
        return updatedRun;
      });
      break;
    }

    case "COMPLETE_AGENT_RUN": {
      const runId = action.payload;
      next.agentRuns = next.agentRuns.map(run => {
        if (run.id !== runId) return run;
        const steps = run.steps.map(s => ({
          ...s,
          status: "completed" as const,
          completedAt: s.completedAt || new Date().toISOString(),
        }));
        const completedRun = { ...run, steps, status: "completed" as const, completedAt: new Date().toISOString() };
        completedRun.ceoReadout = generateCEOReadout(completedRun, next.soul);
        return completedRun;
      });
      next.xp += 150;
      break;
    }

    case "LOG_REVENUE": {
      const entry = action.payload;
      next.revenueTarget = {
        ...next.revenueTarget,
        entries: [...next.revenueTarget.entries, entry],
        currentTotal: next.revenueTarget.currentTotal + entry.amountEur,
      };
      next.xp += 50;
      break;
    }

    case "UPDATE_INTEGRATION": {
      const { id, connected, config } = action.payload;
      next.integrations = next.integrations.map(integ =>
        integ.id === id
          ? { ...integ, connected, config: config ? { ...integ.config, ...config } : integ.config, lastSyncAt: connected ? new Date().toISOString() : integ.lastSyncAt }
          : integ
      );
      if (connected) next.xp += 25;
      break;
    }

    case "USE_SKILL": {
      const skillId = action.payload;
      next.skills = next.skills.map(s =>
        s.id === skillId ? { ...s, used: true, usedAt: new Date().toISOString() } : s
      );
      next.xp += 20;
      break;
    }

    case "UPDATE_FOUNDER_ANSWERS": {
      next.computation = {
        ...next.computation,
        founderAnswers: { ...next.computation.founderAnswers, ...action.payload },
      };
      // Move to onboarding phase if not yet started
      if (next.computation.phase === "not_started") {
        next.computation.phase = "onboarding";
      }
      break;
    }

    case "START_COMPUTATION": {
      const { problem, customer, revenue } = next.computation.founderAnswers;
      if (problem && customer && revenue) {
        next.computation = {
          ...next.computation,
          phase: "computing",
          startedAt: new Date().toISOString(),
        };
        next.xp += 50;
      }
      break;
    }
  }

  next = checkAndAwardBadges(next);
  next.level = getLevel(next.xp);
  return next;
}

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<Action>;
}

const AppContext = createContext<AppContextType>({ state: initialState, dispatch: () => {} });

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const initialized = useRef(false);

  useEffect(() => {
    (async () => {
      const saved = await loadState();
      if (saved) {
        dispatch({ type: "LOAD_STATE", payload: { ...initialState, ...saved, badges: initialState.badges.map(db => {
          const sb = saved.badges?.find((b: any) => b.id === db.id);
          return sb ? { ...db, earned: sb.earned, earnedAt: sb.earnedAt } : db;
        }) } });
      }
      initialized.current = true;
    })();
  }, []);

  useEffect(() => {
    if (initialized.current) {
      saveState(state);
    }
  }, [state]);

  useEffect(() => {
    if (initialized.current) {
      dispatch({ type: "UPDATE_STREAK" });
    }
  }, []);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
