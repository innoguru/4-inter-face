import { describe, it, expect } from "vitest";
import {
  calculateBMF, calculateCBF, calculatePCF, calculatePMF,
  runSimulation, getCustomerArchetype, getStartupTier,
  getLevel, getLevelTitle, getXpToNextLevel,
  detectKnowledgeEntity, generateKnowledgeChunk, addKnowledgeToSlot,
  checkAndAwardBadges, getCompositeScore,
  initialState,
  type BMFInputs, type CBFInputs, type PCFInputs, type PMFInputs,
  type AppState,
} from "../lib/store";

// ============================================================
// BMF Tests
// ============================================================
describe("calculateBMF", () => {
  it("returns a score between 0 and 1", () => {
    const result = calculateBMF({ arpu: 100, totalCustomers: 1000000, capturePct: 0.05, numExpansions: 2, networkEffects: false });
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(1);
  });

  it("gives high score for large market with no expansions", () => {
    const result = calculateBMF({ arpu: 500, totalCustomers: 5000000, capturePct: 0.10, numExpansions: 0, networkEffects: true });
    expect(result.score).toBeGreaterThan(0.7);
    expect(result.rating).toBe("Strong Fit");
  });

  it("penalizes multiple expansions", () => {
    const base = calculateBMF({ arpu: 100, totalCustomers: 1000000, capturePct: 0.05, numExpansions: 0, networkEffects: false });
    const expanded = calculateBMF({ arpu: 100, totalCustomers: 1000000, capturePct: 0.05, numExpansions: 4, networkEffects: false });
    expect(expanded.score).toBeLessThan(base.score);
  });

  it("returns sub-scores", () => {
    const result = calculateBMF({ arpu: 100, totalCustomers: 1000000, capturePct: 0.05, numExpansions: 1, networkEffects: false });
    expect(result.subScores).toHaveProperty("thresholdScore");
    expect(result.subScores).toHaveProperty("archetypeAlignment");
    expect(result.subScores).toHaveProperty("expansionRisk");
  });
});

// ============================================================
// CBF Tests
// ============================================================
describe("calculateCBF", () => {
  it("returns a score between 0 and 1", () => {
    const result = calculateCBF({ arpu: 100, cac: 50, cacPaybackMonths: 6, channelType: "paid" });
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(1);
  });

  it("rewards good ARPU/CAC ratio", () => {
    const good = calculateCBF({ arpu: 300, cac: 50, cacPaybackMonths: 3, channelType: "paid" });
    const bad = calculateCBF({ arpu: 50, cac: 200, cacPaybackMonths: 18, channelType: "paid" });
    expect(good.score).toBeGreaterThan(bad.score);
  });

  it("penalizes danger zone ARPU", () => {
    const safe = calculateCBF({ arpu: 50, cac: 20, cacPaybackMonths: 4, channelType: "virality" });
    const danger = calculateCBF({ arpu: 2000, cac: 800, cacPaybackMonths: 4, channelType: "paid" });
    expect(safe.score).toBeGreaterThan(danger.score);
  });
});

// ============================================================
// PCF Tests
// ============================================================
describe("calculatePCF", () => {
  it("returns a score between 0 and 1", () => {
    const result = calculatePCF({ topChannelPct: 0.7, timeToValueScore: 0.8, valuePropBreadth: 0.6, channelRuleCompliance: 0.9, channelGrowthRate: 0.15, channelCacTrend: -0.1 });
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(1);
  });

  it("rewards high channel concentration", () => {
    const high = calculatePCF({ topChannelPct: 0.9, timeToValueScore: 0.5, valuePropBreadth: 0.5, channelRuleCompliance: 0.5, channelGrowthRate: 0.1, channelCacTrend: 0 });
    const low = calculatePCF({ topChannelPct: 0.2, timeToValueScore: 0.5, valuePropBreadth: 0.5, channelRuleCompliance: 0.5, channelGrowthRate: 0.1, channelCacTrend: 0 });
    expect(high.score).toBeGreaterThan(low.score);
  });
});

// ============================================================
// PMF Tests
// ============================================================
describe("calculatePMF", () => {
  it("returns a score between 0 and 1", () => {
    const result = calculatePMF({ retentionRate: 0.8, nps: 50, weeklyActivePct: 0.6, yoyArrGrowth: 2.0, customers: 100, organicPct: 0.5, grossMargin: 0.7, burnMultiple: 1.5, cacPaybackMonths: 6, stage: "developing" });
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(1);
  });

  it("uses stage-dependent weights", () => {
    const base = { retentionRate: 0.9, nps: 80, weeklyActivePct: 0.7, yoyArrGrowth: 1.5, customers: 50, organicPct: 0.4, grossMargin: 0.3, burnMultiple: 4, cacPaybackMonths: 18, stage: "nascent" as const };
    const nascent = calculatePMF({ ...base, stage: "nascent" });
    const strong = calculatePMF({ ...base, stage: "strong" });
    // Nascent weights satisfaction more, strong weights efficiency more
    // With high satisfaction but low efficiency, nascent should score higher
    expect(nascent.score).toBeGreaterThan(strong.score);
  });
});

// ============================================================
// Simulation Tests
// ============================================================
describe("runSimulation", () => {
  it("produces correct number of scores", () => {
    const result = runSimulation("bmf", { arpu: 100, totalCustomers: 1000000, capturePct: 0.05, numExpansions: 1, networkEffects: false }, 50);
    expect(result.scores.length).toBe(50);
  });

  it("calculates mean, std, min, max, percentiles", () => {
    const result = runSimulation("cbf", { arpu: 200, cac: 80, cacPaybackMonths: 6, channelType: "paid" }, 100);
    expect(result.mean).toBeGreaterThan(0);
    expect(result.std).toBeGreaterThanOrEqual(0);
    expect(result.min).toBeLessThanOrEqual(result.mean);
    expect(result.max).toBeGreaterThanOrEqual(result.mean);
    expect(result.p5).toBeLessThanOrEqual(result.p95);
  });

  it("produces sensitivity analysis", () => {
    const result = runSimulation("pcf", { topChannelPct: 0.6, timeToValueScore: 0.7, valuePropBreadth: 0.5, channelRuleCompliance: 0.8, channelGrowthRate: 0.1, channelCacTrend: 0 }, 50);
    expect(result.sensitivity.length).toBeGreaterThan(0);
    // Should be sorted by impact descending
    for (let i = 1; i < result.sensitivity.length; i++) {
      expect(result.sensitivity[i - 1].impact).toBeGreaterThanOrEqual(result.sensitivity[i].impact);
    }
  });
});

// ============================================================
// Customer Archetype Tests
// ============================================================
describe("getCustomerArchetype", () => {
  it("classifies Flies for low ARPU", () => { expect(getCustomerArchetype(10)).toBe("Flies"); });
  it("classifies Mice for mid-low ARPU", () => { expect(getCustomerArchetype(100)).toBe("Mice"); });
  it("classifies Rabbits for mid ARPU", () => { expect(getCustomerArchetype(2000)).toBe("Rabbits"); });
  it("classifies Moose for mid-high ARPU", () => { expect(getCustomerArchetype(20000)).toBe("Moose"); });
  it("classifies Elephants for high ARPU", () => { expect(getCustomerArchetype(100000)).toBe("Elephants"); });
});

// ============================================================
// Startup Tier Tests
// ============================================================
describe("getStartupTier", () => {
  it("classifies Pony for low ARR", () => { expect(getStartupTier(50000)).toBe("Pony"); });
  it("classifies Centaur for 100K ARR", () => { expect(getStartupTier(500000)).toBe("Centaur"); });
  it("classifies Pegasus for 1M+ ARR", () => { expect(getStartupTier(5000000)).toBe("Pegasus"); });
  it("classifies Unicorn for 10M+ ARR", () => { expect(getStartupTier(50000000)).toBe("Unicorn"); });
});

// ============================================================
// Level System Tests
// ============================================================
describe("Level system", () => {
  it("starts at level 1", () => { expect(getLevel(0)).toBe(1); });
  it("reaches level 2 at 100 XP", () => { expect(getLevel(100)).toBe(2); });
  it("reaches level 3 at 300 XP", () => { expect(getLevel(300)).toBe(3); });
  it("returns correct title", () => {
    expect(getLevelTitle(1)).toBe("Dreamer");
    expect(getLevelTitle(4)).toBe("Founder");
  });
  it("calculates XP progress correctly", () => {
    const progress = getXpToNextLevel(150);
    expect(progress.current).toBe(100);
    expect(progress.next).toBe(300);
    expect(progress.progress).toBeCloseTo(0.25, 1);
  });
});

// ============================================================
// Knowledge System Tests
// ============================================================
describe("Knowledge system", () => {
  it("detects correct entity for customer-related params", () => {
    expect(detectKnowledgeEntity("retention_rate")).toBe("Customer");
    expect(detectKnowledgeEntity("nps")).toBe("Customer");
  });

  it("detects correct entity for market-related params", () => {
    expect(detectKnowledgeEntity("total_customers")).toBe("Market");
    expect(detectKnowledgeEntity("capture_pct")).toBe("Market");
  });

  it("detects correct entity for GTM-related params", () => {
    expect(detectKnowledgeEntity("channel_type")).toBe("GTM");
    expect(detectKnowledgeEntity("cac")).toBe("GTM");
  });

  it("generates knowledge chunk under 2000 chars", () => {
    const result = calculateBMF({ arpu: 100, totalCustomers: 1000000, capturePct: 0.05, numExpansions: 1, networkEffects: false });
    const chunk = generateKnowledgeChunk("bmf", "arpu", 50, 100, result);
    expect(chunk.length).toBeLessThanOrEqual(2000);
    expect(chunk).toContain("arpu");
  });

  it("adds knowledge to empty slot", () => {
    const knowledge = [
      { entity: "Customer" as const, slots: [null, null, null, null] },
    ];
    const updated = addKnowledgeToSlot(knowledge, "Customer", "Test chunk", "Test");
    expect(updated[0].slots[0]).not.toBeNull();
    expect(updated[0].slots[0]?.content).toBe("Test chunk");
  });

  it("shifts slots when all are full", () => {
    const makeSlot = (id: number) => ({ id, content: `Slot ${id}`, updatedAt: new Date().toISOString(), source: "Test" });
    const knowledge = [
      { entity: "Customer" as const, slots: [makeSlot(1), makeSlot(2), makeSlot(3), makeSlot(4)] },
    ];
    const updated = addKnowledgeToSlot(knowledge, "Customer", "New chunk", "Test");
    expect(updated[0].slots[3]?.content).toBe("New chunk");
    expect(updated[0].slots[0]?.content).toBe("Slot 2"); // shifted
  });
});

// ============================================================
// Composite Score Tests
// ============================================================
describe("getCompositeScore", () => {
  it("returns 0 when no results", () => {
    expect(getCompositeScore(initialState)).toBe(0);
  });

  it("returns average of available scores", () => {
    const state: AppState = {
      ...initialState,
      bmfResult: { score: 0.8, rating: "Strong", interpretation: "", subScores: {} },
      cbfResult: { score: 0.6, rating: "Aligned", interpretation: "", subScores: {} },
    };
    expect(getCompositeScore(state)).toBeCloseTo(0.7, 1);
  });
});

// ============================================================
// Badge System Tests
// ============================================================
describe("checkAndAwardBadges", () => {
  it("awards first_steps when any result exists", () => {
    const state: AppState = {
      ...initialState,
      bmfResult: { score: 0.5, rating: "Above Threshold", interpretation: "", subScores: {} },
    };
    const updated = checkAndAwardBadges(state);
    const badge = updated.badges.find(b => b.id === "first_steps");
    expect(badge?.earned).toBe(true);
  });

  it("awards archetype badge based on ARPU", () => {
    const state: AppState = { ...initialState, bmfInputs: { ...initialState.bmfInputs, arpu: 100 } };
    const updated = checkAndAwardBadges(state);
    const badge = updated.badges.find(b => b.id === "arch_mice");
    expect(badge?.earned).toBe(true);
  });

  it("awards fit mastery badges at thresholds", () => {
    const state: AppState = {
      ...initialState,
      bmfResult: { score: 0.80, rating: "Strong", interpretation: "", subScores: {} },
    };
    const updated = checkAndAwardBadges(state);
    expect(updated.badges.find(b => b.id === "bmf_bronze")?.earned).toBe(true);
    expect(updated.badges.find(b => b.id === "bmf_silver")?.earned).toBe(true);
    expect(updated.badges.find(b => b.id === "bmf_gold")?.earned).toBe(true);
    expect(updated.badges.find(b => b.id === "bmf_platinum")?.earned).toBe(false);
  });
});
