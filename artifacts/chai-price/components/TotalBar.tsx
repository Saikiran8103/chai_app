import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/hooks/useTheme";

type Props = {
  total: number;
  count: number;
};

export function TotalBar({ total, count }: Props) {
  const { theme } = useTheme();

  const formatted =
    total % 1 === 0 ? total.toString() : total.toFixed(2);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.totalBg,
          borderColor: theme.totalBorder,
        },
      ]}
    >
      <Text style={[styles.label, { color: theme.textSecondary }]}>
        Total Today
        {count > 0 ? (
          <Text style={[styles.count, { color: theme.textTertiary }]}>
            {"  "}
            {count} {count === 1 ? "item" : "items"}
          </Text>
        ) : null}
      </Text>
      <Text style={[styles.amount, { color: theme.primary }]}>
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
    marginVertical: 12,
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  label: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  count: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  amount: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
});
