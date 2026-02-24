import React, { useMemo } from "react";
import { ScrollView, Text, View, StyleSheet } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useApp } from "@/lib/app-context";
import { useColors } from "@/hooks/use-colors";
import {
  getCustomerArchetype, getStartupTier, getLevelTitle,
  getXpToNextLevel, getCompositeScore,
} from "@/lib/store";

const TIER_DETAILS: Record<string, { icon: string; color: string; arrLabel: string; valLabel: string }> = {
  Pony: { icon: "🐴", color: "#A0522D", arrLabel: "<100K ARR", valLabel: "<$1M" },
  Centaur: { icon: "🏇", color: "#C0C0C0", arrLabel: "100K–1M ARR", valLabel: "$1M–$10M" },
  Pegasus: { icon: "🦅", color: "#FFD700", arrLabel: "1M–10M ARR", valLabel: "$10M–$100M" },
  Unicorn: { icon: "🦄", color: "#6C5CE7", arrLabel: "10M+ ARR", valLabel: "$100M+" },
};

const ARCH_DETAILS: Record<string, { icon: string; color: string; desc: string }> = {
  Flies: { icon: "🪰", color: "#8E8EA0", desc: "ARPU $1–$20 · 10M+ customers" },
  Mice: { icon: "🐭", color: "#00B894", desc: "ARPU $20–$500 · 500K customers" },
  Rabbits: { icon: "🐰", color: "#6C5CE7", desc: "ARPU $500–$5K · 50K customers" },
  Moose: { icon: "🫎", color: "#FF6B6B", desc: "ARPU $5K–$50K · 5K customers" },
  Elephants: { icon: "🐘", color: "#FDCB6E", desc: "ARPU $50K+ · 500 customers" },
};

const TIER_ORDER = ["Pony", "Centaur", "Pegasus", "Unicorn"];
const ARCH_ORDER = ["Flies", "Mice", "Rabbits", "Moose", "Elephants"];

export default function AchievementsScreen() {
  const { state } = useApp();
  const colors = useColors();

  const archetype = useMemo(() => getCustomerArchetype(state.bmfInputs.arpu), [state.bmfInputs.arpu]);
  const arr = state.bmfInputs.arpu * state.bmfInputs.totalCustomers * state.bmfInputs.capturePct;
  const tier = useMemo(() => getStartupTier(arr), [arr]);
  const composite = useMemo(() => getCompositeScore(state), [state.bmfResult, state.cbfResult, state.pcfResult, state.pmfResult]);
  const levelTitle = getLevelTitle(state.level);
  const xpProgress = getXpToNextLevel(state.xp);

  const earnedCount = state.badges.filter(b => b.earned).length;
  const totalBadges = state.badges.length;

  const activityBadges = state.badges.filter(b => b.category === "activity");
  const fitBadges = state.badges.filter(b => b.category === "fit");

  return (
    <ScreenContainer className="px-4 pt-2">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <Text style={[styles.pageTitle, { color: colors.foreground }]}>Achievements</Text>

        {/* Profile Card */}
        <View style={[styles.profileCard, { backgroundColor: colors.primary + "15", borderColor: colors.primary + "30" }]}>
          <View style={styles.profileTop}>
            <View style={styles.profileLevel}>
              <Text style={[styles.bigLevel, { color: colors.primary }]}>Lv.{state.level}</Text>
              <Text style={[styles.levelTitleText, { color: colors.foreground }]}>{levelTitle}</Text>
            </View>
            <View style={styles.profileStats}>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: colors.foreground }]}>{state.xp}</Text>
                <Text style={[styles.statLabel, { color: colors.muted }]}>XP</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: colors.warning }]}>{state.streak}🔥</Text>
                <Text style={[styles.statLabel, { color: colors.muted }]}>Streak</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: colors.success }]}>{earnedCount}/{totalBadges}</Text>
                <Text style={[styles.statLabel, { color: colors.muted }]}>Badges</Text>
              </View>
            </View>
          </View>
          <View style={[styles.xpBar, { backgroundColor: colors.border }]}>
            <View style={[styles.xpFill, { width: `${Math.round(xpProgress.progress * 100)}%`, backgroundColor: colors.primary }]} />
          </View>
          <Text style={[styles.xpHint, { color: colors.muted }]}>
            {state.xp - xpProgress.current} / {xpProgress.next - xpProgress.current} XP to next level
          </Text>
        </View>

        {/* Startup Tier */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Startup Tier</Text>
        <View style={styles.tierRow}>
          {TIER_ORDER.map(t => {
            const d = TIER_DETAILS[t];
            const isActive = t === tier;
            const isEarned = TIER_ORDER.indexOf(t) <= TIER_ORDER.indexOf(tier);
            return (
              <View
                key={t}
                style={[
                  styles.tierCard,
                  {
                    backgroundColor: isActive ? d.color + "20" : colors.surface,
                    borderColor: isActive ? d.color : colors.border,
                    opacity: isEarned ? 1 : 0.4,
                  },
                ]}
              >
                <Text style={styles.tierIcon}>{d.icon}</Text>
                <Text style={[styles.tierName, { color: isActive ? d.color : colors.foreground }]}>{t}</Text>
                <Text style={[styles.tierArr, { color: colors.muted }]}>{d.arrLabel}</Text>
              </View>
            );
          })}
        </View>

        {/* Customer Archetype */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Customer Archetype</Text>
        <Text style={[styles.sectionSubtitle, { color: colors.muted }]}>
          Based on Balfour's model: ARPU × customers in 1,000s to reach €100M revenue
        </Text>
        <View style={styles.archRow}>
          {ARCH_ORDER.map(a => {
            const d = ARCH_DETAILS[a];
            const isActive = a === archetype;
            return (
              <View
                key={a}
                style={[
                  styles.archCard,
                  {
                    backgroundColor: isActive ? d.color + "20" : colors.surface,
                    borderColor: isActive ? d.color : colors.border,
                  },
                ]}
              >
                <Text style={styles.archIcon}>{d.icon}</Text>
                <Text style={[styles.archName, { color: isActive ? d.color : colors.foreground }]}>{a}</Text>
                <Text style={[styles.archDesc, { color: colors.muted }]}>{d.desc}</Text>
                {isActive && (
                  <View style={[styles.activeDot, { backgroundColor: d.color }]}>
                    <Text style={styles.activeDotText}>Active</Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>

        {/* Four Fits Mastery */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Four Fits Mastery</Text>
        {(["bmf", "cbf", "pcf", "pmf"] as const).map(fit => {
          const fitColors: Record<string, string> = { bmf: "#FF6B6B", cbf: "#00D2D3", pcf: "#6C5CE7", pmf: "#00B894" };
          const fitNames: Record<string, string> = { bmf: "Business-Market", cbf: "Channel-Model", pcf: "Product-Channel", pmf: "Product-Market" };
          const badges = fitBadges.filter(b => b.id.startsWith(fit));
          const levels = ["Bronze", "Silver", "Gold", "Platinum"];
          const icons = ["🥉", "🥈", "🥇", "💎"];

          return (
            <View key={fit} style={[styles.fitMasteryCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.fitMasteryTitle, { color: fitColors[fit] }]}>{fitNames[fit]} Fit</Text>
              <View style={styles.fitMasteryRow}>
                {badges.map((badge, i) => (
                  <View
                    key={badge.id}
                    style={[
                      styles.masteryBadge,
                      { backgroundColor: badge.earned ? fitColors[fit] + "20" : colors.border + "40" },
                    ]}
                  >
                    <Text style={[styles.masteryIcon, { opacity: badge.earned ? 1 : 0.3 }]}>{icons[i]}</Text>
                    <Text style={[styles.masteryLevel, { color: badge.earned ? fitColors[fit] : colors.muted }]}>{levels[i]}</Text>
                  </View>
                ))}
              </View>
            </View>
          );
        })}

        {/* Activity Badges */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Activity Badges</Text>
        <View style={styles.activityGrid}>
          {activityBadges.map(badge => (
            <View
              key={badge.id}
              style={[
                styles.activityCard,
                {
                  backgroundColor: badge.earned ? colors.success + "15" : colors.surface,
                  borderColor: badge.earned ? colors.success + "40" : colors.border,
                },
              ]}
            >
              <Text style={[styles.activityIcon, { opacity: badge.earned ? 1 : 0.3 }]}>{badge.icon}</Text>
              <Text style={[styles.activityName, { color: badge.earned ? colors.foreground : colors.muted }]}>{badge.name}</Text>
              <Text style={[styles.activityDesc, { color: colors.muted }]}>{badge.description}</Text>
              {badge.earned && badge.earnedAt && (
                <Text style={[styles.earnedDate, { color: colors.success }]}>
                  {new Date(badge.earnedAt).toLocaleDateString()}
                </Text>
              )}
            </View>
          ))}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  pageTitle: { fontSize: 24, fontWeight: "800", marginBottom: 16 },
  profileCard: { borderRadius: 16, padding: 16, borderWidth: 1, marginBottom: 20 },
  profileTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  profileLevel: {},
  bigLevel: { fontSize: 32, fontWeight: "900" },
  levelTitleText: { fontSize: 14, fontWeight: "600", marginTop: 2 },
  profileStats: { flexDirection: "row", gap: 16 },
  statItem: { alignItems: "center" },
  statValue: { fontSize: 18, fontWeight: "800" },
  statLabel: { fontSize: 10, fontWeight: "600", marginTop: 2 },
  xpBar: { height: 8, borderRadius: 4, overflow: "hidden" },
  xpFill: { height: 8, borderRadius: 4 },
  xpHint: { fontSize: 11, marginTop: 6, textAlign: "center" },
  sectionTitle: { fontSize: 17, fontWeight: "700", marginBottom: 10, marginTop: 8 },
  sectionSubtitle: { fontSize: 12, marginBottom: 10, marginTop: -6 },
  tierRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  tierCard: { flex: 1, borderRadius: 12, padding: 10, borderWidth: 1.5, alignItems: "center" },
  tierIcon: { fontSize: 28, marginBottom: 4 },
  tierName: { fontSize: 12, fontWeight: "700" },
  tierArr: { fontSize: 9, marginTop: 2, textAlign: "center" },
  archRow: { gap: 8, marginBottom: 16 },
  archCard: { borderRadius: 12, padding: 12, borderWidth: 1, flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 4 },
  archIcon: { fontSize: 28 },
  archName: { fontSize: 14, fontWeight: "700", width: 70 },
  archDesc: { fontSize: 11, flex: 1 },
  activeDot: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  activeDotText: { color: "#fff", fontSize: 10, fontWeight: "700" },
  fitMasteryCard: { borderRadius: 12, padding: 12, borderWidth: 1, marginBottom: 10 },
  fitMasteryTitle: { fontSize: 14, fontWeight: "700", marginBottom: 8 },
  fitMasteryRow: { flexDirection: "row", gap: 8 },
  masteryBadge: { flex: 1, borderRadius: 10, padding: 10, alignItems: "center" },
  masteryIcon: { fontSize: 24, marginBottom: 4 },
  masteryLevel: { fontSize: 10, fontWeight: "700" },
  activityGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 20 },
  activityCard: { width: "47%", borderRadius: 12, padding: 12, borderWidth: 1 },
  activityIcon: { fontSize: 28, marginBottom: 6 },
  activityName: { fontSize: 13, fontWeight: "700" },
  activityDesc: { fontSize: 10, marginTop: 2 },
  earnedDate: { fontSize: 9, marginTop: 4, fontWeight: "600" },
});
