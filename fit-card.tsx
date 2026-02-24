import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useColors } from "@/hooks/use-colors";
import type { FitResult } from "@/lib/store";

interface FitCardProps {
  title: string;
  abbreviation: string;
  result: FitResult | null;
  color: string;
}

export function FitCard({ title, abbreviation, result, color }: FitCardProps) {
  const colors = useColors();
  const score = result?.score ?? 0;
  const rating = result?.rating ?? "Not Set";

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.header}>
        <View style={[styles.badge, { backgroundColor: color + "20" }]}>
          <Text style={[styles.abbr, { color }]}>{abbreviation}</Text>
        </View>
        <View style={styles.info}>
          <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={1}>{title}</Text>
          <Text style={[styles.rating, { color: colors.muted }]}>{rating}</Text>
        </View>
        <Text style={[styles.score, { color }]}>{Math.round(score * 100)}</Text>
      </View>
      <View style={[styles.barBg, { backgroundColor: colors.border }]}>
        <View style={[styles.barFill, { width: `${Math.round(score * 100)}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  badge: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  abbr: {
    fontSize: 14,
    fontWeight: "800",
  },
  info: {
    flex: 1,
    marginLeft: 10,
  },
  title: {
    fontSize: 13,
    fontWeight: "600",
  },
  rating: {
    fontSize: 11,
    marginTop: 2,
  },
  score: {
    fontSize: 24,
    fontWeight: "800",
  },
  barBg: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  barFill: {
    height: 6,
    borderRadius: 3,
  },
});
