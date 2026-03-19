import React, { useState } from "react";
import {
  ScrollView, Text, View, StyleSheet, Pressable,
  TextInput, Modal, Alert,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useApp } from "@/lib/app-context";
import { useColors } from "@/hooks/use-colors";
import { Integration, IntegrationId, StartupSkill, SkillCategory } from "@/lib/store";

const SKILL_CATEGORY_LABELS: Record<SkillCategory, string> = {
  research: "Research",
  outreach: "Outreach",
  proposal: "Proposal",
  product: "Product",
  finance: "Finance",
};

const CATEGORY_COLORS: Record<SkillCategory, string> = {
  research: "#6C5CE7",
  outreach: "#00D2D3",
  proposal: "#F39C12",
  product: "#00B894",
  finance: "#FF6B6B",
};

const CONFIG_FIELD_LABELS: Record<string, Record<string, string>> = {
  manus: { endpoint: "Endpoint URL", projectId: "Project ID" },
  apollo: { apiKey: "API Key", organizationId: "Organization ID" },
  pipedrive: { apiKey: "API Key", companyDomain: "Company Domain" },
};

export default function ChannelsScreen() {
  const { state, dispatch } = useApp();
  const colors = useColors();
  const [configModal, setConfigModal] = useState<Integration | null>(null);
  const [configValues, setConfigValues] = useState<Record<string, string>>({});
  const [selectedCategory, setSelectedCategory] = useState<SkillCategory | "all">("all");
  const [skillModal, setSkillModal] = useState<StartupSkill | null>(null);

  const categories: (SkillCategory | "all")[] = ["all", "research", "outreach", "proposal", "product", "finance"];

  function openConfig(integration: Integration) {
    setConfigModal(integration);
    setConfigValues({ ...integration.config });
  }

  function saveConfig() {
    if (!configModal) return;
    const hasApiKey = "apiKey" in configModal.config;
    const keyField = hasApiKey ? "apiKey" : Object.keys(configModal.config)[0];
    if (keyField && !configValues[keyField]?.trim()) {
      Alert.alert("Missing Field", `Please enter a value for ${CONFIG_FIELD_LABELS[configModal.id]?.[keyField] || keyField}.`);
      return;
    }
    dispatch({
      type: "UPDATE_INTEGRATION",
      payload: { id: configModal.id as IntegrationId, connected: true, config: configValues },
    });
    setConfigModal(null);
  }

  function disconnect(integration: Integration) {
    dispatch({
      type: "UPDATE_INTEGRATION",
      payload: { id: integration.id as IntegrationId, connected: false },
    });
  }

  function useSkill(skill: StartupSkill) {
    const missingIntegrations = skill.requiredIntegrations.filter(id => {
      const integ = state.integrations.find(i => i.id === id);
      return !integ?.connected;
    });
    if (missingIntegrations.length > 0) {
      const names = missingIntegrations.map(id => state.integrations.find(i => i.id === id)?.name || id).join(", ");
      Alert.alert("Integration Required", `This skill requires: ${names}. Please connect it first.`);
      return;
    }
    dispatch({ type: "USE_SKILL", payload: skill.id });
    setSkillModal(skill);
  }

  const filteredSkills = selectedCategory === "all"
    ? state.skills
    : state.skills.filter(s => s.category === selectedCategory);

  const connectedCount = state.integrations.filter(i => i.connected).length;

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>

        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <View>
            <Text style={[styles.title, { color: colors.foreground }]}>Channels & Skills</Text>
            <Text style={[styles.subtitle, { color: colors.muted }]}>Integrations + startup skills library</Text>
          </View>
          <View style={[styles.connectedBadge, { backgroundColor: colors.success + "20" }]}>
            <Text style={[styles.connectedNum, { color: colors.success }]}>{connectedCount}</Text>
            <Text style={[styles.connectedLabel, { color: colors.muted }]}>connected</Text>
          </View>
        </View>

        {/* Soul Card */}
        <View style={[styles.soulCard, { backgroundColor: colors.surface, borderColor: colors.border, marginHorizontal: 16, marginTop: 16 }]}>
          <View style={styles.soulHeader}>
            <Text style={styles.soulIcon}>🧬</Text>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={[styles.soulTitle, { color: colors.foreground }]}>Startup Soul</Text>
              <Text style={[styles.soulDesc, { color: colors.muted }]}>{state.soul.positioning}</Text>
            </View>
            <View style={[styles.toneBadge, { backgroundColor: colors.primary + "15" }]}>
              <Text style={[styles.toneText, { color: colors.primary }]}>{state.soul.tone}</Text>
            </View>
          </View>
          <View style={styles.soulValues}>
            {state.soul.values.map((v, i) => (
              <View key={i} style={[styles.valueChip, { backgroundColor: colors.border }]}>
                <Text style={[styles.valueChipText, { color: colors.foreground }]}>{v}</Text>
              </View>
            ))}
          </View>
          <Text style={[styles.soulInsight, { color: colors.muted }]}>
            💡 {state.soul.uniqueInsight}
          </Text>
        </View>

        {/* Integrations */}
        <Text style={[styles.sectionTitle, { color: colors.foreground, marginHorizontal: 16, marginTop: 20, marginBottom: 12 }]}>
          Integrations
        </Text>

        {state.integrations.map(integration => (
          <View
            key={integration.id}
            style={[styles.integrationCard, { backgroundColor: colors.surface, borderColor: integration.connected ? colors.success : colors.border, marginHorizontal: 16, marginBottom: 12 }]}
          >
            <View style={styles.integrationHeader}>
              <Text style={styles.integrationIcon}>{integration.icon}</Text>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={[styles.integrationName, { color: colors.foreground }]}>{integration.name}</Text>
                <Text style={[styles.integrationDesc, { color: colors.muted }]}>{integration.description}</Text>
              </View>
              <View style={[styles.statusDot, { backgroundColor: integration.connected ? colors.success : colors.muted }]} />
            </View>

            <View style={styles.integrationStatus}>
              <Text style={[styles.statusText, { color: integration.connected ? colors.success : colors.muted }]}>
                {integration.connected ? "Connected" : "Disconnected"}
              </Text>
              {integration.lastSyncAt && integration.connected && (
                <Text style={[styles.syncText, { color: colors.muted }]}>
                  · Last sync: {new Date(integration.lastSyncAt).toLocaleDateString()}
                </Text>
              )}
            </View>

            <View style={styles.integrationActions}>
              {!integration.connected ? (
                <Pressable
                  onPress={() => openConfig(integration)}
                  style={({ pressed }) => [styles.connectBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
                >
                  <Text style={styles.connectBtnText}>Connect</Text>
                </Pressable>
              ) : (
                <>
                  <Pressable
                    onPress={() => openConfig(integration)}
                    style={({ pressed }) => [styles.configBtn, { borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}
                  >
                    <Text style={[styles.configBtnText, { color: colors.foreground }]}>Settings</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => disconnect(integration)}
                    style={({ pressed }) => [styles.configBtn, { borderColor: "#FF6B6B", opacity: pressed ? 0.7 : 1 }]}
                  >
                    <Text style={[styles.configBtnText, { color: "#FF6B6B" }]}>Disconnect</Text>
                  </Pressable>
                </>
              )}
            </View>
          </View>
        ))}

        {/* Skills Library */}
        <Text style={[styles.sectionTitle, { color: colors.foreground, marginHorizontal: 16, marginTop: 8, marginBottom: 12 }]}>
          Skills Library · {state.skills.filter(s => s.used).length}/{state.skills.length} used
        </Text>

        {/* Category Filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
          {categories.map(cat => (
            <Pressable
              key={cat}
              onPress={() => setSelectedCategory(cat)}
              style={({ pressed }) => [
                styles.categoryChip,
                {
                  backgroundColor: selectedCategory === cat
                    ? (cat === "all" ? colors.foreground : CATEGORY_COLORS[cat as SkillCategory])
                    : colors.surface,
                  borderColor: cat === "all" ? colors.border : CATEGORY_COLORS[cat as SkillCategory],
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Text style={[styles.categoryChipText, { color: selectedCategory === cat ? "#fff" : (cat === "all" ? colors.foreground : CATEGORY_COLORS[cat as SkillCategory]) }]}>
                {cat === "all" ? "All" : SKILL_CATEGORY_LABELS[cat as SkillCategory]}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Skills Grid */}
        <View style={{ paddingHorizontal: 16, gap: 10 }}>
          {filteredSkills.map(skill => {
            const missingInteg = skill.requiredIntegrations.filter(id => !state.integrations.find(i => i.id === id)?.connected);
            const isLocked = missingInteg.length > 0;
            const catColor = CATEGORY_COLORS[skill.category];
            return (
              <View
                key={skill.id}
                style={[
                  styles.skillCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: skill.used ? colors.success : isLocked ? colors.border : catColor + "40",
                    opacity: isLocked ? 0.7 : 1,
                  },
                ]}
              >
                <View style={styles.skillHeader}>
                  <View style={[styles.skillCatBadge, { backgroundColor: catColor + "20" }]}>
                    <Text style={[styles.skillCatText, { color: catColor }]}>{SKILL_CATEGORY_LABELS[skill.category]}</Text>
                  </View>
                  <View style={styles.skillMeta}>
                    <Text style={[styles.skillHours, { color: colors.muted }]}>{skill.estimatedHours}h</Text>
                    {skill.used && <Text style={styles.skillUsedIcon}>✅</Text>}
                    {isLocked && <Text style={styles.skillLockIcon}>🔒</Text>}
                  </View>
                </View>

                <Text style={[styles.skillName, { color: colors.foreground }]}>{skill.name}</Text>
                <Text style={[styles.skillDesc, { color: colors.muted }]}>{skill.description}</Text>

                {skill.requiredIntegrations.length > 0 && (
                  <View style={styles.skillIntegRow}>
                    {skill.requiredIntegrations.map(id => {
                      const integ = state.integrations.find(i => i.id === id);
                      return (
                        <View key={id} style={[styles.skillIntegChip, { backgroundColor: integ?.connected ? colors.success + "20" : colors.border }]}>
                          <Text style={[styles.skillIntegText, { color: integ?.connected ? colors.success : colors.muted }]}>
                            {integ?.icon} {integ?.name}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                )}

                <Pressable
                  onPress={() => useSkill(skill)}
                  style={({ pressed }) => [
                    styles.useSkillBtn,
                    { backgroundColor: skill.used ? colors.success + "20" : isLocked ? colors.border : catColor, opacity: pressed ? 0.8 : 1 },
                  ]}
                >
                  <Text style={[styles.useSkillBtnText, { color: skill.used ? colors.success : isLocked ? colors.muted : "#fff" }]}>
                    {skill.used ? "Used" : isLocked ? "Connect integration to unlock" : "Use Skill"}
                  </Text>
                </Pressable>
              </View>
            );
          })}
        </View>

      </ScrollView>

      {/* Integration Config Modal */}
      {configModal && (
        <Modal visible={!!configModal} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.modalTitle, { color: colors.foreground }]}>
                {configModal.icon} Configure {configModal.name}
              </Text>
              <Text style={[styles.modalSubtitle, { color: colors.muted }]}>{configModal.description}</Text>

              {Object.keys(configModal.config).map(key => (
                <View key={key} style={{ marginBottom: 12 }}>
                  <Text style={[styles.modalLabel, { color: colors.muted }]}>
                    {CONFIG_FIELD_LABELS[configModal.id]?.[key] || key}
                  </Text>
                  <TextInput
                    style={[styles.modalInput, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.background }]}
                    placeholder={`Enter ${CONFIG_FIELD_LABELS[configModal.id]?.[key] || key}`}
                    placeholderTextColor={colors.muted}
                    secureTextEntry={key.toLowerCase().includes("key")}
                    value={configValues[key] || ""}
                    onChangeText={v => setConfigValues(prev => ({ ...prev, [key]: v }))}
                  />
                </View>
              ))}

              <View style={styles.modalActions}>
                <Pressable onPress={() => setConfigModal(null)} style={[styles.modalBtn, { backgroundColor: colors.border }]}>
                  <Text style={[styles.modalBtnText, { color: colors.foreground }]}>Cancel</Text>
                </Pressable>
                <Pressable onPress={saveConfig} style={[styles.modalBtn, { backgroundColor: colors.primary }]}>
                  <Text style={[styles.modalBtnText, { color: "#fff" }]}>Connect</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      )}

      {/* Skill Template Modal */}
      {skillModal && (
        <Modal visible={!!skillModal} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.modalTitle, { color: colors.foreground }]}>{skillModal.name}</Text>
              <Text style={[styles.modalSubtitle, { color: colors.muted }]}>Skill template activated (+20 XP)</Text>
              <View style={[styles.templateBox, { backgroundColor: colors.background, borderColor: colors.border }]}>
                <Text style={[styles.templateText, { color: colors.foreground }]}>{skillModal.template}</Text>
              </View>
              <Pressable
                onPress={() => setSkillModal(null)}
                style={[styles.modalBtn, { backgroundColor: colors.primary, marginTop: 12 }]}
              >
                <Text style={[styles.modalBtnText, { color: "#fff" }]}>Done</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12, borderBottomWidth: 0.5 },
  title: { fontSize: 22, fontWeight: "800" },
  subtitle: { fontSize: 13, marginTop: 2 },
  connectedBadge: { alignItems: "center", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  connectedNum: { fontSize: 20, fontWeight: "800" },
  connectedLabel: { fontSize: 11, fontWeight: "600" },
  soulCard: { borderRadius: 14, padding: 14, borderWidth: 1 },
  soulHeader: { flexDirection: "row", alignItems: "flex-start" },
  soulIcon: { fontSize: 24 },
  soulTitle: { fontSize: 15, fontWeight: "700" },
  soulDesc: { fontSize: 12, marginTop: 2, lineHeight: 17 },
  toneBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  toneText: { fontSize: 11, fontWeight: "700" },
  soulValues: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 10 },
  valueChip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  valueChipText: { fontSize: 12, fontWeight: "600" },
  soulInsight: { fontSize: 12, marginTop: 10, fontStyle: "italic", lineHeight: 17 },
  sectionTitle: { fontSize: 17, fontWeight: "700" },
  integrationCard: { borderRadius: 14, padding: 14, borderWidth: 1.5 },
  integrationHeader: { flexDirection: "row", alignItems: "flex-start" },
  integrationIcon: { fontSize: 28 },
  integrationName: { fontSize: 15, fontWeight: "700" },
  integrationDesc: { fontSize: 12, marginTop: 2, lineHeight: 17 },
  statusDot: { width: 10, height: 10, borderRadius: 5, marginTop: 4 },
  integrationStatus: { flexDirection: "row", alignItems: "center", marginTop: 10 },
  statusText: { fontSize: 12, fontWeight: "700" },
  syncText: { fontSize: 12, marginLeft: 4 },
  integrationActions: { flexDirection: "row", gap: 8, marginTop: 10 },
  connectBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: "center" },
  connectBtnText: { color: "#fff", fontSize: 14, fontWeight: "700" },
  configBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, borderWidth: 1, alignItems: "center" },
  configBtnText: { fontSize: 13, fontWeight: "700" },
  categoryChip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 18, borderWidth: 1.5 },
  categoryChipText: { fontSize: 12, fontWeight: "700" },
  skillCard: { borderRadius: 12, padding: 12, borderWidth: 1.5 },
  skillHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 },
  skillCatBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  skillCatText: { fontSize: 11, fontWeight: "700" },
  skillMeta: { flexDirection: "row", alignItems: "center", gap: 6 },
  skillHours: { fontSize: 12, fontWeight: "600" },
  skillUsedIcon: { fontSize: 14 },
  skillLockIcon: { fontSize: 14 },
  skillName: { fontSize: 14, fontWeight: "700", marginBottom: 4 },
  skillDesc: { fontSize: 12, lineHeight: 17, marginBottom: 8 },
  skillIntegRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 8 },
  skillIntegChip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  skillIntegText: { fontSize: 11, fontWeight: "600" },
  useSkillBtn: { paddingVertical: 9, borderRadius: 9, alignItems: "center" },
  useSkillBtnText: { fontSize: 13, fontWeight: "700" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalCard: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, borderWidth: 1 },
  modalTitle: { fontSize: 18, fontWeight: "800", marginBottom: 4 },
  modalSubtitle: { fontSize: 13, marginBottom: 16 },
  modalLabel: { fontSize: 12, fontWeight: "700", marginBottom: 6 },
  modalInput: { borderWidth: 1, borderRadius: 10, padding: 12, fontSize: 14, marginBottom: 4 },
  modalActions: { flexDirection: "row", gap: 10, marginTop: 12 },
  modalBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  modalBtnText: { fontSize: 14, fontWeight: "700" },
  templateBox: { borderRadius: 10, padding: 14, borderWidth: 1, marginTop: 8 },
  templateText: { fontSize: 13, lineHeight: 20 },
});
