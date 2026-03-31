import React, { useRef, useEffect } from "react";
import { ScrollView, Text, View, StyleSheet, Animated } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";

// ─── Types ───────────────────────────────────────────────────────────────────

type AgentStatus = "active" | "complete" | "queued";
type ArtifactStatus = "done" | "generating" | "pending";
type IntegrationStatus = "connected" | "configuring" | "error";

interface Agent {
  id: string;
  emoji: string;
  name: string;
  subtitle: string;
  status: AgentStatus;
  progress: number;
  color: string;
  lastAction: string;
  iterationCount: number;
}

interface Artifact {
  emoji: string;
  name: string;
  status: ArtifactStatus;
  wordCount?: number;
  generatedAt?: string;
}

interface RevenueMilestone {
  day: number;
  label: string;
  target: number;
  reached: boolean;
  current: boolean;
}

interface Integration {
  emoji: string;
  name: string;
  status: IntegrationStatus;
  detail: string;
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const AGENTS: Agent[] = [
  {
    id: "deep-learning",
    emoji: "🧠",
    name: "Deep Learning Agent",
    subtitle: "Active inference · market signals",
    status: "active",
    progress: 0.87,
    color: "#6C5CE7",
    lastAction: "Processed 1,204 market signals",
    iterationCount: 47,
  },
  {
    id: "gtm-artifact",
    emoji: "📄",
    name: "GTM Artifact Agent",
    subtitle: "Generating go-to-market documents",
    status: "active",
    progress: 0.62,
    color: "#00D2D3",
    lastAction: "Drafted ICP v3 — 98% confidence",
    iterationCount: 23,
  },
  {
    id: "codex",
    emoji: "⚡",
    name: "Codex Agent",
    subtitle: "Coding product integrations",
    status: "complete",
    progress: 1.0,
    color: "#00B894",
    lastAction: "Apollo webhook deployed",
    iterationCount: 12,
  },
  {
    id: "apollo",
    emoji: "🎯",
    name: "Apollo.io Agent",
    subtitle: "Setting up outreach workspace",
    status: "active",
    progress: 0.44,
    color: "#FDCB6E",
    lastAction: "Importing 3,400 ICP-matched contacts",
    iterationCount: 8,
  },
  {
    id: "evolution",
    emoji: "🔄",
    name: "Evolution Agent",
    subtitle: "Self-improving based on outcomes",
    status: "queued",
    progress: 0.0,
    color: "#FF6B6B",
    lastAction: "Awaiting first conversion signal",
    iterationCount: 0,
  },
];

const ARTIFACTS: Artifact[] = [
  { emoji: "👤", name: "Ideal Customer Profile (ICP)", status: "done", wordCount: 2840, generatedAt: "2h ago" },
  { emoji: "📊", name: "Pitch Deck (12 slides)", status: "done", wordCount: 1200, generatedAt: "3h ago" },
  { emoji: "✉️", name: "Cold Email Sequence (5 steps)", status: "done", wordCount: 950, generatedAt: "4h ago" },
  { emoji: "🗺️", name: "GTM Playbook", status: "generating" },
  { emoji: "💬", name: "LinkedIn Outreach Templates", status: "pending" },
  { emoji: "📈", name: "Pricing Strategy Doc", status: "pending" },
  { emoji: "🔧", name: "Apollo.io Workspace Config", status: "done", wordCount: 420, generatedAt: "1h ago" },
  { emoji: "📣", name: "Sales Call Script v1", status: "pending" },
];

const REVENUE_MILESTONES: RevenueMilestone[] = [
  { day: 1,  label: "D1",  target: 0,     reached: true,  current: false },
  { day: 3,  label: "D3",  target: 500,   reached: true,  current: false },
  { day: 5,  label: "D5",  target: 1500,  reached: true,  current: false },
  { day: 7,  label: "D7",  target: 3000,  reached: false, current: true  },
  { day: 10, label: "D10", target: 6000,  reached: false, current: false },
  { day: 12, label: "D12", target: 8000,  reached: false, current: false },
  { day: 15, label: "D15", target: 10000, reached: false, current: false },
];

const INTEGRATIONS: Integration[] = [
  { emoji: "⚡", name: "Codex / GPT-4o", status: "connected",   detail: "12 functions deployed" },
  { emoji: "🎯", name: "Apollo.io",       status: "configuring", detail: "3,400 contacts syncing" },
];

const CURRENT_REVENUE = 2950;
const TARGET_REVENUE  = 10000;
const DAYS_LEFT       = 8;

// ─── Sub-components ───────────────────────────────────────────────────────────

function AgentCard({ agent, pulseAnim }: { agent: Agent; pulseAnim: Animated.Value }) {
  const colors = useColors();

  const statusLabel = agent.status === "active" ? "Active" : agent.status === "complete" ? "Done ✓" : "Queued";
  const statusColor = agent.status === "active" ? colors.primary : agent.status === "complete" ? "#00B894" : colors.muted;

  const progressPct = Math.round(agent.progress * 100);

  return (
    <View style={[styles.agentCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.agentCardHeader}>
        <View style={[styles.agentBadge, { backgroundColor: agent.color + "20" }]}>
          <Text style={styles.agentEmoji}>{agent.emoji}</Text>
        </View>
        <View style={styles.agentInfo}>
          <Text style={[styles.agentName, { color: colors.foreground }]}>{agent.name}</Text>
          <Text style={[styles.agentSubtitle, { color: colors.muted }]}>{agent.subtitle}</Text>
          <Text style={[styles.agentLastAction, { color: colors.muted }]} numberOfLines={1}>
            → {agent.lastAction}
          </Text>
        </View>
        <View style={styles.agentStatusCol}>
          <Animated.View
            style={[
              styles.statusDot,
              { backgroundColor: statusColor, opacity: agent.status === "active" ? pulseAnim : 1 },
            ]}
          />
          <Text style={[styles.statusChip, { color: statusColor }]}>{statusLabel}</Text>
          {agent.iterationCount > 0 && (
            <Text style={[styles.iterationCount, { color: colors.muted }]}>{agent.iterationCount} cycles</Text>
          )}
        </View>
      </View>
      <View style={[styles.barBg, { backgroundColor: colors.border }]}>
        <View style={[styles.barFill, { width: `${progressPct}%` as any, backgroundColor: agent.color }]} />
      </View>
      <Text style={[styles.progressPct, { color: colors.muted }]}>{progressPct}% complete</Text>
    </View>
  );
}

function ArtifactRow({ artifact }: { artifact: Artifact }) {
  const colors = useColors();
  const chipColor =
    artifact.status === "done"
      ? "#00B894"
      : artifact.status === "generating"
      ? "#FDCB6E"
      : colors.muted;
  const chipLabel =
    artifact.status === "done" ? "Done ✓" : artifact.status === "generating" ? "Generating…" : "Pending";

  return (
    <View style={[styles.artifactRow, { borderBottomColor: colors.border }]}>
      <Text style={styles.artifactEmoji}>{artifact.emoji}</Text>
      <View style={styles.artifactInfo}>
        <Text style={[styles.artifactName, { color: colors.foreground }]}>{artifact.name}</Text>
        {artifact.status === "done" && (
          <Text style={[styles.artifactMeta, { color: colors.muted }]}>
            {artifact.wordCount?.toLocaleString()} words · {artifact.generatedAt}
          </Text>
        )}
      </View>
      <View style={[styles.artifactChip, { backgroundColor: chipColor + "20" }]}>
        <Text style={[styles.artifactChipText, { color: chipColor }]}>{chipLabel}</Text>
      </View>
    </View>
  );
}

function RevenueBar() {
  const colors = useColors();

  return (
    <View>
      <View style={styles.milestoneRow}>
        {REVENUE_MILESTONES.map((m, i) => (
          <View key={m.day} style={styles.milestoneItem}>
            <View
              style={[
                styles.milestoneNode,
                {
                  backgroundColor: m.reached
                    ? "#00B894"
                    : m.current
                    ? "#FDCB6E"
                    : colors.border,
                  borderColor: m.current ? "#FDCB6E" : "transparent",
                  borderWidth: m.current ? 2 : 0,
                },
              ]}
            />
            {i < REVENUE_MILESTONES.length - 1 && (
              <View
                style={[
                  styles.milestoneLine,
                  { backgroundColor: m.reached ? "#00B894" : colors.border },
                ]}
              />
            )}
          </View>
        ))}
      </View>
      <View style={styles.milestoneLabelRow}>
        {REVENUE_MILESTONES.map((m) => (
          <View key={m.day} style={styles.milestoneLabelItem}>
            <Text
              style={[
                styles.milestoneLabel,
                { color: m.current ? "#FDCB6E" : m.reached ? "#00B894" : colors.muted },
              ]}
            >
              {m.label}
            </Text>
            <Text style={[styles.milestoneTarget, { color: colors.muted }]}>
              {m.target >= 1000 ? `€${(m.target / 1000).toFixed(0)}K` : m.target === 0 ? "€0" : `€${m.target}`}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function IntegrationTile({ integration }: { integration: Integration }) {
  const colors = useColors();
  const dotColor =
    integration.status === "connected" ? "#00B894" : integration.status === "configuring" ? "#FDCB6E" : "#FF6B6B";
  const statusLabel =
    integration.status === "connected" ? "Connected" : integration.status === "configuring" ? "Configuring" : "Error";

  return (
    <View style={[styles.integrationTile, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={styles.integrationEmoji}>{integration.emoji}</Text>
      <Text style={[styles.integrationName, { color: colors.foreground }]}>{integration.name}</Text>
      <View style={styles.integrationStatusRow}>
        <View style={[styles.integrationDot, { backgroundColor: dotColor }]} />
        <Text style={[styles.integrationStatusText, { color: dotColor }]}>{statusLabel}</Text>
      </View>
      <Text style={[styles.integrationDetail, { color: colors.muted }]}>{integration.detail}</Text>
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function PumaDocScreen() {
  const colors = useColors();

  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 0.3, duration: 700, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1.0, duration: 700, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  const revenueProgress = CURRENT_REVENUE / TARGET_REVENUE;
  const artifactsDone = ARTIFACTS.filter((a) => a.status === "done").length;
  const sprintProgress = artifactsDone / ARTIFACTS.length;

  return (
    <ScreenContainer className="px-4 pt-2">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>

        {/* ── Page Header ── */}
        <View style={styles.pageHeader}>
          <Text style={[styles.pageTitle, { color: colors.foreground }]}>PumaDoc 🚀</Text>
          <Text style={[styles.pageSubtitle, { color: colors.muted }]}>
            AI-Powered GTM in 24h · €10K in 15 Days
          </Text>
        </View>

        {/* ── Hero Revenue Card ── */}
        <View style={[styles.heroCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.heroTop}>
            <View>
              <Text style={[styles.heroRevenue, { color: "#00B894" }]}>
                €{CURRENT_REVENUE.toLocaleString()}
              </Text>
              <Text style={[styles.heroSubtext, { color: colors.muted }]}>
                of €{TARGET_REVENUE.toLocaleString()} target · Day 7 of 15
              </Text>
            </View>
            <View style={[styles.countdownBadge, { backgroundColor: "#FDCB6E20" }]}>
              <Text style={[styles.countdownText, { color: "#FDCB6E" }]}>⏱ {DAYS_LEFT}d left</Text>
            </View>
          </View>
          <View style={[styles.barBg, { backgroundColor: colors.border, marginTop: 12 }]}>
            <View
              style={[
                styles.barFill,
                { width: `${Math.round(revenueProgress * 100)}%` as any, backgroundColor: "#00B894" },
              ]}
            />
          </View>
          <View style={styles.heroBarLabels}>
            <Text style={[styles.heroBarLabel, { color: colors.muted }]}>€0</Text>
            <Text style={[styles.heroBarLabel, { color: "#00B894", fontWeight: "700" }]}>
              {Math.round(revenueProgress * 100)}% to goal
            </Text>
            <Text style={[styles.heroBarLabel, { color: colors.muted }]}>€10K</Text>
          </View>
        </View>

        {/* ── Agent Pipeline ── */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Agent Pipeline</Text>
        <Text style={[styles.sectionSubtitle, { color: colors.muted }]}>
          5 self-evolving agents · active inference loop
        </Text>
        {AGENTS.map((agent) => (
          <AgentCard key={agent.id} agent={agent} pulseAnim={pulseAnim} />
        ))}

        {/* ── 24h Artifact Sprint ── */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>24h Artifact Sprint</Text>
        <View style={[styles.sprintCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.sprintHeader}>
            <Text style={[styles.sprintLabel, { color: colors.foreground }]}>
              {artifactsDone} of {ARTIFACTS.length} artifacts complete
            </Text>
            <View style={[styles.sprintBadge, { backgroundColor: "#FDCB6E20" }]}>
              <Text style={[styles.sprintBadgeText, { color: "#FDCB6E" }]}>18h elapsed</Text>
            </View>
          </View>
          <View style={[styles.barBg, { backgroundColor: colors.border, marginTop: 10 }]}>
            <View
              style={[
                styles.barFill,
                { width: `${Math.round(sprintProgress * 100)}%` as any, backgroundColor: "#00D2D3" },
              ]}
            />
          </View>
          <Text style={[styles.sprintPct, { color: colors.muted }]}>
            {Math.round(sprintProgress * 100)}% of sprint complete · 6h remaining
          </Text>
        </View>

        {/* ── Revenue Timeline ── */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Revenue Timeline — 15 Days</Text>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <RevenueBar />
          <View style={[styles.statRow, { marginTop: 16 }]}>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.foreground }]}>€0</Text>
              <Text style={[styles.statLabel, { color: colors.muted }]}>Started</Text>
            </View>
            <View style={[styles.statItem, styles.statItemCenter]}>
              <Text style={[styles.statValue, { color: "#FDCB6E" }]}>€2,950</Text>
              <Text style={[styles.statLabel, { color: colors.muted }]}>Today</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: "#00B894" }]}>€10K</Text>
              <Text style={[styles.statLabel, { color: colors.muted }]}>Goal</Text>
            </View>
          </View>
        </View>

        {/* ── Generated Artifacts ── */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Generated Artifacts</Text>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, paddingHorizontal: 0 }]}>
          {ARTIFACTS.map((artifact, i) => (
            <ArtifactRow key={i} artifact={artifact} />
          ))}
        </View>

        {/* ── Integrations ── */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Integrations</Text>
        <View style={styles.integrationRow}>
          {INTEGRATIONS.map((integration) => (
            <IntegrationTile key={integration.name} integration={integration} />
          ))}
        </View>

      </ScrollView>
    </ScreenContainer>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // Page header
  pageHeader: {
    marginBottom: 16,
    paddingTop: 8,
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  pageSubtitle: {
    fontSize: 13,
    fontWeight: "500",
    marginTop: 2,
  },

  // Section headers
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginTop: 24,
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 12,
    fontWeight: "500",
    marginBottom: 12,
  },

  // Generic card
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginTop: 8,
  },

  // Progress bars (reused from fit-card pattern)
  barBg: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  barFill: {
    height: 8,
    borderRadius: 4,
  },

  // Hero card
  heroCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 4,
  },
  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  heroRevenue: {
    fontSize: 36,
    fontWeight: "800",
    letterSpacing: -1,
  },
  heroSubtext: {
    fontSize: 13,
    fontWeight: "500",
    marginTop: 2,
  },
  countdownBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  countdownText: {
    fontSize: 12,
    fontWeight: "700",
  },
  heroBarLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },
  heroBarLabel: {
    fontSize: 11,
    fontWeight: "600",
  },

  // Agent card
  agentCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    marginBottom: 10,
  },
  agentCardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  agentBadge: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  agentEmoji: {
    fontSize: 20,
  },
  agentInfo: {
    flex: 1,
  },
  agentName: {
    fontSize: 13,
    fontWeight: "700",
  },
  agentSubtitle: {
    fontSize: 11,
    fontWeight: "500",
    marginTop: 1,
  },
  agentLastAction: {
    fontSize: 11,
    marginTop: 3,
    fontStyle: "italic",
  },
  agentStatusCol: {
    alignItems: "flex-end",
    minWidth: 60,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: 3,
  },
  statusChip: {
    fontSize: 11,
    fontWeight: "700",
  },
  iterationCount: {
    fontSize: 10,
    marginTop: 2,
  },
  progressPct: {
    fontSize: 10,
    fontWeight: "600",
    marginTop: 4,
    textAlign: "right",
  },

  // Sprint card
  sprintCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginTop: 8,
  },
  sprintHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sprintLabel: {
    fontSize: 13,
    fontWeight: "700",
  },
  sprintBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  sprintBadgeText: {
    fontSize: 11,
    fontWeight: "700",
  },
  sprintPct: {
    fontSize: 11,
    fontWeight: "500",
    marginTop: 6,
  },

  // Revenue milestone bar
  milestoneRow: {
    flexDirection: "row",
    alignItems: "center",
    height: 20,
  },
  milestoneItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  milestoneNode: {
    width: 14,
    height: 14,
    borderRadius: 7,
    zIndex: 1,
  },
  milestoneLine: {
    flex: 1,
    height: 3,
    marginHorizontal: -1,
  },
  milestoneLabelRow: {
    flexDirection: "row",
    marginTop: 6,
  },
  milestoneLabelItem: {
    flex: 1,
    alignItems: "center",
  },
  milestoneLabel: {
    fontSize: 10,
    fontWeight: "700",
  },
  milestoneTarget: {
    fontSize: 9,
    fontWeight: "500",
    marginTop: 1,
  },

  // Stat row
  statRow: {
    flexDirection: "row",
  },
  statItem: {
    flex: 1,
    alignItems: "flex-start",
  },
  statItemCenter: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 16,
    fontWeight: "800",
  },
  statLabel: {
    fontSize: 11,
    fontWeight: "500",
    marginTop: 1,
  },

  // Artifact rows
  artifactRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  artifactEmoji: {
    fontSize: 18,
    marginRight: 10,
    width: 24,
    textAlign: "center",
  },
  artifactInfo: {
    flex: 1,
    marginRight: 8,
  },
  artifactName: {
    fontSize: 13,
    fontWeight: "600",
  },
  artifactMeta: {
    fontSize: 11,
    marginTop: 1,
  },
  artifactChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  artifactChipText: {
    fontSize: 11,
    fontWeight: "700",
  },

  // Integration tiles
  integrationRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },
  integrationTile: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    alignItems: "flex-start",
  },
  integrationEmoji: {
    fontSize: 24,
    marginBottom: 8,
  },
  integrationName: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 4,
  },
  integrationStatusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 4,
  },
  integrationDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  integrationStatusText: {
    fontSize: 11,
    fontWeight: "700",
  },
  integrationDetail: {
    fontSize: 11,
    fontWeight: "500",
  },
});
