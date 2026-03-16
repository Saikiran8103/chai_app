import React, { useRef } from "react";
import {
  Animated,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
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
    <KeyboardAvoidingView style={styles.flex} behavior="padding" keyboardVerticalOffset={0}>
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
          <Text style={[styles.appTitle, { color: theme.primary }]}>Chai Price</Text>
          <Text style={[styles.appSubtitle, { color: theme.textSecondary }]}>
            {getTodayLabel()}
          </Text>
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
  });
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
  },
  appTitle: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  appSubtitle: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
    letterSpacing: 0.2,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingTop: 4,
  },
  emptyContent: {
    flex: 1,
  },
});
