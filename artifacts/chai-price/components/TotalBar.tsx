import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/hooks/useTheme";

type Props = {
  total: number;
  count: number;
};

export function TotalBar({ total, count }: Props) {
  const { theme } = useTheme();
  const formatted = total % 1 === 0 ? total.toString() : total.toFixed(2);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.totalBg,
          borderColor: theme.border,
        },
      ]}
    >
      <Text style={[styles.label, { color: theme.textSecondary }]}>
        TOTAL TODAY
        {count > 0 ? (
          <Text style={[styles.count, { color: theme.textTertiary }]}>
            {"  ·  "}
            {count} {count === 1 ? "item" : "items"}
          </Text>
        ) : null}
      </Text>
      <Text style={[styles.amount, { color: theme.text }]}>
        ₹{formatted}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginHorizontal: 16,
    marginVertical: 14,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderRadius: 4,
    borderWidth: 1,
  },
  label: {
    fontSize: 9,
    fontFamily: "SpaceMono_400Regular",
    letterSpacing: 1.5,
  },
  count: {
    fontSize: 9,
    fontFamily: "SpaceMono_400Regular",
    letterSpacing: 1,
  },
  amount: {
    fontSize: 24,
    fontFamily: "SpaceMono_700Bold",
    letterSpacing: -0.5,
  },
});
