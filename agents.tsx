import React, { useState, useEffect, useRef } from "react";
import {
  ScrollView, Text, View, StyleSheet, Pressable,
  TextInput, Modal, Animated,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useApp } from "@/lib/app-context";
import { useColors } from "@/hooks/use-colors";
import { AgentType, AgentRun } from "@/lib/store";

const AGENT_LABELS: Record<AgentType, string> = {
  problem: "Problem",
  customer: "Customer",
  market: "Market",
  product: "Product",
  gtm: "GTM",
  business: "Business",
};

const AGENT_ICONS: Record<AgentType, string> = {
  problem: "🔍",
  customer: "👤",
  market: "📊",
  product: "🛠",
  gtm: "🚀",
  business: "💼",
};

const AGENT_DESCRIPTIONS: Record<AgentType, string> = {
  problem: "Validate and quantify the core problem",
  customer: "Define ICP and procurement patterns",
  market: "Size the market and identify entry points",
  product: "Define MVP and kick off Manus build",
  gtm: "Build go-to-market strategy and funnel",
  business: "Design revenue model and 15-day sprint",
};

const AGENT_HOURS: Record<AgentType, number> = {
  problem: 12, customer: 15, market: 15, product: 18, gtm: 20, business: 20,
};

const AGENTS: AgentType[] = ["problem", "customer", "market", "product", "gtm", "business"];

export default function AgentsScreen() {
  const { state, dispatch } = useApp();
  const colors = useColors();
  const [selectedAgent, setSelectedAgent] = useState<AgentType>("gtm");
  const [onboardingVisible, setOnboardingVisible] = useState(false);
  const [answers, setAnswers] = useState({
    problem: state.computation.founderAnswers.problem,
    customer: state.computation.founderAnswers.customer,
    revenue: state.computation.founderAnswers.revenue,
  });

  // Auto-advance steps for running runs (simulation)
  const runIntervals = useRef<Record<string, ReturnType<typeof setInterval>>>({});

  useEffect(() => {
    state.agentRuns.forEach(run => {
      if (run.status === "running" && !runIntervals.current[run.id]) {
        const interval = setInterval(() => {
          const currentRun = state.agentRuns.find(r => r.id === run.id);
          if (!currentRun || currentRun.status !== "running") {
            clearInterval(interval);
            delete runIntervals.current[run.id];
            return;
          }
          const runningStep = currentRun.steps.find(s => s.status === "running");
          if (runningStep) {
            dispatch({ type: "ADVANCE_AGENT_STEP", payload: { runId: run.id, stepId: runningStep.id } });
          } else {
            // All steps done
            dispatch({ type: "COMPLETE_AGENT_RUN", payload: run.id });
            clearInterval(interval);
            delete runIntervals.current[run.id];
          }
        }, 1500);
        runIntervals.current[run.id] = interval;
      }
    });

    return () => {
      Object.values(runIntervals.current).forEach(clearInterval);
    };
  }, [state.agentRuns]);

  const activeRun = state.agentRuns.find(r => r.agentType === selectedAgent && r.status === "running")
    || state.agentRuns.find(r => r.agentType === selectedAgent && r.status === "completed");

  const computationPct = Math.round((state.computation.hoursUsed / 100) * 100);
  const phaseColor = {
    not_started: colors.muted,
    onboarding: "#F39C12",
    computing: colors.primary,
    completed: colors.success,
  }[state.computation.phase];

  function startRun() {
    if (state.computation.phase === "not_started") {
      setOnboardingVisible(true);
      return;
    }
    dispatch({ type: "START_AGENT_RUN", payload: selectedAgent });
  }

  function saveAnswers() {
    dispatch({ type: "UPDATE_FOUNDER_ANSWERS", payload: answers });
    dispatch({ type: "START_COMPUTATION" });
    setOnboardingVisible(false);
    dispatch({ type: "START_AGENT_RUN", payload: selectedAgent });
  }

  const stepStatusIcon = (status: string) => {
    if (status === "completed") return "✅";
    if (status === "running") return "⏳";
    return "⬜";
  };

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>

        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <View>
            <Text style={[styles.title, { color: colors.foreground }]}>PumaClaw Agents</Text>
            <Text style={[styles.subtitle, { color: colors.muted }]}>100-hour startup computation engine</Text>
          </View>
          <View style={[styles.hoursBadge, { backgroundColor: phaseColor + "20" }]}>
            <Text style={[styles.hoursNum, { color: phaseColor }]}>{state.computation.hoursUsed}h</Text>
            <Text style={[styles.hoursLabel, { color: colors.muted }]}>/ 100h</Text>
          </View>
        </View>

        {/* Computation Progress Bar */}
        <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
          <View style={[styles.progressBarBg, { backgroundColor: colors.border }]}>
            <View style={[styles.progressBarFill, { width: `${computationPct}%`, backgroundColor: phaseColor }]} />
          </View>
          <Text style={[styles.progressLabel, { color: colors.muted }]}>
            {computationPct}% computation complete · {state.agentRuns.filter(r => r.status === "completed").length} agents done
          </Text>
        </View>

        {/* Agent Selector */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.agentScrollRow} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
          {AGENTS.map(agent => {
            const hasRun = state.agentRuns.some(r => r.agentType === agent);
            const isDone = state.agentRuns.some(r => r.agentType === agent && r.status === "completed");
            const isRunning = state.agentRuns.some(r => r.agentType === agent && r.status === "running");
            const isSelected = selectedAgent === agent;
            return (
              <Pressable
                key={agent}
                onPress={() => setSelectedAgent(agent)}
                style={({ pressed }) => [
                  styles.agentChip,
                  {
                    backgroundColor: isSelected ? colors.primary : colors.surface,
                    borderColor: isDone ? colors.success : isRunning ? colors.primary : colors.border,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <Text style={styles.agentChipIcon}>{AGENT_ICONS[agent]}</Text>
                <Text style={[styles.agentChipLabel, { color: isSelected ? "#fff" : colors.foreground }]}>
                  {AGENT_LABELS[agent]}
                </Text>
                {isDone && <Text style={styles.agentChipDone}>✓</Text>}
                {isRunning && <Text style={styles.agentChipRunning}>●</Text>}
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Agent Detail Panel */}
        <View style={[styles.detailCard, { backgroundColor: colors.surface, borderColor: colors.border, marginHorizontal: 16, marginTop: 12 }]}>
          <View style={styles.detailHeader}>
            <Text style={styles.detailIcon}>{AGENT_ICONS[selectedAgent]}</Text>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={[styles.detailTitle, { color: colors.foreground }]}>{AGENT_LABELS[selectedAgent]} Agent</Text>
              <Text style={[styles.detailDesc, { color: colors.muted }]}>{AGENT_DESCRIPTIONS[selectedAgent]}</Text>
            </View>
            <View style={[styles.hoursPill, { backgroundColor: colors.primary + "15" }]}>
              <Text style={[styles.hoursPillText, { color: colors.primary }]}>{AGENT_HOURS[selectedAgent]}h</Text>
            </View>
          </View>

          {/* Run Button */}
          {!activeRun && (
            <Pressable
              onPress={startRun}
              style={({ pressed }) => [styles.runBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
            >
              <Text style={styles.runBtnText}>Run {AGENT_LABELS[selectedAgent]} Agent</Text>
            </Pressable>
          )}
        </View>

        {/* Active / Completed Run Steps */}
        {activeRun && (
          <View style={[styles.runCard, { backgroundColor: colors.surface, borderColor: colors.border, marginHorizontal: 16, marginTop: 12 }]}>
            <View style={styles.runCardHeader}>
              <Text style={[styles.runCardTitle, { color: colors.foreground }]}>{activeRun.title}</Text>
              <View style={[styles.statusPill, {
                backgroundColor: activeRun.status === "completed" ? colors.success + "20" : colors.primary + "20"
              }]}>
                <Text style={[styles.statusPillText, { color: activeRun.status === "completed" ? colors.success : colors.primary }]}>
                  {activeRun.status === "completed" ? "Completed" : "Running"}
                </Text>
              </View>
            </View>

            {/* Steps */}
            <View style={styles.stepsList}>
              {activeRun.steps.map((step, idx) => (
                <View key={step.id} style={[styles.stepRow, idx < activeRun.steps.length - 1 && { borderBottomWidth: 0.5, borderBottomColor: colors.border }]}>
                  <Text style={styles.stepIcon}>{stepStatusIcon(step.status)}</Text>
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={[styles.stepLabel, { color: step.status === "pending" ? colors.muted : colors.foreground }]}>
                      {step.label}
                    </Text>
                    {step.status === "completed" && step.output && (
                      <Text style={[styles.stepOutput, { color: colors.muted }]} numberOfLines={2}>
                        {step.output}
                      </Text>
                    )}
                  </View>
                  <Text style={[styles.stepHours, { color: colors.muted }]}>{step.hoursUsed}h</Text>
                </View>
              ))}
            </View>

            {/* Step progress summary */}
            <Text style={[styles.stepProgress, { color: colors.muted }]}>
              {activeRun.steps.filter(s => s.status === "completed").length} / {activeRun.steps.length} steps complete
            </Text>

            {/* Re-run button if completed */}
            {activeRun.status === "completed" && (
              <Pressable
                onPress={() => dispatch({ type: "START_AGENT_RUN", payload: selectedAgent })}
                style={({ pressed }) => [styles.rerunBtn, { borderColor: colors.primary, opacity: pressed ? 0.7 : 1 }]}
              >
                <Text style={[styles.rerunBtnText, { color: colors.primary }]}>Re-run Agent</Text>
              </Pressable>
            )}
          </View>
        )}

        {/* CEO Readout */}
        {activeRun?.ceoReadout && (
          <View style={[styles.readoutCard, { backgroundColor: colors.surface, borderColor: colors.border, marginHorizontal: 16, marginTop: 12 }]}>
            <Text style={[styles.readoutTitle, { color: colors.foreground }]}>CEO Readout</Text>
            <Text style={[styles.readoutText, { color: colors.foreground }]}>{activeRun.ceoReadout}</Text>
          </View>
        )}

        {/* Task Runs History */}
        {state.agentRuns.length > 0 && (
          <View style={{ marginHorizontal: 16, marginTop: 16 }}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Task Runs</Text>
            {state.agentRuns.map(run => (
              <Pressable
                key={run.id}
                onPress={() => setSelectedAgent(run.agentType)}
                style={({ pressed }) => [
                  styles.taskRunRow,
                  { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.8 : 1 },
                ]}
              >
                <Text style={styles.taskRunIcon}>{AGENT_ICONS[run.agentType]}</Text>
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={[styles.taskRunTitle, { color: colors.foreground }]}>{run.title}</Text>
                  <Text style={[styles.taskRunMeta, { color: colors.muted }]}>
                    {run.steps.filter(s => s.status === "completed").length}/{run.steps.length} steps
                    {run.completedAt ? ` · Done` : " · In progress"}
                  </Text>
                </View>
                <View style={[styles.statusPill, {
                  backgroundColor: run.status === "completed" ? colors.success + "20" : colors.primary + "20"
                }]}>
                  <Text style={[styles.statusPillText, { color: run.status === "completed" ? colors.success : colors.primary }]}>
                    {run.status === "completed" ? "✓" : "●"}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}

      </ScrollView>

      {/* Onboarding Modal */}
      <Modal visible={onboardingVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>3-Question Onboarding</Text>
            <Text style={[styles.modalSubtitle, { color: colors.muted }]}>Answer 3 questions to launch your 100-hour computation</Text>

            <Text style={[styles.modalLabel, { color: colors.muted }]}>1. What problem does your startup solve?</Text>
            <TextInput
              style={[styles.modalInput, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.background }]}
              placeholder="e.g. Road contractors waste 20h/week on manual tendering"
              placeholderTextColor={colors.muted}
              multiline
              value={answers.problem}
              onChangeText={v => setAnswers(a => ({ ...a, problem: v }))}
            />

            <Text style={[styles.modalLabel, { color: colors.muted }]}>2. Who is your target customer?</Text>
            <TextInput
              style={[styles.modalInput, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.background }]}
              placeholder="e.g. UK road contractors with 10-50 employees"
              placeholderTextColor={colors.muted}
              multiline
              value={answers.customer}
              onChangeText={v => setAnswers(a => ({ ...a, customer: v }))}
            />

            <Text style={[styles.modalLabel, { color: colors.muted }]}>3. How will you generate €10K in 15 days?</Text>
            <TextInput
              style={[styles.modalInput, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.background }]}
              placeholder="e.g. 4 paid pilots at €2,500 each via outbound"
              placeholderTextColor={colors.muted}
              multiline
              value={answers.revenue}
              onChangeText={v => setAnswers(a => ({ ...a, revenue: v }))}
            />

            <View style={styles.modalActions}>
              <Pressable onPress={() => setOnboardingVisible(false)} style={[styles.modalBtn, { backgroundColor: colors.border }]}>
                <Text style={[styles.modalBtnText, { color: colors.foreground }]}>Cancel</Text>
              </Pressable>
              <Pressable onPress={saveAnswers} style={[styles.modalBtn, { backgroundColor: colors.primary }]}>
                <Text style={[styles.modalBtnText, { color: "#fff" }]}>Launch Computation</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12, borderBottomWidth: 0.5 },
  title: { fontSize: 22, fontWeight: "800" },
  subtitle: { fontSize: 13, marginTop: 2 },
  hoursBadge: { alignItems: "center", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  hoursNum: { fontSize: 20, fontWeight: "800" },
  hoursLabel: { fontSize: 11, fontWeight: "600" },
  progressBarBg: { height: 6, borderRadius: 3, overflow: "hidden" },
  progressBarFill: { height: 6, borderRadius: 3 },
  progressLabel: { fontSize: 11, marginTop: 6, textAlign: "center" },
  agentScrollRow: { marginTop: 14 },
  agentChip: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5, gap: 6 },
  agentChipIcon: { fontSize: 16 },
  agentChipLabel: { fontSize: 13, fontWeight: "700" },
  agentChipDone: { fontSize: 12, color: "#00B894" },
  agentChipRunning: { fontSize: 10, color: "#6C5CE7" },
  detailCard: { borderRadius: 14, padding: 14, borderWidth: 1 },
  detailHeader: { flexDirection: "row", alignItems: "flex-start" },
  detailIcon: { fontSize: 28 },
  detailTitle: { fontSize: 16, fontWeight: "700" },
  detailDesc: { fontSize: 13, marginTop: 2 },
  hoursPill: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  hoursPillText: { fontSize: 12, fontWeight: "700" },
  runBtn: { marginTop: 12, paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  runBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },
  runCard: { borderRadius: 14, padding: 14, borderWidth: 1 },
  runCardHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  runCardTitle: { fontSize: 15, fontWeight: "700", flex: 1 },
  statusPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  statusPillText: { fontSize: 11, fontWeight: "700" },
  stepsList: { gap: 0 },
  stepRow: { flexDirection: "row", alignItems: "flex-start", paddingVertical: 10 },
  stepIcon: { fontSize: 16, width: 24 },
  stepLabel: { fontSize: 13, fontWeight: "600" },
  stepOutput: { fontSize: 11, marginTop: 3, lineHeight: 16 },
  stepHours: { fontSize: 11, fontWeight: "600", marginLeft: 8 },
  stepProgress: { fontSize: 12, textAlign: "center", marginTop: 10 },
  rerunBtn: { marginTop: 10, paddingVertical: 10, borderRadius: 10, borderWidth: 1.5, alignItems: "center" },
  rerunBtnText: { fontSize: 13, fontWeight: "700" },
  readoutCard: { borderRadius: 14, padding: 14, borderWidth: 1 },
  readoutTitle: { fontSize: 15, fontWeight: "700", marginBottom: 10 },
  readoutText: { fontSize: 13, lineHeight: 20 },
  sectionTitle: { fontSize: 16, fontWeight: "700", marginBottom: 10 },
  taskRunRow: { flexDirection: "row", alignItems: "center", borderRadius: 12, padding: 12, borderWidth: 1, marginBottom: 8 },
  taskRunIcon: { fontSize: 20 },
  taskRunTitle: { fontSize: 13, fontWeight: "700" },
  taskRunMeta: { fontSize: 11, marginTop: 2 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalCard: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, borderWidth: 1 },
  modalTitle: { fontSize: 18, fontWeight: "800", marginBottom: 4 },
  modalSubtitle: { fontSize: 13, marginBottom: 16 },
  modalLabel: { fontSize: 12, fontWeight: "700", marginBottom: 6, marginTop: 4 },
  modalInput: { borderWidth: 1, borderRadius: 10, padding: 12, fontSize: 14, marginBottom: 12, minHeight: 52 },
  modalActions: { flexDirection: "row", gap: 10, marginTop: 8 },
  modalBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  modalBtnText: { fontSize: 14, fontWeight: "700" },
});
