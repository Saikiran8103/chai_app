import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef, useState } from "react";
import {
  Animated,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/hooks/useTheme";

type Props = {
  onAdd: (name: string, price: number) => void;
};

export function AddItemBar({ onAdd }: Props) {
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  const [itemName, setItemName] = useState("");
  const [itemPrice, setItemPrice] = useState("");
  const [nameError, setNameError] = useState(false);
  const [priceError, setPriceError] = useState(false);

  const priceRef = useRef<TextInput>(null);
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 6, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -6, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 4, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const pressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.9, useNativeDriver: true, speed: 30 }).start();
  };

  const pressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 30 }).start();
  };

  const handleAdd = () => {
    const name = itemName.trim();
    const price = parseFloat(itemPrice.replace(",", "."));
    let hasError = false;

    if (!name) { setNameError(true); hasError = true; } else setNameError(false);
    if (!itemPrice || isNaN(price) || price <= 0) { setPriceError(true); hasError = true; } else setPriceError(false);

    if (hasError) {
      shake();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onAdd(name, price);
    setItemName("");
    setItemPrice("");
    setNameError(false);
    setPriceError(false);
    Keyboard.dismiss();
  };

  const btnBg = isDark ? "#FFFFFF" : "#000000";
  const btnIcon = isDark ? "#000000" : "#FFFFFF";

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: theme.background,
          borderTopColor: theme.border,
          paddingBottom: Math.max(insets.bottom, 14),
          transform: [{ translateX: shakeAnim }],
        },
      ]}
    >
      <View style={styles.inputRow}>
        <TextInput
          value={itemName}
          onChangeText={(t) => { setItemName(t); if (t.trim()) setNameError(false); }}
          placeholder="item name"
          placeholderTextColor={theme.textTertiary}
          returnKeyType="next"
          onSubmitEditing={() => priceRef.current?.focus()}
          blurOnSubmit={false}
          style={[
            styles.nameInput,
            {
              backgroundColor: theme.inputBackground,
              color: theme.text,
              borderColor: nameError ? theme.destructive : "transparent",
              borderWidth: nameError ? 1.5 : 0,
              fontFamily: "Inter_400Regular",
            },
          ]}
        />
        <TextInput
          ref={priceRef}
          value={itemPrice}
          onChangeText={(t) => { setItemPrice(t); if (t) setPriceError(false); }}
          placeholder="₹ price"
          placeholderTextColor={theme.textTertiary}
          keyboardType="decimal-pad"
          returnKeyType="done"
          onSubmitEditing={handleAdd}
          style={[
            styles.priceInput,
            {
              backgroundColor: theme.inputBackground,
              color: theme.text,
              borderColor: priceError ? theme.destructive : "transparent",
              borderWidth: priceError ? 1.5 : 0,
              fontFamily: "SpaceMono_400Regular",
            },
          ]}
        />
        <Pressable onPress={handleAdd} onPressIn={pressIn} onPressOut={pressOut}>
          <Animated.View
            style={[
              styles.addButton,
              { backgroundColor: btnBg, transform: [{ scale: scaleAnim }] },
            ]}
          >
            <Feather name="plus" size={22} color={btnIcon} />
          </Animated.View>
        </Pressable>
      </View>
      {(nameError || priceError) && (
        <Text style={[styles.errorText, { color: theme.destructive, fontFamily: "SpaceMono_400Regular" }]}>
          {nameError && priceError
            ? "enter name and price"
            : nameError ? "enter item name" : "enter valid price"}
        </Text>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    paddingTop: 14,
    paddingHorizontal: 16,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  nameInput: {
    flex: 1,
    height: 48,
    borderRadius: 4,
    paddingHorizontal: 14,
    fontSize: 14,
  },
  priceInput: {
    width: 100,
    height: 48,
    borderRadius: 4,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    fontSize: 10,
    letterSpacing: 0.5,
    marginTop: 8,
    marginLeft: 2,
  },
});
