import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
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
import { ExpenseItem, useHistoryDb } from "@/context/ExpenseContext";
import { useTheme } from "@/hooks/useTheme";

function formatDateHeading(dateStr: string): { line1: string; line2: string } {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const weekday = date.toLocaleDateString("en-IN", { weekday: "long" }).toUpperCase();
  const dayMonth = date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).toUpperCase();
  return { line1: weekday, line2: dayMonth };
}

function ItemRow({ item }: { item: ExpenseItem }) {
  const { theme } = useTheme();
  const price = item.price % 1 === 0 ? item.price : item.price.toFixed(2);
  return (
    <View
      style={[
        styles.row,
        { backgroundColor: theme.surface, borderBottomColor: theme.border },
      ]}
    >
      <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>
        {item.name}
      </Text>
      <Text style={[styles.price, { color: theme.text }]}>₹{price}</Text>
    </View>
  );
}

export default function DayDetailScreen() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { getExpensesByDate } = useHistoryDb();
  const [items, setItems] = useState<ExpenseItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!date) return;
    setLoading(true);
    try {
      const data = await getExpensesByDate(date);
      setItems(data);
    } finally {
      setLoading(false);
    }
  }, [date, getExpensesByDate]);

  useEffect(() => { load(); }, [load]);

  const total = items.reduce((sum, item) => sum + item.price, 0);
  const totalStr = total % 1 === 0 ? total.toString() : total.toFixed(2);
  const heading = date ? formatDateHeading(date) : { line1: "", line2: "" };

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
          style={({ pressed }) => [styles.backBtn, { opacity: pressed ? 0.4 : 1 }]}
        >
          <Feather name="arrow-left" size={20} color={theme.text} />
        </Pressable>
        <View style={styles.titleBlock}>
          <Text style={[styles.headerLine1, { color: theme.text }]}>{heading.line1}</Text>
          <Text style={[styles.headerLine2, { color: theme.textSecondary }]}>{heading.line2}</Text>
        </View>
        <View style={styles.headerRight} />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={theme.text} />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => <ItemRow item={item} />}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                no items for this day
              </Text>
            </View>
          }
          ListFooterComponent={
            items.length > 0 ? (
              <View
                style={[
                  styles.totalRow,
                  { borderColor: theme.border },
                ]}
              >
                <View>
                  <Text style={[styles.totalLabel, { color: theme.textSecondary }]}>TOTAL</Text>
                  <Text style={[styles.totalCount, { color: theme.textTertiary }]}>
                    {items.length} {items.length === 1 ? "item" : "items"}
                  </Text>
                </View>
                <Text style={[styles.totalAmount, { color: theme.text }]}>
                  ₹{totalStr}
                </Text>
              </View>
            ) : null
          }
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
  backBtn: { width: 36, alignItems: "flex-start", justifyContent: "center" },
  titleBlock: { flex: 1, alignItems: "center" },
  headerLine1: {
    fontSize: 12,
    fontFamily: "SpaceMono_700Bold",
    letterSpacing: 2,
  },
  headerLine2: {
    fontSize: 9,
    fontFamily: "SpaceMono_400Regular",
    letterSpacing: 1,
    marginTop: 3,
  },
  headerRight: { width: 36 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  emptyText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
  },
  name: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    marginRight: 12,
  },
  price: {
    fontSize: 15,
    fontFamily: "SpaceMono_700Bold",
    minWidth: 60,
    textAlign: "right",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 14,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderRadius: 4,
    borderWidth: 1,
  },
  totalLabel: {
    fontSize: 9,
    fontFamily: "SpaceMono_700Bold",
    letterSpacing: 2,
  },
  totalCount: {
    fontSize: 9,
    fontFamily: "SpaceMono_400Regular",
    letterSpacing: 1,
    marginTop: 3,
  },
  totalAmount: {
    fontSize: 26,
    fontFamily: "SpaceMono_700Bold",
    letterSpacing: -0.5,
  },
});
