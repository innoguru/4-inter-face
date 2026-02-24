import AsyncStorage from "@react-native-async-storage/async-storage";

// ============================================================
// TYPES
// ============================================================

export type FitType = "bmf" | "cbf" | "pcf" | "pmf";
export type ChannelType = "virality" | "paid" | "content_inbound" | "outbound_enterprise";
export type Stage = "nascent" | "developing" | "strong" | "extreme";
export type KnowledgeEntity = "Customer" | "Market" | "Product" | "GTM" | "Business";
export type StartupTier = "Pony" | "Centaur" | "Pegasus" | "Unicorn";
export type CustomerArchetype = "Flies" | "Mice" | "Rabbits" | "Moose" | "Elephants";

export interface BMFInputs {
  arpu: number;
  totalCustomers: number;
  capturePct: number;
  numExpansions: number;
  networkEffects: boolean;
}

export interface CBFInputs {
  arpu: number;
  cac: number;
  cacPaybackMonths: number;
  channelType: ChannelType;
}

export interface PCFInputs {
  topChannelPct: number;
  timeToValueScore: number;
  valuePropBreadth: number;
  channelRuleCompliance: number;
  channelGrowthRate: number;
  channelCacTrend: number;
}

export interface PMFInputs {
  retentionRate: number;
  nps: number;
  weeklyActivePct: number;
  yoyArrGrowth: number;
  customers: number;
  organicPct: number;
  grossMargin: number;
  burnMultiple: number;
  cacPaybackMonths: number;
  stage: Stage;
}

export interface FitResult {
  score: number;
  rating: string;
  interpretation: string;
  subScores: Record<string, number>;
}

export interface KnowledgeSlot {
  id: number;
  content: string;
  updatedAt: string;
  source: string;
}

export interface KnowledgeEntityData {
  entity: KnowledgeEntity;
  slots: (KnowledgeSlot | null)[];
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: "tier" | "archetype" | "fit" | "activity";
  earned: boolean;
  earnedAt?: string;
}

export interface SimulationResult {
  scores: number[];
  mean: number;
  std: number;
  min: number;
  max: number;
  p5: number;
  p95: number;
  sensitivity: { param: string; impact: number }[];
}

export interface AppState {
  startupName: string;
  bmfInputs: BMFInputs;
  cbfInputs: CBFInputs;
  pcfInputs: PCFInputs;
  pmfInputs: PMFInputs;
  bmfResult: FitResult | null;
  cbfResult: FitResult | null;
  pcfResult: FitResult | null;
  pmfResult: FitResult | null;
  knowledge: KnowledgeEntityData[];
  badges: Badge[];
  xp: number;
  level: number;
  streak: number;
  lastActiveDate: string;
  simulationResults: Record<FitType, SimulationResult | null>;
  compositeSimulation: SimulationResult | null;
  onboarded: boolean;
  totalSimulations: number;
}

// ============================================================
// DEFAULTS
// ============================================================

const defaultBMF: BMFInputs = { arpu: 100, totalCustomers: 1000000, capturePct: 0.05, numExpansions: 2, networkEffects: false };
const defaultCBF: CBFInputs = { arpu: 100, cac: 50, cacPaybackMonths: 6, channelType: "paid" };
const defaultPCF: PCFInputs = { topChannelPct: 0.5, timeToValueScore: 0.6, valuePropBreadth: 0.5, channelRuleCompliance: 0.7, channelGrowthRate: 0.1, channelCacTrend: 0.0 };
const defaultPMF: PMFInputs = { retentionRate: 0.5, nps: 20, weeklyActivePct: 0.4, yoyArrGrowth: 1.0, customers: 30, organicPct: 0.3, grossMargin: 0.6, burnMultiple: 2.0, cacPaybackMonths: 8, stage: "nascent" };

const defaultKnowledge: KnowledgeEntityData[] = [
  { entity: "Customer", slots: [null, null, null, null] },
  { entity: "Market", slots: [null, null, null, null] },
  { entity: "Product", slots: [null, null, null, null] },
  { entity: "GTM", slots: [null, null, null, null] },
  { entity: "Business", slots: [null, null, null, null] },
];

const defaultBadges: Badge[] = [
  { id: "first_steps", name: "First Steps", description: "Complete your first fit score", icon: "🚀", category: "activity", earned: false },
  { id: "first_sim", name: "Simulator", description: "Run your first simulation", icon: "🔬", category: "activity", earned: false },
  { id: "knowledge_guru", name: "Knowledge Guru", description: "Fill all knowledge slots", icon: "🧠", category: "activity", earned: false },
  { id: "streak_3", name: "On Fire", description: "3-day streak", icon: "🔥", category: "activity", earned: false },
  { id: "streak_7", name: "Streak Master", description: "7-day streak", icon: "⚡", category: "activity", earned: false },
  { id: "all_fits", name: "Four Fits Master", description: "Score above 0.5 in all four fits", icon: "🎯", category: "activity", earned: false },
  // Tier badges
  { id: "tier_pony", name: "Pony", description: "<100K ARR, <$1M valuation", icon: "🐴", category: "tier", earned: false },
  { id: "tier_centaur", name: "Centaur", description: "100K-1M ARR, $1M-$10M valuation", icon: "🏇", category: "tier", earned: false },
  { id: "tier_pegasus", name: "Pegasus", description: "1M-10M ARR, $10M-$100M valuation", icon: "🦅", category: "tier", earned: false },
  { id: "tier_unicorn", name: "Unicorn", description: "10M+ ARR, $100M+ valuation", icon: "🦄", category: "tier", earned: false },
  // Archetype badges
  { id: "arch_flies", name: "Flies", description: "ARPU $1-$20, 10M+ customers", icon: "🪰", category: "archetype", earned: false },
  { id: "arch_mice", name: "Mice", description: "ARPU $20-$500, 500K customers", icon: "🐭", category: "archetype", earned: false },
  { id: "arch_rabbits", name: "Rabbits", description: "ARPU $500-$5K, 50K customers", icon: "🐰", category: "archetype", earned: false },
  { id: "arch_moose", name: "Moose", description: "ARPU $5K-$50K, 5K customers", icon: "🫎", category: "archetype", earned: false },
  { id: "arch_elephants", name: "Elephants", description: "ARPU $50K+, 500 customers", icon: "🐘", category: "archetype", earned: false },
  // Fit mastery badges (4 fits × 4 levels)
  ...["bmf", "cbf", "pcf", "pmf"].flatMap(fit => [
    { id: `${fit}_bronze`, name: `${fit.toUpperCase()} Bronze`, description: `${fit.toUpperCase()} score ≥ 0.30`, icon: "🥉", category: "fit" as const, earned: false },
    { id: `${fit}_silver`, name: `${fit.toUpperCase()} Silver`, description: `${fit.toUpperCase()} score ≥ 0.55`, icon: "🥈", category: "fit" as const, earned: false },
    { id: `${fit}_gold`, name: `${fit.toUpperCase()} Gold`, description: `${fit.toUpperCase()} score ≥ 0.75`, icon: "🥇", category: "fit" as const, earned: false },
    { id: `${fit}_platinum`, name: `${fit.toUpperCase()} Platinum`, description: `${fit.toUpperCase()} score ≥ 0.90`, icon: "💎", category: "fit" as const, earned: false },
  ]),
];

export const initialState: AppState = {
  startupName: "",
  bmfInputs: defaultBMF,
  cbfInputs: defaultCBF,
  pcfInputs: defaultPCF,
  pmfInputs: defaultPMF,
  bmfResult: null,
  cbfResult: null,
  pcfResult: null,
  pmfResult: null,
  knowledge: defaultKnowledge,
  badges: defaultBadges,
  xp: 0,
  level: 1,
  streak: 0,
  lastActiveDate: "",
  simulationResults: { bmf: null, cbf: null, pcf: null, pmf: null },
  compositeSimulation: null,
  onboarded: false,
  totalSimulations: 0,
};

// ============================================================
// FOUR FITS CALCULATION ENGINE
// ============================================================

export function calculateBMF(inputs: BMFInputs): FitResult {
  const { arpu, totalCustomers, capturePct, numExpansions, networkEffects } = inputs;
  const potentialRevenue = arpu * totalCustomers * capturePct;
  const thresholdScore = Math.min(potentialRevenue / 100_000_000, 1.0);
  const expansionRisk = Math.max(1 - numExpansions * 0.25, 0);

  let archetypeAlignment = 0.3;
  if (arpu >= 1 && arpu < 20) archetypeAlignment = 1.0;
  else if (arpu >= 20 && arpu < 500) archetypeAlignment = 1.0;
  else if (arpu >= 500 && arpu < 5000) archetypeAlignment = 1.0;
  else if (arpu >= 5000 && arpu < 50000) archetypeAlignment = 1.0;
  else if (arpu >= 50000) archetypeAlignment = 1.0;

  const score = 0.50 * thresholdScore + 0.25 * archetypeAlignment + 0.25 * expansionRisk;

  let rating: string, interpretation: string;
  if (score >= 0.75) { rating = "Strong Fit"; interpretation = "Clear $100M+ path in proven archetype with minimal expansion."; }
  else if (score >= 0.50) { rating = "Above Threshold"; interpretation = "Credible path to $100M; model and market are aligned."; }
  else if (score >= 0.25) { rating = "Marginal"; interpretation = "Possible with multiple expansions; high execution risk."; }
  else { rating = "Below Threshold"; interpretation = "Math does not support $100M outcome; rethink model or market."; }

  return { score, rating, interpretation, subScores: { thresholdScore, archetypeAlignment, expansionRisk } };
}

export function calculateCBF(inputs: CBFInputs): FitResult {
  const { arpu, cac, cacPaybackMonths, channelType } = inputs;
  const arpuCacRatio = cac > 0 ? Math.min((arpu / cac) / 3.0, 1.0) : 0;
  const paybackScore = Math.max(1 - cacPaybackMonths / 12.0, 0);

  const channelRanges: Record<string, [number, number]> = {
    virality: [0, 100], paid: [100, 1000],
    content_inbound: [5000, 50000], outbound_enterprise: [50000, Infinity],
  };
  const expected = channelRanges[channelType];
  let dangerZoneDistance = 0.5;
  if (expected && arpu >= expected[0] && arpu < expected[1]) dangerZoneDistance = 1.0;
  else if (arpu >= 1000 && arpu < 5000) dangerZoneDistance = 0.2;

  const score = 0.40 * arpuCacRatio + 0.30 * dangerZoneDistance + 0.30 * paybackScore;

  let rating: string, interpretation: string;
  if (score >= 0.80) { rating = "Optimal"; interpretation = "Strong ARPU-CAC alignment; efficient, scalable growth."; }
  else if (score >= 0.55) { rating = "Aligned"; interpretation = "Model supports channel; sustainable acquisition."; }
  else if (score >= 0.30) { rating = "Misaligned"; interpretation = "Partial fit; unit economics under pressure."; }
  else { rating = "Danger Zone"; interpretation = "ARPU-CAC mismatch; patchwork channels, slow growth."; }

  return { score, rating, interpretation, subScores: { arpuCacRatio, dangerZoneDistance, paybackScore } };
}

export function calculatePCF(inputs: PCFInputs): FitResult {
  const { topChannelPct, timeToValueScore, valuePropBreadth, channelRuleCompliance, channelGrowthRate, channelCacTrend } = inputs;
  const channelConcentration = Math.min(topChannelPct / 0.70, 1.0);
  const attributeAlignment = 0.35 * timeToValueScore + 0.30 * valuePropBreadth + 0.35 * channelRuleCompliance;
  const channelHealth = 0.50 * Math.min(channelGrowthRate / 0.20, 1) + 0.50 * (channelCacTrend + 1) / 2;

  const score = 0.40 * channelConcentration + 0.35 * attributeAlignment + 0.25 * channelHealth;

  let rating: string, interpretation: string;
  if (score >= 0.80) { rating = "Excellent"; interpretation = "Dominant channel with strong product fit; defensible distribution."; }
  else if (score >= 0.55) { rating = "Strong"; interpretation = "Clear power-law channel emerging; product attributes align."; }
  else if (score >= 0.30) { rating = "Moderate"; interpretation = "Some traction but channel is not dominant; risk of patchwork."; }
  else { rating = "Weak"; interpretation = "Product-channel mismatch; square peg / round hole."; }

  return { score, rating, interpretation, subScores: { channelConcentration, attributeAlignment, channelHealth } };
}

export function calculatePMF(inputs: PMFInputs): FitResult {
  const { retentionRate, nps, weeklyActivePct, yoyArrGrowth, customers, organicPct, grossMargin, burnMultiple, cacPaybackMonths, stage } = inputs;
  const satisfaction = 0.40 * retentionRate + 0.35 * (nps + 100) / 200 + 0.25 * weeklyActivePct;
  const demand = 0.40 * Math.min(yoyArrGrowth / 3, 1) + 0.35 * Math.min(customers / 100, 1) + 0.25 * organicPct;
  const efficiency = 0.35 * grossMargin + 0.35 * Math.max(1 - burnMultiple / 5, 0) + 0.30 * Math.max(1 - cacPaybackMonths / 24, 0);

  const weights: Record<string, { s: number; d: number; e: number }> = {
    nascent: { s: 0.50, d: 0.30, e: 0.20 },
    developing: { s: 0.30, d: 0.45, e: 0.25 },
    strong: { s: 0.25, d: 0.35, e: 0.40 },
    extreme: { s: 0.25, d: 0.35, e: 0.40 },
  };
  const w = weights[stage] || weights.nascent;
  const score = w.s * satisfaction + w.d * demand + w.e * efficiency;

  let rating: string, interpretation: string;
  if (score >= 0.75) { rating = "Extreme"; interpretation = "Repeatable, efficient growth; ready for multi-product expansion."; }
  else if (score >= 0.50) { rating = "Strong"; interpretation = "Demand floodgates opening; focus on efficiency and unit economics."; }
  else if (score >= 0.25) { rating = "Developing"; interpretation = "Lite PMF; focus on demand generation and maintaining satisfaction."; }
  else { rating = "Nascent"; interpretation = "Early signal only; iterate on persona, problem, promise, product."; }

  return { score, rating, interpretation, subScores: { satisfaction, demand, efficiency } };
}

// ============================================================
// SIMULATION ENGINE
// ============================================================

function randomUniform(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function randomInt(min: number, max: number): number {
  return Math.floor(randomUniform(min, max + 1));
}

function percentile(arr: number[], p: number): number {
  const sorted = [...arr].sort((a, b) => a - b);
  const idx = Math.floor(p * sorted.length);
  return sorted[Math.min(idx, sorted.length - 1)];
}

function stdDev(arr: number[]): number {
  const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
  const sq = arr.map(x => (x - mean) ** 2);
  return Math.sqrt(sq.reduce((a, b) => a + b, 0) / arr.length);
}

export function runSimulation(fitType: FitType, baseInputs: BMFInputs | CBFInputs | PCFInputs | PMFInputs, iterations = 500): SimulationResult {
  const scores: number[] = [];

  for (let i = 0; i < iterations; i++) {
    let score: number;
    if (fitType === "bmf") {
      const inp = baseInputs as BMFInputs;
      const varied: BMFInputs = {
        arpu: inp.arpu * randomUniform(0.5, 1.5),
        totalCustomers: Math.round(inp.totalCustomers * randomUniform(0.5, 2.0)),
        capturePct: Math.min(1, Math.max(0.01, inp.capturePct * randomUniform(0.5, 1.5))),
        numExpansions: Math.max(0, inp.numExpansions + randomInt(-1, 1)),
        networkEffects: inp.networkEffects,
      };
      score = calculateBMF(varied).score;
    } else if (fitType === "cbf") {
      const inp = baseInputs as CBFInputs;
      const varied: CBFInputs = {
        arpu: inp.arpu * randomUniform(0.5, 1.5),
        cac: Math.max(1, inp.cac * randomUniform(0.5, 2.0)),
        cacPaybackMonths: Math.max(1, inp.cacPaybackMonths * randomUniform(0.5, 1.5)),
        channelType: inp.channelType,
      };
      score = calculateCBF(varied).score;
    } else if (fitType === "pcf") {
      const inp = baseInputs as PCFInputs;
      const varied: PCFInputs = {
        topChannelPct: Math.min(1, Math.max(0, inp.topChannelPct + randomUniform(-0.15, 0.15))),
        timeToValueScore: Math.min(1, Math.max(0, inp.timeToValueScore + randomUniform(-0.2, 0.2))),
        valuePropBreadth: Math.min(1, Math.max(0, inp.valuePropBreadth + randomUniform(-0.2, 0.2))),
        channelRuleCompliance: Math.min(1, Math.max(0, inp.channelRuleCompliance + randomUniform(-0.15, 0.15))),
        channelGrowthRate: Math.max(0, inp.channelGrowthRate + randomUniform(-0.05, 0.05)),
        channelCacTrend: Math.min(1, Math.max(-1, inp.channelCacTrend + randomUniform(-0.3, 0.3))),
      };
      score = calculatePCF(varied).score;
    } else {
      const inp = baseInputs as PMFInputs;
      const varied: PMFInputs = {
        retentionRate: Math.min(1, Math.max(0, inp.retentionRate + randomUniform(-0.15, 0.15))),
        nps: Math.min(100, Math.max(-100, inp.nps + randomInt(-20, 20))),
        weeklyActivePct: Math.min(1, Math.max(0, inp.weeklyActivePct + randomUniform(-0.15, 0.15))),
        yoyArrGrowth: Math.max(0, inp.yoyArrGrowth * randomUniform(0.5, 1.5)),
        customers: Math.max(1, Math.round(inp.customers * randomUniform(0.5, 2.0))),
        organicPct: Math.min(1, Math.max(0, inp.organicPct + randomUniform(-0.15, 0.15))),
        grossMargin: Math.min(1, Math.max(0, inp.grossMargin + randomUniform(-0.1, 0.1))),
        burnMultiple: Math.max(0, inp.burnMultiple * randomUniform(0.5, 1.5)),
        cacPaybackMonths: Math.max(1, inp.cacPaybackMonths * randomUniform(0.5, 1.5)),
        stage: inp.stage,
      };
      score = calculatePMF(varied).score;
    }
    scores.push(score);
  }

  const mean = scores.reduce((a, b) => a + b, 0) / scores.length;

  // Sensitivity analysis
  const sensitivity = computeSensitivity(fitType, baseInputs);

  return {
    scores,
    mean,
    std: stdDev(scores),
    min: Math.min(...scores),
    max: Math.max(...scores),
    p5: percentile(scores, 0.05),
    p95: percentile(scores, 0.95),
    sensitivity,
  };
}

function computeSensitivity(fitType: FitType, baseInputs: any): { param: string; impact: number }[] {
  const results: { param: string; impact: number }[] = [];
  const baseScore = fitType === "bmf" ? calculateBMF(baseInputs).score
    : fitType === "cbf" ? calculateCBF(baseInputs).score
    : fitType === "pcf" ? calculatePCF(baseInputs).score
    : calculatePMF(baseInputs).score;

  const numericKeys = Object.keys(baseInputs).filter(k => typeof baseInputs[k] === "number");

  for (const key of numericKeys) {
    const low = { ...baseInputs, [key]: baseInputs[key] * 0.5 };
    const high = { ...baseInputs, [key]: baseInputs[key] * 1.5 };
    // Clamp 0-1 fields
    if (baseInputs[key] <= 1 && baseInputs[key] >= 0) {
      low[key] = Math.max(0, baseInputs[key] - 0.2);
      high[key] = Math.min(1, baseInputs[key] + 0.2);
    }
    const lowScore = fitType === "bmf" ? calculateBMF(low).score
      : fitType === "cbf" ? calculateCBF(low).score
      : fitType === "pcf" ? calculatePCF(low).score
      : calculatePMF(low).score;
    const highScore = fitType === "bmf" ? calculateBMF(high).score
      : fitType === "cbf" ? calculateCBF(high).score
      : fitType === "pcf" ? calculatePCF(high).score
      : calculatePMF(high).score;
    results.push({ param: key, impact: Math.abs(highScore - lowScore) });
  }

  return results.sort((a, b) => b.impact - a.impact);
}

// ============================================================
// KNOWLEDGE AUTO-DETECTION
// ============================================================

const entityKeywords: [KnowledgeEntity, string[]][] = [
  ["Market", ["total_customers", "capture", "market", "expansions", "yoy_arr_growth"]],
  ["Customer", ["arpu", "retention", "nps", "customers", "weekly_active", "organic", "satisfaction"]],
  ["Product", ["time_to_value", "value_prop", "channel_rule", "product"]],
  ["GTM", ["channel", "cac", "payback", "virality", "paid", "outbound", "content_inbound", "top_channel"]],
  ["Business", ["gross_margin", "burn_multiple", "network_effects", "revenue", "stage"]],
];

export function detectKnowledgeEntity(paramName: string): KnowledgeEntity {
  const lower = paramName.toLowerCase();
  for (const [entity, keywords] of entityKeywords) {
    if (keywords.some(kw => lower.includes(kw))) return entity;
  }
  return "Business";
}

export function generateKnowledgeChunk(fitType: FitType, paramName: string, oldValue: any, newValue: any, result: FitResult): string {
  const fitNames: Record<FitType, string> = { bmf: "Business-Market Fit", cbf: "Channel-Model Fit", pcf: "Product-Channel Fit", pmf: "Product-Market Fit" };
  const now = new Date().toISOString().split("T")[0];

  let chunk = `[${now}] ${fitNames[fitType]} Update\n\n`;
  chunk += `Parameter "${paramName}" changed from ${oldValue} to ${newValue}.\n\n`;
  chunk += `Current ${fitType.toUpperCase()} Score: ${(result.score * 100).toFixed(1)}% — Rating: ${result.rating}\n`;
  chunk += `Interpretation: ${result.interpretation}\n\n`;
  chunk += `Sub-scores:\n`;
  for (const [k, v] of Object.entries(result.subScores)) {
    chunk += `  • ${k}: ${(v * 100).toFixed(1)}%\n`;
  }
  chunk += `\nInsight: Changing ${paramName} from ${oldValue} to ${newValue} `;
  const scoreDelta = result.score;
  if (scoreDelta >= 0.75) chunk += `maintains a strong position. The startup's ${fitType.toUpperCase()} is well-calibrated for growth.`;
  else if (scoreDelta >= 0.5) chunk += `keeps the score above threshold. Consider optimizing adjacent parameters to push into the strong zone.`;
  else chunk += `indicates room for improvement. Focus on the weakest sub-score to raise overall fit.`;

  return chunk.slice(0, 2000);
}

export function addKnowledgeToSlot(knowledge: KnowledgeEntityData[], entity: KnowledgeEntity, chunk: string, source: string): KnowledgeEntityData[] {
  const updated = knowledge.map(k => ({ ...k, slots: [...k.slots] }));
  const entityData = updated.find(k => k.entity === entity);
  if (!entityData) return updated;

  const emptyIdx = entityData.slots.findIndex(s => s === null);
  const slotIdx = emptyIdx >= 0 ? emptyIdx : 0; // Replace oldest if full (slot 0)

  // If full, shift slots down
  if (emptyIdx < 0) {
    entityData.slots[0] = entityData.slots[1];
    entityData.slots[1] = entityData.slots[2];
    entityData.slots[2] = entityData.slots[3];
    entityData.slots[3] = null;
  }

  const targetIdx = emptyIdx >= 0 ? emptyIdx : 3;
  entityData.slots[targetIdx] = {
    id: Date.now(),
    content: chunk,
    updatedAt: new Date().toISOString(),
    source,
  };

  return updated;
}

// ============================================================
// GAMIFICATION
// ============================================================

export const LEVEL_THRESHOLDS = [0, 100, 300, 600, 1000, 1500, 2200, 3000, 4000, 5500, 7500];
export const LEVEL_TITLES = ["Dreamer", "Explorer", "Builder", "Founder", "Visionary", "Strategist", "Disruptor", "Scaler", "Unicorn Hunter", "Legend", "Titan"];

export function getLevel(xp: number): number {
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_THRESHOLDS[i]) return i + 1;
  }
  return 1;
}

export function getLevelTitle(level: number): string {
  return LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];
}

export function getXpToNextLevel(xp: number): { current: number; next: number; progress: number } {
  const level = getLevel(xp);
  const current = LEVEL_THRESHOLDS[level - 1] || 0;
  const next = LEVEL_THRESHOLDS[level] || current + 1000;
  const progress = (xp - current) / (next - current);
  return { current, next, progress: Math.min(1, progress) };
}

export function getCustomerArchetype(arpu: number): CustomerArchetype {
  if (arpu < 20) return "Flies";
  if (arpu < 500) return "Mice";
  if (arpu < 5000) return "Rabbits";
  if (arpu < 50000) return "Moose";
  return "Elephants";
}

export function getStartupTier(arr: number): StartupTier {
  if (arr >= 10_000_000) return "Unicorn";
  if (arr >= 1_000_000) return "Pegasus";
  if (arr >= 100_000) return "Centaur";
  return "Pony";
}

export function getCompositeScore(state: AppState): number {
  const scores = [state.bmfResult?.score, state.cbfResult?.score, state.pcfResult?.score, state.pmfResult?.score].filter(s => s != null) as number[];
  if (scores.length === 0) return 0;
  return scores.reduce((a, b) => a + b, 0) / scores.length;
}

export function checkAndAwardBadges(state: AppState): AppState {
  const updated = { ...state, badges: state.badges.map(b => ({ ...b })) };
  const now = new Date().toISOString();

  function award(id: string) {
    const badge = updated.badges.find(b => b.id === id);
    if (badge && !badge.earned) {
      badge.earned = true;
      badge.earnedAt = now;
      updated.xp += 50;
    }
  }

  // Activity badges
  if (updated.bmfResult || updated.cbfResult || updated.pcfResult || updated.pmfResult) award("first_steps");
  if (updated.totalSimulations > 0) award("first_sim");
  if (updated.streak >= 3) award("streak_3");
  if (updated.streak >= 7) award("streak_7");

  const allScores = [updated.bmfResult?.score, updated.cbfResult?.score, updated.pcfResult?.score, updated.pmfResult?.score];
  if (allScores.every(s => s != null && s >= 0.5)) award("all_fits");

  // Knowledge guru
  const allFilled = updated.knowledge.every(e => e.slots.every(s => s !== null));
  if (allFilled) award("knowledge_guru");

  // Archetype badges
  const arpu = updated.bmfInputs.arpu;
  const arch = getCustomerArchetype(arpu);
  award(`arch_${arch.toLowerCase()}`);

  // Tier badges
  const arr = arpu * updated.bmfInputs.totalCustomers * updated.bmfInputs.capturePct;
  const tier = getStartupTier(arr);
  award(`tier_${tier.toLowerCase()}`);

  // Fit mastery badges
  for (const [fit, result] of [["bmf", updated.bmfResult], ["cbf", updated.cbfResult], ["pcf", updated.pcfResult], ["pmf", updated.pmfResult]] as [string, FitResult | null][]) {
    if (!result) continue;
    if (result.score >= 0.30) award(`${fit}_bronze`);
    if (result.score >= 0.55) award(`${fit}_silver`);
    if (result.score >= 0.75) award(`${fit}_gold`);
    if (result.score >= 0.90) award(`${fit}_platinum`);
  }

  updated.level = getLevel(updated.xp);
  return updated;
}

// ============================================================
// PERSISTENCE
// ============================================================

const STORAGE_KEY = "four_fits_app_state";

export async function saveState(state: AppState): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn("Failed to save state", e);
  }
}

export async function loadState(): Promise<AppState | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn("Failed to load state", e);
  }
  return null;
}
