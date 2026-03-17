import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useRef } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AddItemBar } from "@/components/AddItemBar";
import { EmptyState } from "@/components/EmptyState";
import { ExpenseRow } from "@/components/ExpenseRow";
import { TotalBar } from "@/components/TotalBar";
import { ExpenseItem, useExpenses } from "@/context/ExpenseContext";
import { useTheme } from "@/hooks/useTheme";

export default function HomeScreen() {
  const { items, total, addItem, deleteItem } = useExpenses();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList>(null);

  const handleAdd = async (name: string, price: number) => {
    await addItem(name, price);
    setTimeout(() => {
      listRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const renderItem = ({ item }: { item: ExpenseItem }) => (
    <ExpenseRow item={item} onDelete={deleteItem} />
  );

  const keyExtractor = (item: ExpenseItem) => String(item.id);

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: theme.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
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
            onPress={() => router.push("/history")}
            hitSlop={12}
            style={({ pressed }) => [
              styles.menuBtn,
              { opacity: pressed ? 0.4 : 1 },
            ]}
          >
            <Feather name="menu" size={20} color={theme.text} />
          </Pressable>

          <View style={styles.titleBlock}>
            <Text style={[styles.appTitle, { color: theme.text }]}>CHAI PRICE</Text>
            <Text style={[styles.appSubtitle, { color: theme.textSecondary }]}>
              {getTodayLabel()}
            </Text>
          </View>

          <View style={styles.menuPlaceholder} />
        </View>

        <FlatList
          ref={listRef}
          data={items}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          contentContainerStyle={
            items.length === 0 ? styles.emptyContent : styles.listContent
          }
          style={[styles.list, { backgroundColor: theme.background }]}
          ListEmptyComponent={<EmptyState />}
          ListFooterComponent={
            items.length > 0 ? (
              <TotalBar total={total} count={items.length} />
            ) : null
          }
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        />

        <AddItemBar onAdd={handleAdd} />
      </View>
    </KeyboardAvoidingView>
  );
}

function getTodayLabel(): string {
  const now = new Date();
  return now.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).toUpperCase();
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  menuBtn: {
    width: 36,
    alignItems: "flex-start",
    justifyContent: "center",
  },
  menuPlaceholder: { width: 36 },
  titleBlock: {
    flex: 1,
    alignItems: "center",
  },
  appTitle: {
    fontSize: 18,
    fontFamily: "SpaceMono_700Bold",
    letterSpacing: 3,
  },
  appSubtitle: {
    fontSize: 9,
    fontFamily: "SpaceMono_400Regular",
    marginTop: 3,
    letterSpacing: 1.5,
  },
  list: { flex: 1 },
  listContent: { paddingTop: 4 },
  emptyContent: { flex: 1 },
});
