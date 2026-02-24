import React from "react";
import { View, Text } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { useColors } from "@/hooks/use-colors";

interface ScoreGaugeProps {
  score: number;
  size?: number;
  label?: string;
}

export function ScoreGauge({ score, size = 180, label }: ScoreGaugeProps) {
  const colors = useColors();
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(Math.max(score, 0), 1);
  const strokeDashoffset = circumference * (1 - progress);

  const getColor = (s: number) => {
    if (s >= 0.75) return colors.success;
    if (s >= 0.50) return colors.primary;
    if (s >= 0.25) return colors.warning;
    return colors.error;
  };

  return (
    <View style={{ alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.border}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={getColor(progress)}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={`${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={{ position: "absolute", alignItems: "center" }}>
        <Text style={{ fontSize: 36, fontWeight: "800", color: colors.foreground }}>
          {Math.round(progress * 100)}
        </Text>
        {label && (
          <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>{label}</Text>
        )}
      </View>
    </View>
  );
}
