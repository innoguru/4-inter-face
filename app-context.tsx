import React, { createContext, useContext, useEffect, useReducer, useCallback, useRef } from "react";
import {
  AppState, initialState, saveState, loadState,
  calculateBMF, calculateCBF, calculatePCF, calculatePMF,
  runSimulation, checkAndAwardBadges, getLevel,
  detectKnowledgeEntity, generateKnowledgeChunk, addKnowledgeToSlot,
  FitType, BMFInputs, CBFInputs, PCFInputs, PMFInputs,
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
  | { type: "EDIT_KNOWLEDGE_SLOT"; payload: { entity: string; slotIdx: number; content: string } };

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
