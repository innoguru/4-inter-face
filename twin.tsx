import React, { useState, useCallback } from "react";
import { ScrollView, Text, View, TextInput, StyleSheet, Pressable, Switch } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useApp } from "@/lib/app-context";
import { useColors } from "@/hooks/use-colors";
import type { FitType, ChannelType, Stage, FitResult } from "@/lib/store";

type ExpandedFit = FitType | null;

function SliderRow({ label, value, onChangeText, suffix, min, max, colors }: {
  label: string; value: string; onChangeText: (v: string) => void; suffix?: string;
  min?: number; max?: number; colors: any;
}) {
  return (
    <View style={styles.inputRow}>
      <Text style={[styles.inputLabel, { color: colors.muted }]}>{label}</Text>
      <View style={styles.inputRight}>
        <TextInput
          style={[styles.textInput, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.surface }]}
          value={value}
          onChangeText={onChangeText}
          keyboardType="numeric"
          returnKeyType="done"
        />
        {suffix && <Text style={[styles.suffix, { color: colors.muted }]}>{suffix}</Text>}
      </View>
    </View>
  );
}

function PickerRow({ label, value, options, onSelect, colors }: {
  label: string; value: string; options: { label: string; value: string }[];
  onSelect: (v: string) => void; colors: any;
}) {
  return (
    <View style={styles.inputRow}>
      <Text style={[styles.inputLabel, { color: colors.muted }]}>{label}</Text>
      <View style={styles.pickerRow}>
        {options.map(opt => (
          <Pressable
            key={opt.value}
            onPress={() => onSelect(opt.value)}
            style={({ pressed }) => [
              styles.pickerChip,
              { backgroundColor: value === opt.value ? colors.primary : colors.border, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <Text style={{ color: value === opt.value ? "#fff" : colors.foreground, fontSize: 11, fontWeight: "600" }}>
              {opt.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function ScorePreview({ result, color, colors }: { result: FitResult | null; color: string; colors: any }) {
  if (!result) return null;
  return (
    <View style={[styles.previewCard, { borderColor: color + "40" }]}>
      <View style={styles.previewHeader}>
        <Text style={[styles.previewScore, { color }]}>{Math.round(result.score * 100)}</Text>
        <Text style={[styles.previewRating, { color: colors.muted }]}>{result.rating}</Text>
      </View>
      <View style={[styles.previewBar, { backgroundColor: colors.border }]}>
        <View style={[styles.previewBarFill, { width: `${Math.round(result.score * 100)}%`, backgroundColor: color }]} />
      </View>
      <Text style={[styles.previewInterp, { color: colors.muted }]}>{result.interpretation}</Text>
      <View style={styles.subScores}>
        {Object.entries(result.subScores).map(([k, v]) => (
          <View key={k} style={styles.subScoreRow}>
            <Text style={[styles.subScoreLabel, { color: colors.muted }]}>{k}</Text>
            <Text style={[styles.subScoreValue, { color: colors.foreground }]}>{(v * 100).toFixed(0)}%</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function SensitivityChart({ sensitivity, colors }: { sensitivity: { param: string; impact: number }[]; colors: any }) {
  if (!sensitivity || sensitivity.length === 0) return null;
  const maxImpact = Math.max(...sensitivity.map(s => s.impact), 0.01);
  return (
    <View style={[styles.sensCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[styles.sensTitle, { color: colors.foreground }]}>Sensitivity (Top Drivers)</Text>
      {sensitivity.slice(0, 5).map(s => (
        <View key={s.param} style={styles.sensRow}>
          <Text style={[styles.sensLabel, { color: colors.muted }]} numberOfLines={1}>{s.param}</Text>
          <View style={[styles.sensBarBg, { backgroundColor: colors.border }]}>
            <View style={[styles.sensBarFill, { width: `${(s.impact / maxImpact) * 100}%`, backgroundColor: colors.primary }]} />
          </View>
          <Text style={[styles.sensValue, { color: colors.foreground }]}>{s.impact.toFixed(3)}</Text>
        </View>
      ))}
    </View>
  );
}

const FIT_COLORS = { bmf: "#FF6B6B", cbf: "#00D2D3", pcf: "#6C5CE7", pmf: "#00B894" };

export default function TwinScreen() {
  const { state, dispatch } = useApp();
  const colors = useColors();
  const [expanded, setExpanded] = useState<ExpandedFit>("bmf");

  const toggleExpand = useCallback((fit: FitType) => {
    setExpanded(prev => prev === fit ? null : fit);
  }, []);

  const channelOptions = [
    { label: "Virality", value: "virality" },
    { label: "Paid", value: "paid" },
    { label: "Content", value: "content_inbound" },
    { label: "Enterprise", value: "outbound_enterprise" },
  ];
  const stageOptions = [
    { label: "Nascent", value: "nascent" },
    { label: "Developing", value: "developing" },
    { label: "Strong", value: "strong" },
    { label: "Extreme", value: "extreme" },
  ];

  return (
    <ScreenContainer className="px-4 pt-2">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <Text style={[styles.pageTitle, { color: colors.foreground }]}>Digital Twin</Text>
        <Text style={[styles.pageSubtitle, { color: colors.muted }]}>Configure your startup parameters</Text>

        {/* Startup Name */}
        <View style={[styles.nameCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.inputLabel, { color: colors.muted }]}>Startup Name</Text>
          <TextInput
            style={[styles.nameInput, { color: colors.foreground, borderColor: colors.border }]}
            value={state.startupName}
            onChangeText={(v) => dispatch({ type: "SET_STARTUP_NAME", payload: v })}
            placeholder="Enter your startup name"
            placeholderTextColor={colors.muted}
            returnKeyType="done"
          />
        </View>

        {/* BMF Section */}
        <Pressable
          onPress={() => toggleExpand("bmf")}
          style={({ pressed }) => [styles.fitHeader, { backgroundColor: FIT_COLORS.bmf + "15", borderColor: FIT_COLORS.bmf + "40", opacity: pressed ? 0.85 : 1 }]}
        >
          <Text style={[styles.fitHeaderText, { color: FIT_COLORS.bmf }]}>BMF — Business-Market Fit</Text>
          <Text style={{ color: FIT_COLORS.bmf, fontSize: 16 }}>{expanded === "bmf" ? "▲" : "▼"}</Text>
        </Pressable>
        {expanded === "bmf" && (
          <View style={[styles.fitBody, { borderColor: FIT_COLORS.bmf + "30" }]}>
            <SliderRow label="ARPU ($/yr)" value={String(state.bmfInputs.arpu)} onChangeText={v => dispatch({ type: "UPDATE_BMF", payload: { arpu: Number(v) || 0 } })} suffix="$" colors={colors} />
            <SliderRow label="Total Customers" value={String(state.bmfInputs.totalCustomers)} onChangeText={v => dispatch({ type: "UPDATE_BMF", payload: { totalCustomers: Number(v) || 0 } })} colors={colors} />
            <SliderRow label="Capture %" value={String(state.bmfInputs.capturePct)} onChangeText={v => dispatch({ type: "UPDATE_BMF", payload: { capturePct: Number(v) || 0 } })} colors={colors} />
            <SliderRow label="Expansions Needed" value={String(state.bmfInputs.numExpansions)} onChangeText={v => dispatch({ type: "UPDATE_BMF", payload: { numExpansions: Number(v) || 0 } })} colors={colors} />
            <View style={styles.inputRow}>
              <Text style={[styles.inputLabel, { color: colors.muted }]}>Network Effects</Text>
              <Switch value={state.bmfInputs.networkEffects} onValueChange={v => dispatch({ type: "UPDATE_BMF", payload: { networkEffects: v } })} />
            </View>
            <ScorePreview result={state.bmfResult} color={FIT_COLORS.bmf} colors={colors} />
            {state.simulationResults.bmf && <SensitivityChart sensitivity={state.simulationResults.bmf.sensitivity} colors={colors} />}
          </View>
        )}

        {/* CBF Section */}
        <Pressable
          onPress={() => toggleExpand("cbf")}
          style={({ pressed }) => [styles.fitHeader, { backgroundColor: FIT_COLORS.cbf + "15", borderColor: FIT_COLORS.cbf + "40", opacity: pressed ? 0.85 : 1 }]}
        >
          <Text style={[styles.fitHeaderText, { color: FIT_COLORS.cbf }]}>CBF — Channel-Model Fit</Text>
          <Text style={{ color: FIT_COLORS.cbf, fontSize: 16 }}>{expanded === "cbf" ? "▲" : "▼"}</Text>
        </Pressable>
        {expanded === "cbf" && (
          <View style={[styles.fitBody, { borderColor: FIT_COLORS.cbf + "30" }]}>
            <SliderRow label="ARPU ($/yr)" value={String(state.cbfInputs.arpu)} onChangeText={v => dispatch({ type: "UPDATE_CBF", payload: { arpu: Number(v) || 0 } })} suffix="$" colors={colors} />
            <SliderRow label="CAC ($)" value={String(state.cbfInputs.cac)} onChangeText={v => dispatch({ type: "UPDATE_CBF", payload: { cac: Number(v) || 0 } })} suffix="$" colors={colors} />
            <SliderRow label="Payback (months)" value={String(state.cbfInputs.cacPaybackMonths)} onChangeText={v => dispatch({ type: "UPDATE_CBF", payload: { cacPaybackMonths: Number(v) || 0 } })} colors={colors} />
            <PickerRow label="Channel Type" value={state.cbfInputs.channelType} options={channelOptions} onSelect={v => dispatch({ type: "UPDATE_CBF", payload: { channelType: v as ChannelType } })} colors={colors} />
            <ScorePreview result={state.cbfResult} color={FIT_COLORS.cbf} colors={colors} />
            {state.simulationResults.cbf && <SensitivityChart sensitivity={state.simulationResults.cbf.sensitivity} colors={colors} />}
          </View>
        )}

        {/* PCF Section */}
        <Pressable
          onPress={() => toggleExpand("pcf")}
          style={({ pressed }) => [styles.fitHeader, { backgroundColor: FIT_COLORS.pcf + "15", borderColor: FIT_COLORS.pcf + "40", opacity: pressed ? 0.85 : 1 }]}
        >
          <Text style={[styles.fitHeaderText, { color: FIT_COLORS.pcf }]}>PCF — Product-Channel Fit</Text>
          <Text style={{ color: FIT_COLORS.pcf, fontSize: 16 }}>{expanded === "pcf" ? "▲" : "▼"}</Text>
        </Pressable>
        {expanded === "pcf" && (
          <View style={[styles.fitBody, { borderColor: FIT_COLORS.pcf + "30" }]}>
            <SliderRow label="Top Channel %" value={String(state.pcfInputs.topChannelPct)} onChangeText={v => dispatch({ type: "UPDATE_PCF", payload: { topChannelPct: Number(v) || 0 } })} colors={colors} />
            <SliderRow label="Time-to-Value" value={String(state.pcfInputs.timeToValueScore)} onChangeText={v => dispatch({ type: "UPDATE_PCF", payload: { timeToValueScore: Number(v) || 0 } })} colors={colors} />
            <SliderRow label="Value Prop Breadth" value={String(state.pcfInputs.valuePropBreadth)} onChangeText={v => dispatch({ type: "UPDATE_PCF", payload: { valuePropBreadth: Number(v) || 0 } })} colors={colors} />
            <SliderRow label="Rule Compliance" value={String(state.pcfInputs.channelRuleCompliance)} onChangeText={v => dispatch({ type: "UPDATE_PCF", payload: { channelRuleCompliance: Number(v) || 0 } })} colors={colors} />
            <SliderRow label="Growth Rate" value={String(state.pcfInputs.channelGrowthRate)} onChangeText={v => dispatch({ type: "UPDATE_PCF", payload: { channelGrowthRate: Number(v) || 0 } })} colors={colors} />
            <SliderRow label="CAC Trend" value={String(state.pcfInputs.channelCacTrend)} onChangeText={v => dispatch({ type: "UPDATE_PCF", payload: { channelCacTrend: Number(v) || 0 } })} colors={colors} />
            <ScorePreview result={state.pcfResult} color={FIT_COLORS.pcf} colors={colors} />
            {state.simulationResults.pcf && <SensitivityChart sensitivity={state.simulationResults.pcf.sensitivity} colors={colors} />}
          </View>
        )}

        {/* PMF Section */}
        <Pressable
          onPress={() => toggleExpand("pmf")}
          style={({ pressed }) => [styles.fitHeader, { backgroundColor: FIT_COLORS.pmf + "15", borderColor: FIT_COLORS.pmf + "40", opacity: pressed ? 0.85 : 1 }]}
        >
          <Text style={[styles.fitHeaderText, { color: FIT_COLORS.pmf }]}>PMF — Product-Market Fit</Text>
          <Text style={{ color: FIT_COLORS.pmf, fontSize: 16 }}>{expanded === "pmf" ? "▲" : "▼"}</Text>
        </Pressable>
        {expanded === "pmf" && (
          <View style={[styles.fitBody, { borderColor: FIT_COLORS.pmf + "30" }]}>
            <SliderRow label="Retention Rate" value={String(state.pmfInputs.retentionRate)} onChangeText={v => dispatch({ type: "UPDATE_PMF", payload: { retentionRate: Number(v) || 0 } })} colors={colors} />
            <SliderRow label="NPS (-100 to 100)" value={String(state.pmfInputs.nps)} onChangeText={v => dispatch({ type: "UPDATE_PMF", payload: { nps: Number(v) || 0 } })} colors={colors} />
            <SliderRow label="Weekly Active %" value={String(state.pmfInputs.weeklyActivePct)} onChangeText={v => dispatch({ type: "UPDATE_PMF", payload: { weeklyActivePct: Number(v) || 0 } })} colors={colors} />
            <SliderRow label="YoY ARR Growth" value={String(state.pmfInputs.yoyArrGrowth)} onChangeText={v => dispatch({ type: "UPDATE_PMF", payload: { yoyArrGrowth: Number(v) || 0 } })} colors={colors} />
            <SliderRow label="Customers" value={String(state.pmfInputs.customers)} onChangeText={v => dispatch({ type: "UPDATE_PMF", payload: { customers: Number(v) || 0 } })} colors={colors} />
            <SliderRow label="Organic %" value={String(state.pmfInputs.organicPct)} onChangeText={v => dispatch({ type: "UPDATE_PMF", payload: { organicPct: Number(v) || 0 } })} colors={colors} />
            <SliderRow label="Gross Margin" value={String(state.pmfInputs.grossMargin)} onChangeText={v => dispatch({ type: "UPDATE_PMF", payload: { grossMargin: Number(v) || 0 } })} colors={colors} />
            <SliderRow label="Burn Multiple" value={String(state.pmfInputs.burnMultiple)} onChangeText={v => dispatch({ type: "UPDATE_PMF", payload: { burnMultiple: Number(v) || 0 } })} colors={colors} />
            <SliderRow label="CAC Payback (mo)" value={String(state.pmfInputs.cacPaybackMonths)} onChangeText={v => dispatch({ type: "UPDATE_PMF", payload: { cacPaybackMonths: Number(v) || 0 } })} colors={colors} />
            <PickerRow label="Stage" value={state.pmfInputs.stage} options={stageOptions} onSelect={v => dispatch({ type: "UPDATE_PMF", payload: { stage: v as Stage } })} colors={colors} />
            <ScorePreview result={state.pmfResult} color={FIT_COLORS.pmf} colors={colors} />
            {state.simulationResults.pmf && <SensitivityChart sensitivity={state.simulationResults.pmf.sensitivity} colors={colors} />}
          </View>
        )}

        {/* Run All Simulations */}
        <Pressable
          onPress={() => dispatch({ type: "RUN_ALL_SIMULATIONS" })}
          style={({ pressed }) => [styles.simBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
        >
          <Text style={styles.simBtnText}>🔬 Run Monte Carlo Simulation (All Fits)</Text>
        </Pressable>

        {/* Simulation Distribution */}
        {Object.entries(state.simulationResults).map(([fit, sim]) => {
          if (!sim) return null;
          const fitColor = FIT_COLORS[fit as FitType];
          return (
            <View key={fit} style={[styles.distCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.distTitle, { color: fitColor }]}>{fit.toUpperCase()} Distribution (N=500)</Text>
              <View style={styles.distStats}>
                <View style={styles.distStat}>
                  <Text style={[styles.distStatLabel, { color: colors.muted }]}>Mean</Text>
                  <Text style={[styles.distStatValue, { color: colors.foreground }]}>{sim.mean.toFixed(3)}</Text>
                </View>
                <View style={styles.distStat}>
                  <Text style={[styles.distStatLabel, { color: colors.muted }]}>Std Dev</Text>
                  <Text style={[styles.distStatValue, { color: colors.foreground }]}>{sim.std.toFixed(3)}</Text>
                </View>
                <View style={styles.distStat}>
                  <Text style={[styles.distStatLabel, { color: colors.muted }]}>P5</Text>
                  <Text style={[styles.distStatValue, { color: colors.foreground }]}>{sim.p5.toFixed(3)}</Text>
                </View>
                <View style={styles.distStat}>
                  <Text style={[styles.distStatLabel, { color: colors.muted }]}>P95</Text>
                  <Text style={[styles.distStatValue, { color: colors.foreground }]}>{sim.p95.toFixed(3)}</Text>
                </View>
              </View>
              {/* Mini histogram */}
              <View style={styles.histogram}>
                {(() => {
                  const bins = Array(20).fill(0);
                  const minS = sim.min;
                  const maxS = sim.max;
                  const range = maxS - minS || 1;
                  sim.scores.forEach(s => {
                    const idx = Math.min(19, Math.floor(((s - minS) / range) * 20));
                    bins[idx]++;
                  });
                  const maxBin = Math.max(...bins, 1);
                  return bins.map((count, i) => (
                    <View key={i} style={[styles.histBar, { height: Math.max(2, (count / maxBin) * 60), backgroundColor: fitColor + "80" }]} />
                  ));
                })()}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  pageTitle: { fontSize: 24, fontWeight: "800", marginBottom: 2 },
  pageSubtitle: { fontSize: 13, marginBottom: 16 },
  nameCard: { borderRadius: 14, padding: 14, borderWidth: 1, marginBottom: 16 },
  nameInput: { fontSize: 16, fontWeight: "600", borderBottomWidth: 1, paddingVertical: 6, marginTop: 4 },
  fitHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 14, borderRadius: 12, borderWidth: 1, marginBottom: 2, marginTop: 8 },
  fitHeaderText: { fontSize: 15, fontWeight: "700" },
  fitBody: { borderWidth: 1, borderTopWidth: 0, borderBottomLeftRadius: 12, borderBottomRightRadius: 12, padding: 14, marginBottom: 4 },
  inputRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 8 },
  inputLabel: { fontSize: 13, fontWeight: "600", flex: 1 },
  inputRight: { flexDirection: "row", alignItems: "center", gap: 4 },
  textInput: { width: 100, fontSize: 14, fontWeight: "600", textAlign: "right", paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8, borderWidth: 1 },
  suffix: { fontSize: 12, width: 16 },
  pickerRow: { flexDirection: "row", gap: 4, flexWrap: "wrap", flex: 2, justifyContent: "flex-end" },
  pickerChip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 16 },
  previewCard: { borderWidth: 1, borderRadius: 10, padding: 12, marginTop: 12 },
  previewHeader: { flexDirection: "row", alignItems: "baseline", gap: 8, marginBottom: 6 },
  previewScore: { fontSize: 28, fontWeight: "800" },
  previewRating: { fontSize: 13, fontWeight: "600" },
  previewBar: { height: 6, borderRadius: 3, overflow: "hidden", marginBottom: 8 },
  previewBarFill: { height: 6, borderRadius: 3 },
  previewInterp: { fontSize: 12, lineHeight: 18 },
  subScores: { marginTop: 8 },
  subScoreRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 2 },
  subScoreLabel: { fontSize: 12 },
  subScoreValue: { fontSize: 12, fontWeight: "700" },
  sensCard: { borderRadius: 10, padding: 12, borderWidth: 1, marginTop: 12 },
  sensTitle: { fontSize: 14, fontWeight: "700", marginBottom: 8 },
  sensRow: { flexDirection: "row", alignItems: "center", marginBottom: 6, gap: 6 },
  sensLabel: { fontSize: 11, width: 80 },
  sensBarBg: { flex: 1, height: 8, borderRadius: 4, overflow: "hidden" },
  sensBarFill: { height: 8, borderRadius: 4 },
  sensValue: { fontSize: 11, fontWeight: "600", width: 40, textAlign: "right" },
  simBtn: { paddingVertical: 16, borderRadius: 14, alignItems: "center", marginTop: 16, marginBottom: 16 },
  simBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },
  distCard: { borderRadius: 14, padding: 14, borderWidth: 1, marginBottom: 12 },
  distTitle: { fontSize: 14, fontWeight: "700", marginBottom: 8 },
  distStats: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  distStat: { alignItems: "center" },
  distStatLabel: { fontSize: 10, fontWeight: "600" },
  distStatValue: { fontSize: 14, fontWeight: "700" },
  histogram: { flexDirection: "row", alignItems: "flex-end", height: 60, gap: 2 },
  histBar: { flex: 1, borderRadius: 2 },
});
