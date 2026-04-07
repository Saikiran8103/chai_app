import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DaySummary, getTodayDate, useHistoryDb } from "@/context/ExpenseContext";
import { useTheme } from "@/hooks/useTheme";

let DateTimePickerAndroid: any = null;
if (Platform.OS === "android") {
  try {
    DateTimePickerAndroid =
      require("@react-native-community/datetimepicker").DateTimePickerAndroid;
  } catch {}
}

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

  const weekday = date.toLocaleDateString("en-IN", { weekday: "long" }).toUpperCase();
  const dayMonth = date
    .toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })
    .toUpperCase();

  if (isSameDay(date, yesterday)) {
    return { primary: "YESTERDAY", secondary: dayMonth };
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
          backgroundColor: pressed ? theme.card : theme.surface,
          borderBottomColor: theme.border,
        },
      ]}
    >
      <View style={styles.rowLeft}>
        <Text style={[styles.rowPrimary, { color: theme.text }]}>{primary}</Text>
        <Text style={[styles.rowSecondary, { color: theme.textSecondary }]}>
          {secondary}
        </Text>
      </View>
      <View style={styles.rowRight}>
        <Text style={[styles.rowTotal, { color: theme.text }]}>₹{total}</Text>
        <Text style={[styles.rowCount, { color: theme.textTertiary }]}>
          {item.count} {item.count === 1 ? "ITEM" : "ITEMS"}
        </Text>
      </View>
      <Feather
        name="chevron-right"
        size={14}
        color={theme.textTertiary}
        style={styles.chevron}
      />
    </Pressable>
  );
}

function toDateString(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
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

  const openDatePicker = () => {
    if (DateTimePickerAndroid) {
      DateTimePickerAndroid.open({
        value: new Date(),
        maximumDate: new Date(),
        mode: "date",
        onChange: (_: any, selectedDate?: Date) => {
          if (selectedDate) {
            const dateStr = toDateString(selectedDate);
            router.push({ pathname: "/history/[date]", params: { date: dateStr } });
          }
        },
      });
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + 10,
            backgroundColor: theme.background,
            borderBottomColor: theme.border,
          },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.4 : 1 }]}
        >
          <Feather name="arrow-left" size={20} color={theme.text} />
        </Pressable>

        <Text style={[styles.headerTitle, { color: theme.text }]}>HISTORY</Text>

        <View style={styles.headerActions}>
          <Pressable
            onPress={openDatePicker}
            hitSlop={12}
            style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.4 : 1 }]}
          >
            <Feather name="calendar" size={19} color={theme.text} />
          </Pressable>
          <Pressable
            onPress={() => router.push("/export")}
            hitSlop={12}
            style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.4 : 1 }]}
          >
            <Feather name="share" size={19} color={theme.text} />
          </Pressable>
        </View>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={theme.text} />
        </View>
      ) : days.length === 0 ? (
        <View style={styles.center}>
          <View style={[styles.emptyIcon, { borderColor: theme.border }]}>
            <Feather name="calendar" size={28} color={theme.textTertiary} />
          </View>
          <Text style={[styles.emptyTitle, { color: theme.text }]}>NO HISTORY YET</Text>
          <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
            past days will appear here
          </Text>
        </View>
      ) : (
        <FlatList
          data={days}
          keyExtractor={(item) => item.date}
          renderItem={({ item }) => (
            <HistoryRow
              item={item}
              onPress={() =>
                router.push({ pathname: "/history/[date]", params: { date: item.date } })
              }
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
    borderBottomWidth: 1,
  },
  iconBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 14,
    fontFamily: "SpaceMono_700Bold",
    letterSpacing: 3,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 4,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 12,
    fontFamily: "SpaceMono_700Bold",
    textAlign: "center",
    letterSpacing: 3,
  },
  emptySubtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 17,
    borderBottomWidth: 1,
  },
  rowLeft: { flex: 1 },
  rowPrimary: {
    fontSize: 12,
    fontFamily: "SpaceMono_700Bold",
    letterSpacing: 2,
    marginBottom: 4,
  },
  rowSecondary: {
    fontSize: 10,
    fontFamily: "SpaceMono_400Regular",
    letterSpacing: 0.5,
  },
  rowRight: { alignItems: "flex-end", marginRight: 10 },
  rowTotal: {
    fontSize: 18,
    fontFamily: "SpaceMono_700Bold",
    letterSpacing: -0.5,
  },
  rowCount: {
    fontSize: 9,
    fontFamily: "SpaceMono_400Regular",
    marginTop: 3,
    letterSpacing: 1,
  },
  chevron: { opacity: 0.4 },
});
