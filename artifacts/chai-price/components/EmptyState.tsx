import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/hooks/useTheme";

export function EmptyState() {
  const { theme } = useTheme();
  return (
    <View style={styles.container}>
      <View
        style={[
          styles.iconContainer,
          { borderColor: theme.border },
        ]}
      >
        <Feather name="coffee" size={32} color={theme.textTertiary} />
      </View>
      <Text style={[styles.title, { color: theme.text, fontFamily: "SpaceMono_700Bold" }]}>
        NO EXPENSES YET
      </Text>
      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
        add your first item below
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  iconContainer: {
    width: 72,
    height: 72,
    borderRadius: 4,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 13,
    letterSpacing: 3,
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
});
