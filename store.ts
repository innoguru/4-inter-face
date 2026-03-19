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
  // PumaClaw
  soul: StartupSoul;
  agentRuns: AgentRun[];
  revenueTarget: RevenueTarget;
  integrations: Integration[];
  skills: StartupSkill[];
  computation: ComputationTracker;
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
  // PumaClaw
  soul: initialSoul(),
  agentRuns: [],
  revenueTarget: initialRevenueTarget(),
  integrations: initialIntegrations(),
  skills: initialSkills(),
  computation: initialComputation(),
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
// PUMACLAW: STARTUP COMPUTATION PLATFORM
// ============================================================

// --- Soul System ---

export interface StartupSoul {
  mission: string;
  vision: string;
  values: string[];
  targetCustomer: string;
  tone: "bold" | "friendly" | "professional" | "technical";
  positioning: string;
  uniqueInsight: string;
}

// --- Agent System ---

export type AgentType = "problem" | "customer" | "market" | "product" | "gtm" | "business";

export interface AgentStep {
  id: string;
  label: string;
  status: "pending" | "running" | "completed" | "failed";
  output?: string;
  hoursUsed: number;
  completedAt?: string;
}

export interface AgentRun {
  id: string;
  agentType: AgentType;
  title: string;
  steps: AgentStep[];
  ceoReadout?: string;
  startedAt: string;
  completedAt?: string;
  status: "pending" | "running" | "completed";
  xpEarned: number;
}

// --- Revenue Tracking ---

export interface RevenueEntry {
  date: string;
  amountEur: number;
  source: string;
  dealId?: string;
}

export interface RevenueTarget {
  targetEur: number;
  daysTarget: number;
  startDate: string;
  entries: RevenueEntry[];
  currentTotal: number;
}

// --- Integrations ---

export type IntegrationId = "manus" | "apollo" | "pipedrive";

export interface Integration {
  id: IntegrationId;
  name: string;
  description: string;
  icon: string;
  connected: boolean;
  config: Record<string, string>;
  lastSyncAt?: string;
}

// --- Skills Library ---

export type SkillCategory = "research" | "outreach" | "proposal" | "product" | "finance";

export interface StartupSkill {
  id: string;
  name: string;
  description: string;
  category: SkillCategory;
  template: string;
  requiredIntegrations: IntegrationId[];
  estimatedHours: number;
  used: boolean;
  usedAt?: string;
}

// --- Computation Tracker ---

export interface ComputationTracker {
  totalHours: number;
  hoursUsed: number;
  breakdown: Record<AgentType, number>;
  startedAt?: string;
  phase: "not_started" | "onboarding" | "computing" | "completed";
  founderAnswers: {
    problem: string;
    customer: string;
    revenue: string;
  };
}

// --- PumaClaw Defaults ---

export function initialSoul(): StartupSoul {
  return {
    mission: "Help founders launch revenue-generating startups without wasted effort",
    vision: "Become the default startup OS for first-time founders",
    values: ["Speed", "Simplicity", "Revenue First"],
    targetCustomer: "First-time founders building B2B products",
    tone: "bold",
    positioning: "The only startup framework that computes your launch in 100 hours",
    uniqueInsight: "Founders waste 90% of time on strategy, not execution",
  };
}

export function initialRevenueTarget(): RevenueTarget {
  return {
    targetEur: 10000,
    daysTarget: 15,
    startDate: new Date().toISOString().split("T")[0],
    entries: [],
    currentTotal: 0,
  };
}

export function initialIntegrations(): Integration[] {
  return [
    {
      id: "manus",
      name: "Manus Coding",
      description: "AI-powered coding assistant for product building and MVP generation",
      icon: "💻",
      connected: false,
      config: { endpoint: "", projectId: "" },
    },
    {
      id: "apollo",
      name: "Apollo.io",
      description: "Lead prospecting, sales intelligence, and outreach automation",
      icon: "🎯",
      connected: false,
      config: { apiKey: "", organizationId: "" },
    },
    {
      id: "pipedrive",
      name: "Pipedrive CRM",
      description: "Deal pipeline management and relationship tracking",
      icon: "📊",
      connected: false,
      config: { apiKey: "", companyDomain: "" },
    },
  ];
}

export function initialSkills(): StartupSkill[] {
  return [
    { id: "S01", name: "Market Research Report", description: "Deep-dive market sizing and competitive landscape analysis", category: "research", template: "Research the market for [startup]. Identify TAM, SAM, SOM, key competitors, and market timing signals.", requiredIntegrations: [], estimatedHours: 4, used: false },
    { id: "S02", name: "Customer Interview Script", description: "Structured discovery interview for ICP validation", category: "research", template: "Create a 10-question customer interview script for [targetCustomer] to validate [problem].", requiredIntegrations: [], estimatedHours: 2, used: false },
    { id: "S03", name: "ICP Deep Dive", description: "Identify highest-readiness sub-segment using Apollo data", category: "research", template: "Using Apollo.io, identify the top 100 prospects matching [ICP] in [market]. Filter by company size, tech stack, and buying signals.", requiredIntegrations: ["apollo"], estimatedHours: 3, used: false },
    { id: "S04", name: "Cold Outreach Sequence", description: "3-touch email + LinkedIn outreach sequence", category: "outreach", template: "Write a 3-email cold outreach sequence for [targetCustomer] addressing [problem]. Include subject lines and personalization hooks.", requiredIntegrations: ["apollo"], estimatedHours: 3, used: false },
    { id: "S05", name: "LinkedIn Message Template", description: "Connection request + follow-up for founder outreach", category: "outreach", template: "Write a LinkedIn connection message and 2 follow-ups for reaching [targetCustomer] about [positioning].", requiredIntegrations: [], estimatedHours: 1, used: false },
    { id: "S06", name: "Founder Pilot Outreach Script", description: "Script for recruiting first paid pilot customers", category: "outreach", template: "Write a direct outreach script (email + call) to recruit 5 paid pilot customers at [price] for [product].", requiredIntegrations: [], estimatedHours: 2, used: false },
    { id: "S07", name: "Proposal Template", description: "Professional proposal for pilot or paid POC", category: "proposal", template: "Create a 2-page proposal for [startup] targeting [customer] for a [duration] pilot at [price]. Include ROI projections.", requiredIntegrations: [], estimatedHours: 3, used: false },
    { id: "S08", name: "ROI Calculator", description: "Interactive ROI model to justify purchase decision", category: "proposal", template: "Build an ROI calculator showing how [product] delivers [outcome] worth [value] to [targetCustomer].", requiredIntegrations: [], estimatedHours: 2, used: false },
    { id: "S09", name: "Pitch Deck Outline", description: "10-slide investor/customer pitch structure", category: "proposal", template: "Create a 10-slide pitch deck outline for [startup]: problem, solution, market, product, traction, team, ask.", requiredIntegrations: [], estimatedHours: 4, used: false },
    { id: "S10", name: "MVP Spec Document", description: "Technical spec for Manus to build your MVP", category: "product", template: "Write a technical spec for an MVP that solves [problem] for [targetCustomer]. Include user stories, API design, and data models. Use Manus to generate the codebase.", requiredIntegrations: ["manus"], estimatedHours: 5, used: false },
    { id: "S11", name: "Tech Stack Recommendation", description: "AI-recommended tech stack for your MVP", category: "product", template: "Recommend the optimal tech stack for [product] targeting [targetCustomer]. Consider build speed, scalability, and cost.", requiredIntegrations: ["manus"], estimatedHours: 2, used: false },
    { id: "S12", name: "Unit Economics Model", description: "LTV, CAC, payback period, and gross margin model", category: "finance", template: "Build a unit economics model for [startup] with ARPU [arpu], estimated CAC [cac], retention [retention], and gross margin [margin].", requiredIntegrations: [], estimatedHours: 3, used: false },
    { id: "S13", name: "15-Day Revenue Sprint Plan", description: "Week-by-week plan to hit €10K in 15 days", category: "finance", template: "Create a 15-day revenue sprint plan for [startup] to reach €10K. Include daily tasks, pipeline stages in Pipedrive, and go/no-go checkpoints.", requiredIntegrations: ["pipedrive"], estimatedHours: 4, used: false },
    { id: "S14", name: "Deal Stage Tracker", description: "Pipedrive pipeline configuration for early deals", category: "finance", template: "Configure a Pipedrive pipeline with stages: Prospect → Contacted → Demo → Proposal → Negotiation → Won/Lost. Set up for [startup].", requiredIntegrations: ["pipedrive"], estimatedHours: 2, used: false },
    { id: "S15", name: "Pricing Experiment Design", description: "A/B pricing test design for first 15 days", category: "finance", template: "Design 2 pricing experiments for [product]: one anchored at [price1] and one at [price2]. Include hypothesis, metrics, and success criteria.", requiredIntegrations: [], estimatedHours: 3, used: false },
  ];
}

export function initialComputation(): ComputationTracker {
  return {
    totalHours: 100,
    hoursUsed: 0,
    breakdown: { problem: 0, customer: 0, market: 0, product: 0, gtm: 0, business: 0 },
    startedAt: undefined,
    phase: "not_started",
    founderAnswers: { problem: "", customer: "", revenue: "" },
  };
}

// --- Agent Workflow Definitions ---

const AGENT_WORKFLOWS: Record<AgentType, { label: string; hoursUsed: number; output: string }[]> = {
  problem: [
    { label: "Problem statement generation", hoursUsed: 2, output: "Core problem articulated as a clear, quantifiable pain statement for the target customer." },
    { label: "Root cause analysis", hoursUsed: 2, output: "3-level root cause tree identifying systemic vs. symptomatic causes." },
    { label: "Pain point quantification", hoursUsed: 3, output: "Pain quantified: time lost, money wasted, and frequency of occurrence." },
    { label: "Competitor gap analysis", hoursUsed: 3, output: "Gap map showing where existing solutions fail and where the opportunity lies." },
    { label: "Problem validation readout", hoursUsed: 2, output: "CEO readout: problem is real, urgent, and underserved. Green light to proceed." },
  ],
  customer: [
    { label: "ICP definition", hoursUsed: 3, output: "Ideal Customer Profile defined: industry, company size, role, tech stack, buying triggers." },
    { label: "Customer segmentation", hoursUsed: 3, output: "3 customer segments ranked by readiness, pain intensity, and procurement speed." },
    { label: "Buyer persona creation", hoursUsed: 3, output: "Primary persona built with goals, fears, success metrics, and communication preferences." },
    { label: "Procurement friction analysis", hoursUsed: 3, output: "Procurement blockers identified: legal, budget, IT, and champion availability." },
    { label: "High-readiness sub-ICP identification", hoursUsed: 3, output: "Narrowed to highest-readiness sub-ICP for 15-day revenue sprint." },
  ],
  market: [
    { label: "Market size (TAM/SAM/SOM)", hoursUsed: 4, output: "TAM: €500M, SAM: €50M, SOM: €5M. Bottoms-up validated via Apollo.io data." },
    { label: "Market timing analysis", hoursUsed: 3, output: "3 tailwinds confirmed: regulatory shift, tech enablement, behaviour change." },
    { label: "Competitive landscape", hoursUsed: 4, output: "8 competitors mapped on a 2×2: price vs. completeness. White space identified." },
    { label: "Market entry strategy", hoursUsed: 4, output: "Beachhead market selected. Entry through outbound to top 50 accounts recommended." },
  ],
  product: [
    { label: "MVP feature definition", hoursUsed: 4, output: "5 must-have features scoped. 12 nice-to-haves deferred. Acceptance criteria written." },
    { label: "Manus code generation kickoff", hoursUsed: 5, output: "Manus spec submitted. Estimated 48h to working prototype with core flows." },
    { label: "Tech stack selection", hoursUsed: 3, output: "Stack: Next.js + Supabase + Stripe. Chosen for speed, cost, and founder familiarity." },
    { label: "Product roadmap", hoursUsed: 3, output: "3-sprint roadmap: Sprint 1 (MVP), Sprint 2 (feedback loop), Sprint 3 (scale hooks)." },
    { label: "Demo/prototype outline", hoursUsed: 3, output: "Demo script with 5 wow moments for sales calls. Recorded loom draft available." },
  ],
  gtm: [
    { label: "GTM Parameters & Gates", hoursUsed: 3, output: "GTM gates set: ≥3 paying pilots, €667 MRR per day, NPS ≥30." },
    { label: "Positioning", hoursUsed: 2, output: "Positioning locked: fastest way to [outcome] for [customer] without [pain]." },
    { label: "Channel Portfolio + Motion Compatibility", hoursUsed: 3, output: "Primary: Outbound via Apollo. Secondary: Content + LinkedIn. Motion: Sales-led." },
    { label: "Product Motion + Funnel Architecture", hoursUsed: 3, output: "Funnel: Cold outreach → Demo → Pilot proposal → Paid pilot → Expansion." },
    { label: "Funnel + Motion Visualization", hoursUsed: 3, output: "Visual funnel with conversion rates: 5% cold→demo, 40% demo→pilot, 70% pilot→paid." },
    { label: "Campaign Plan + Pricing Experiments", hoursUsed: 3, output: "8-week outbound campaign. Pricing: €2.5K pilot / €1.2K/mo SaaS. A/B test live." },
    { label: "Validation (Digital Twin + Fit & Validity Scores)", hoursUsed: 3, output: "PMF: 75%, PCF: 64%, CBF: 61%, BMF: 63%. Business model not yet efficient — fix pricing." },
  ],
  business: [
    { label: "Revenue model design", hoursUsed: 4, output: "Model: Paid pilot (€2.5K) → Monthly SaaS (€1.2K/mo). LTV: €14.4K, CAC: €800, Payback: 0.7mo." },
    { label: "15-day sprint planning", hoursUsed: 4, output: "Day 1-5: Outreach to 100 prospects. Day 6-10: 5 demos. Day 11-15: 3 pilots signed = €7.5K." },
    { label: "Apollo.io prospecting setup", hoursUsed: 4, output: "Apollo sequence configured: 3-touch email + LinkedIn. 100 prospects loaded and verified." },
    { label: "Pipedrive pipeline configuration", hoursUsed: 4, output: "Pipedrive pipeline live: 6 stages, automation triggers, and revenue tracking enabled." },
    { label: "€10K MRR roadmap", hoursUsed: 4, output: "Path to €10K: 4 pilots at €2.5K = €10K in 15 days. Requires 8 demos from 80 outreach contacts." },
  ],
};

export function getAgentWorkflow(agentType: AgentType): AgentStep[] {
  return AGENT_WORKFLOWS[agentType].map((step, idx) => ({
    id: `${agentType}_step_${idx}`,
    label: step.label,
    status: "pending" as const,
    output: step.output,
    hoursUsed: step.hoursUsed,
  }));
}

export function generateCEOReadout(run: AgentRun, soul: StartupSoul): string {
  const completedSteps = run.steps.filter(s => s.status === "completed");
  const agentNames: Record<AgentType, string> = {
    problem: "Problem", customer: "Customer", market: "Market",
    product: "Product", gtm: "GTM", business: "Business",
  };

  const agentName = agentNames[run.agentType];
  const toneOpeners: Record<string, string> = {
    bold: "The verdict is clear:",
    friendly: "Here's what we found:",
    professional: "Based on the analysis:",
    technical: "Data synthesis complete:",
  };
  const opener = toneOpeners[soul.tone] || "Analysis complete:";

  let readout = `**${agentName} Agent — CEO Readout**\n\n`;
  readout += `${opener}\n\n`;

  if (completedSteps.length === 0) {
    readout += `${agentName} analysis is in progress. No steps completed yet.`;
    return readout;
  }

  readout += completedSteps.map(s => `• **${s.label}**: ${s.output || "Completed."}`).join("\n\n");

  const totalHours = completedSteps.reduce((sum, s) => sum + s.hoursUsed, 0);
  readout += `\n\n---\n**Hours used:** ${totalHours}h | **Steps complete:** ${completedSteps.length}/${run.steps.length}`;

  const suggestions: Record<AgentType, string[]> = {
    problem: ["Validate with 5 customer interviews", "Run competitor gap analysis simulation", "Quantify pain in euros/hours"],
    customer: ["Build the founder outreach scripts for the £2,500 Live Pilot", "Define the highest-readiness sub-ICP", "Map procurement blockers to objection handlers"],
    market: ["Design the proposal template and ROI calculator", "Identify top 50 outreach accounts in Apollo", "Define market entry sequence"],
    product: ["Submit MVP spec to Manus for code generation", "Record demo Loom video", "Set up staging environment"],
    gtm: ["Build the exact founder outreach scripts for the pilot", "Turn this into a week-by-week operating plan", "Help define the highest-readiness sub-ICP"],
    business: ["Configure Pipedrive pipeline stages", "Launch Apollo.io outreach sequence", "Run first 15-day sprint review"],
  };

  readout += `\n\n**Suggested next steps:**\n`;
  (suggestions[run.agentType] || []).forEach((s, i) => {
    readout += `${i + 1}. ${s}\n`;
  });

  return readout;
}

export function getRevenueProgress(target: RevenueTarget): number {
  return Math.min(target.currentTotal / target.targetEur, 1);
}

export function getDaysRemaining(target: RevenueTarget): number {
  const start = new Date(target.startDate);
  const end = new Date(start.getTime() + target.daysTarget * 24 * 60 * 60 * 1000);
  const now = new Date();
  const remaining = Math.ceil((end.getTime() - now.getTime()) / (24 * 60 * 60 * 1000));
  return Math.max(0, remaining);
}

export function getDailyRunRate(target: RevenueTarget): number {
  const daysElapsed = target.daysTarget - getDaysRemaining(target);
  if (daysElapsed <= 0) return 0;
  return target.currentTotal / daysElapsed;
}

export function getRequiredDailyRate(target: RevenueTarget): number {
  const daysLeft = getDaysRemaining(target);
  if (daysLeft <= 0) return 0;
  const remaining = target.targetEur - target.currentTotal;
  return remaining / daysLeft;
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
