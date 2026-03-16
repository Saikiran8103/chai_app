import { Feather } from "@expo/vector-icons";
import React, { useRef } from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Swipeable } from "react-native-gesture-handler";
import { useTheme } from "@/hooks/useTheme";
import { ExpenseItem } from "@/context/ExpenseContext";

type Props = {
  item: ExpenseItem;
  onDelete: (id: string) => void;
};

export function ExpenseRow({ item, onDelete }: Props) {
  const { theme } = useTheme();
  const swipeRef = useRef<Swipeable>(null);

  const renderRightActions = (
    progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>
  ) => {
    const scale = dragX.interpolate({
      inputRange: [-80, 0],
      outputRange: [1, 0.5],
      extrapolate: "clamp",
    });

    return (
      <Pressable
        onPress={() => {
          swipeRef.current?.close();
          onDelete(item.id);
        }}
        style={[styles.deleteAction, { backgroundColor: theme.destructive }]}
      >
        <Animated.View style={{ transform: [{ scale }] }}>
          <Feather name="trash-2" size={20} color="#fff" />
        </Animated.View>
      </Pressable>
    );
  };

  return (
    <Swipeable
      ref={swipeRef}
      renderRightActions={renderRightActions}
      friction={2}
      rightThreshold={40}
      overshootRight={false}
    >
      <View
        style={[
          styles.row,
          {
            backgroundColor: theme.surface,
            borderBottomColor: theme.border,
          },
        ]}
      >
        <Text
          style={[styles.name, { color: theme.text }]}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {item.name}
        </Text>
        <View style={styles.rightSide}>
          <Text style={[styles.price, { color: theme.primary }]}>
            ₹{item.price % 1 === 0 ? item.price : item.price.toFixed(2)}
          </Text>
          <Pressable
            onPress={() => onDelete(item.id)}
            hitSlop={12}
            style={({ pressed }) => [
              styles.trashBtn,
              { opacity: pressed ? 0.5 : 1 },
            ]}
          >
            <Feather name="trash-2" size={16} color={theme.textTertiary} />
          </Pressable>
        </View>
      </View>
    </Swipeable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  name: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    marginRight: 12,
  },
  rightSide: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  price: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    minWidth: 56,
    textAlign: "right",
  },
  trashBtn: {
    padding: 4,
  },
  deleteAction: {
    width: 72,
    justifyContent: "center",
    alignItems: "center",
  },
});
