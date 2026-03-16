import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DaySummary, useHistoryDb } from "@/context/ExpenseContext";
import { useTheme } from "@/hooks/useTheme";

function formatDateLabel(dateStr: string): { primary: string; secondary: string } {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const weekday = date.toLocaleDateString("en-IN", { weekday: "long" });
  const dayMonth = date.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

  if (isSameDay(date, yesterday)) {
    return { primary: "Yesterday", secondary: dayMonth };
  }

  return { primary: weekday, secondary: dayMonth };
}

function HistoryRow({ item, onPress }: { item: DaySummary; onPress: () => void }) {
  const { theme } = useTheme();
  const { primary, secondary } = formatDateLabel(item.date);
  const total = item.total % 1 === 0 ? item.total : item.total.toFixed(2);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: pressed ? theme.inputBackground : theme.surface,
          borderBottomColor: theme.border,
        },
      ]}
    >
      <View style={styles.rowLeft}>
        <Text style={[styles.rowPrimary, { color: theme.text }]}>{primary}</Text>
        <Text style={[styles.rowSecondary, { color: theme.textSecondary }]}>{secondary}</Text>
      </View>
      <View style={styles.rowRight}>
        <Text style={[styles.rowTotal, { color: theme.primary }]}>₹{total}</Text>
        <Text style={[styles.rowCount, { color: theme.textTertiary }]}>
          {item.count} {item.count === 1 ? "item" : "items"}
        </Text>
      </View>
      <Feather name="chevron-right" size={16} color={theme.textTertiary} style={styles.chevron} />
    </Pressable>
  );
}

export default function HistoryScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { getHistoryDates } = useHistoryDb();
  const [days, setDays] = useState<DaySummary[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getHistoryDates();
      setDays(data);
    } finally {
      setLoading(false);
    }
  }, [getHistoryDates]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + 8,
            backgroundColor: theme.surface,
            borderBottomColor: theme.border,
          },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          style={({ pressed }) => [styles.backBtn, { opacity: pressed ? 0.5 : 1 }]}
        >
          <Feather name="arrow-left" size={22} color={theme.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: theme.text }]}>History</Text>
        <View style={styles.headerRight} />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={theme.primary} />
        </View>
      ) : days.length === 0 ? (
        <View style={styles.center}>
          <View style={[styles.emptyIcon, { backgroundColor: theme.totalBg, borderColor: theme.totalBorder }]}>
            <Feather name="calendar" size={32} color={theme.primary} />
          </View>
          <Text style={[styles.emptyTitle, { color: theme.text }]}>No history yet</Text>
          <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
            Past days will appear here
          </Text>
        </View>
      ) : (
        <FlatList
          data={days}
          keyExtractor={(item) => item.date}
          renderItem={({ item }) => (
            <HistoryRow
              item={item}
              onPress={() => router.push({ pathname: "/history/[date]", params: { date: item.date } })}
            />
          )}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: {
    width: 36,
    alignItems: "flex-start",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
  },
  headerRight: { width: 36 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowLeft: { flex: 1 },
  rowPrimary: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    marginBottom: 3,
  },
  rowSecondary: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  rowRight: { alignItems: "flex-end", marginRight: 8 },
  rowTotal: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.3,
  },
  rowCount: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  chevron: { opacity: 0.5 },
});
