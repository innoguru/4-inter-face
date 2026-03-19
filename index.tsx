import React, { useMemo, useState } from "react";
import { ScrollView, Text, View, StyleSheet, Pressable, TextInput, Modal, Alert } from "react-native";
import { useRouter, Href } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { ScoreGauge } from "@/components/score-gauge";
import { FitCard } from "@/components/fit-card";
import { useApp } from "@/lib/app-context";
import { useColors } from "@/hooks/use-colors";
import {
  getCompositeScore, getCustomerArchetype, getStartupTier,
  getLevelTitle, getXpToNextLevel,
  getRevenueProgress, getDaysRemaining, getDailyRunRate, getRequiredDailyRate,
} from "@/lib/store";

const FIT_COLORS = {
  bmf: "#FF6B6B",
  cbf: "#00D2D3",
  pcf: "#6C5CE7",
  pmf: "#00B894",
};

export default function DashboardScreen() {
  const { state, dispatch } = useApp();
  const colors = useColors();
  const router = useRouter();
  const [revenueModalVisible, setRevenueModalVisible] = useState(false);
  const [revenueAmount, setRevenueAmount] = useState("");
  const [revenueSource, setRevenueSource] = useState("Manual");

  const composite = useMemo(() => getCompositeScore(state), [state.bmfResult, state.cbfResult, state.pcfResult, state.pmfResult]);
  const archetype = useMemo(() => getCustomerArchetype(state.bmfInputs.arpu), [state.bmfInputs.arpu]);
  const arr = state.bmfInputs.arpu * state.bmfInputs.totalCustomers * state.bmfInputs.capturePct;
  const tier = useMemo(() => getStartupTier(arr), [arr]);
  const levelTitle = getLevelTitle(state.level);
  const xpProgress = getXpToNextLevel(state.xp);

  const archetypeIcons: Record<string, string> = { Flies: "🪰", Mice: "🐭", Rabbits: "🐰", Moose: "🫎", Elephants: "🐘" };
  const tierIcons: Record<string, string> = { Pony: "🐴", Centaur: "🏇", Pegasus: "🦅", Unicorn: "🦄" };

  const hasAnyScore = state.bmfResult || state.cbfResult || state.pcfResult || state.pmfResult;

  const revenueProgress = getRevenueProgress(state.revenueTarget);
  const daysRemaining = getDaysRemaining(state.revenueTarget);
  const dailyRate = getDailyRunRate(state.revenueTarget);
  const requiredRate = getRequiredDailyRate(state.revenueTarget);
  const isOnPace = dailyRate >= requiredRate || state.revenueTarget.currentTotal === 0;

  const computationPhaseLabels: Record<string, string> = {
    not_started: "Not Started",
    onboarding: "Onboarding",
    computing: "Computing",
    completed: "Completed",
  };
  const computationPhaseColors: Record<string, string> = {
    not_started: colors.muted,
    onboarding: "#F39C12",
    computing: colors.primary,
    completed: colors.success,
  };

  function logRevenue() {
    const amount = parseFloat(revenueAmount);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert("Invalid Amount", "Please enter a valid amount in euros.");
      return;
    }
    dispatch({
      type: "LOG_REVENUE",
      payload: {
        date: new Date().toISOString().split("T")[0],
        amountEur: amount,
        source: revenueSource || "Manual",
      },
    });
    setRevenueAmount("");
    setRevenueSource("Manual");
    setRevenueModalVisible(false);
  }

  return (
    <ScreenContainer className="px-4 pt-2">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Header */}
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.startupName, { color: colors.foreground }]}>
              {state.startupName || "Your Startup"}
            </Text>
            <View style={styles.badgeRow}>
              <View style={[styles.tierBadge, { backgroundColor: colors.primary + "20" }]}>
                <Text style={styles.tierIcon}>{tierIcons[tier]}</Text>
                <Text style={[styles.tierText, { color: colors.primary }]}>{tier}</Text>
              </View>
              <View style={[styles.tierBadge, { backgroundColor: colors.warning + "20" }]}>
                <Text style={styles.tierIcon}>{archetypeIcons[archetype]}</Text>
                <Text style={[styles.tierText, { color: colors.warning }]}>{archetype}</Text>
              </View>
            </View>
          </View>
          <View style={styles.levelBadge}>
            <Text style={[styles.levelNum, { color: colors.primary }]}>Lv.{state.level}</Text>
            <Text style={[styles.levelTitle, { color: colors.muted }]}>{levelTitle}</Text>
          </View>
        </View>

        {/* Score Gauge */}
        <View style={styles.gaugeContainer}>
          <ScoreGauge score={composite} size={200} label="Composite Score" />
        </View>

        {/* XP Progress */}
        <View style={[styles.xpCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.xpRow}>
            <Text style={[styles.xpLabel, { color: colors.muted }]}>XP</Text>
            <Text style={[styles.xpValue, { color: colors.foreground }]}>{state.xp}</Text>
            <Text style={[styles.xpLabel, { color: colors.muted }]}>Streak</Text>
            <Text style={[styles.xpValue, { color: colors.warning }]}>{state.streak}🔥</Text>
          </View>
          <View style={[styles.xpBarBg, { backgroundColor: colors.border }]}>
            <View style={[styles.xpBarFill, { width: `${Math.round(xpProgress.progress * 100)}%`, backgroundColor: colors.primary }]} />
          </View>
          <Text style={[styles.xpNext, { color: colors.muted }]}>
            {state.xp - xpProgress.current} / {xpProgress.next - xpProgress.current} XP to Level {state.level + 1}
          </Text>
        </View>

        {/* Computation Progress */}
        <View style={[styles.pumaCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.pumaCardHeader}>
            <Text style={[styles.pumaCardTitle, { color: colors.foreground }]}>100-Hour Computation</Text>
            <View style={[styles.phaseBadge, { backgroundColor: computationPhaseColors[state.computation.phase] + "20" }]}>
              <Text style={[styles.phaseText, { color: computationPhaseColors[state.computation.phase] }]}>
                {computationPhaseLabels[state.computation.phase]}
              </Text>
            </View>
          </View>
          <View style={styles.pumaRow}>
            <Text style={[styles.pumaMetric, { color: colors.primary }]}>{state.computation.hoursUsed}h</Text>
            <Text style={[styles.pumaSep, { color: colors.muted }]}> / </Text>
            <Text style={[styles.pumaMetricSub, { color: colors.muted }]}>100h used</Text>
            <View style={{ flex: 1 }} />
            <Text style={[styles.pumaMetricSub, { color: colors.muted }]}>
              {state.agentRuns.length} agent run{state.agentRuns.length !== 1 ? "s" : ""}
            </Text>
          </View>
          <View style={[styles.xpBarBg, { backgroundColor: colors.border, marginTop: 8 }]}>
            <View style={[styles.xpBarFill, { width: `${Math.min((state.computation.hoursUsed / 100) * 100, 100)}%`, backgroundColor: colors.primary }]} />
          </View>
          <Pressable
            onPress={() => router.push("/(tabs)/agents" as Href)}
            style={({ pressed }) => [styles.pumaLink, { opacity: pressed ? 0.7 : 1 }]}
          >
            <Text style={[styles.pumaLinkText, { color: colors.primary }]}>Open Agents →</Text>
          </Pressable>
        </View>

        {/* Revenue Target */}
        <View style={[styles.pumaCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.pumaCardHeader}>
            <Text style={[styles.pumaCardTitle, { color: colors.foreground }]}>Revenue Target</Text>
            <View style={[styles.phaseBadge, { backgroundColor: (isOnPace ? colors.success : "#FF6B6B") + "20" }]}>
              <Text style={[styles.phaseText, { color: isOnPace ? colors.success : "#FF6B6B" }]}>
                {daysRemaining > 0 ? `${daysRemaining}d left` : "Ended"}
              </Text>
            </View>
          </View>
          <View style={styles.pumaRow}>
            <Text style={[styles.pumaMetric, { color: colors.success }]}>
              €{state.revenueTarget.currentTotal.toLocaleString()}
            </Text>
            <Text style={[styles.pumaSep, { color: colors.muted }]}> / </Text>
            <Text style={[styles.pumaMetricSub, { color: colors.muted }]}>€10,000 in 15 days</Text>
          </View>
          <View style={[styles.xpBarBg, { backgroundColor: colors.border, marginTop: 8 }]}>
            <View style={[styles.xpBarFill, { width: `${Math.round(revenueProgress * 100)}%`, backgroundColor: colors.success }]} />
          </View>
          {daysRemaining > 0 && dailyRate > 0 && (
            <Text style={[styles.pumaMetricSub, { color: colors.muted, marginTop: 6 }]}>
              Run rate €{Math.round(dailyRate)}/day · Need €{Math.round(requiredRate)}/day
            </Text>
          )}
          <Pressable
            onPress={() => setRevenueModalVisible(true)}
            style={({ pressed }) => [styles.pumaLink, { opacity: pressed ? 0.7 : 1 }]}
          >
            <Text style={[styles.pumaLinkText, { color: colors.success }]}>+ Log Revenue</Text>
          </Pressable>
        </View>

        {/* Revenue Log Modal */}
        <Modal visible={revenueModalVisible} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.modalTitle, { color: colors.foreground }]}>Log Revenue</Text>
              <Text style={[styles.modalLabel, { color: colors.muted }]}>Amount (€)</Text>
              <TextInput
                style={[styles.modalInput, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.background }]}
                placeholder="e.g. 2500"
                placeholderTextColor={colors.muted}
                keyboardType="numeric"
                value={revenueAmount}
                onChangeText={setRevenueAmount}
              />
              <Text style={[styles.modalLabel, { color: colors.muted }]}>Source</Text>
              <TextInput
                style={[styles.modalInput, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.background }]}
                placeholder="e.g. Apollo.io lead, Pipedrive deal"
                placeholderTextColor={colors.muted}
                value={revenueSource}
                onChangeText={setRevenueSource}
              />
              <View style={styles.modalActions}>
                <Pressable onPress={() => setRevenueModalVisible(false)} style={[styles.modalBtn, { backgroundColor: colors.border }]}>
                  <Text style={[styles.modalBtnText, { color: colors.foreground }]}>Cancel</Text>
                </Pressable>
                <Pressable onPress={logRevenue} style={[styles.modalBtn, { backgroundColor: colors.success }]}>
                  <Text style={[styles.modalBtnText, { color: "#fff" }]}>Log</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>

        {/* Fit Cards */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Four Fits</Text>
        <FitCard title="Business-Market Fit" abbreviation="BMF" result={state.bmfResult} color={FIT_COLORS.bmf} />
        <FitCard title="Channel-Model Fit" abbreviation="CBF" result={state.cbfResult} color={FIT_COLORS.cbf} />
        <FitCard title="Product-Channel Fit" abbreviation="PCF" result={state.pcfResult} color={FIT_COLORS.pcf} />
        <FitCard title="Product-Market Fit" abbreviation="PMF" result={state.pmfResult} color={FIT_COLORS.pmf} />

        {/* Quick Actions */}
        <View style={styles.actionsRow}>
          <Pressable
            onPress={() => router.push("/(tabs)/twin" as Href)}
            style={({ pressed }) => [
              styles.actionBtn,
              { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <Text style={styles.actionText}>Update Fits</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              dispatch({ type: "RUN_ALL_SIMULATIONS" });
            }}
            style={({ pressed }) => [
              styles.actionBtn,
              { backgroundColor: colors.success, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <Text style={styles.actionText}>Run Simulation</Text>
          </Pressable>
        </View>

        {/* Simulation Summary */}
        {state.compositeSimulation || Object.values(state.simulationResults).some(Boolean) ? (
          <View style={[styles.simCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground, marginBottom: 8 }]}>Latest Simulation</Text>
            {(["bmf", "cbf", "pcf", "pmf"] as const).map(fit => {
              const sim = state.simulationResults[fit];
              if (!sim) return null;
              return (
                <View key={fit} style={styles.simRow}>
                  <Text style={[styles.simLabel, { color: colors.muted }]}>{fit.toUpperCase()}</Text>
                  <Text style={[styles.simValue, { color: colors.foreground }]}>
                    μ={sim.mean.toFixed(2)} σ={sim.std.toFixed(2)}
                  </Text>
                  <Text style={[styles.simRange, { color: colors.muted }]}>
                    [{sim.p5.toFixed(2)} – {sim.p95.toFixed(2)}]
                  </Text>
                </View>
              );
            })}
          </View>
        ) : null}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: "row", alignItems: "center", marginBottom: 8, marginTop: 4 },
  startupName: { fontSize: 22, fontWeight: "800" },
  badgeRow: { flexDirection: "row", marginTop: 6, gap: 8 },
  tierBadge: { flexDirection: "row", alignItems: "center", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  tierIcon: { fontSize: 16, marginRight: 4 },
  tierText: { fontSize: 12, fontWeight: "700" },
  levelBadge: { alignItems: "center" },
  levelNum: { fontSize: 20, fontWeight: "800" },
  levelTitle: { fontSize: 10, fontWeight: "600" },
  gaugeContainer: { alignItems: "center", marginVertical: 16 },
  xpCard: { borderRadius: 14, padding: 14, borderWidth: 1, marginBottom: 16 },
  xpRow: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 8 },
  xpLabel: { fontSize: 12, fontWeight: "600" },
  xpValue: { fontSize: 16, fontWeight: "800" },
  xpBarBg: { height: 6, borderRadius: 3, overflow: "hidden" },
  xpBarFill: { height: 6, borderRadius: 3 },
  xpNext: { fontSize: 11, marginTop: 6, textAlign: "center" },
  sectionTitle: { fontSize: 17, fontWeight: "700", marginBottom: 10, marginTop: 4 },
  actionsRow: { flexDirection: "row", gap: 12, marginTop: 8, marginBottom: 16 },
  actionBtn: { flex: 1, paddingVertical: 14, borderRadius: 14, alignItems: "center" },
  actionText: { color: "#fff", fontSize: 15, fontWeight: "700" },
  simCard: { borderRadius: 14, padding: 14, borderWidth: 1, marginBottom: 16 },
  simRow: { flexDirection: "row", alignItems: "center", paddingVertical: 4, gap: 8 },
  simLabel: { fontSize: 12, fontWeight: "700", width: 40 },
  simValue: { fontSize: 13, fontWeight: "600", flex: 1 },
  simRange: { fontSize: 11 },
  // PumaClaw styles
  pumaCard: { borderRadius: 14, padding: 14, borderWidth: 1, marginBottom: 14 },
  pumaCardHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 },
  pumaCardTitle: { fontSize: 15, fontWeight: "700" },
  phaseBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  phaseText: { fontSize: 11, fontWeight: "700" },
  pumaRow: { flexDirection: "row", alignItems: "baseline", gap: 2 },
  pumaMetric: { fontSize: 22, fontWeight: "800" },
  pumaSep: { fontSize: 16 },
  pumaMetricSub: { fontSize: 13, fontWeight: "500" },
  pumaLink: { alignSelf: "flex-start", marginTop: 10 },
  pumaLinkText: { fontSize: 13, fontWeight: "700" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalCard: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, borderWidth: 1 },
  modalTitle: { fontSize: 18, fontWeight: "800", marginBottom: 16 },
  modalLabel: { fontSize: 13, fontWeight: "600", marginBottom: 6 },
  modalInput: { borderWidth: 1, borderRadius: 10, padding: 12, fontSize: 15, marginBottom: 14 },
  modalActions: { flexDirection: "row", gap: 12, marginTop: 4 },
  modalBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  modalBtnText: { fontSize: 15, fontWeight: "700" },
});
