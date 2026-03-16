import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef, useState } from "react";
import {
  Animated,
  Keyboard,
  Platform,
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
  const { theme } = useTheme();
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
    Animated.spring(scaleAnim, {
      toValue: 0.92,
      useNativeDriver: true,
      speed: 30,
    }).start();
  };

  const pressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 30,
    }).start();
  };

  const handleAdd = () => {
    const name = itemName.trim();
    const price = parseFloat(itemPrice.replace(",", "."));
    let hasError = false;

    if (!name) {
      setNameError(true);
      hasError = true;
    } else {
      setNameError(false);
    }

    if (!itemPrice || isNaN(price) || price <= 0) {
      setPriceError(true);
      hasError = true;
    } else {
      setPriceError(false);
    }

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

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: theme.surface,
          borderTopColor: theme.border,
          paddingBottom: Math.max(insets.bottom, 12),
          transform: [{ translateX: shakeAnim }],
        },
      ]}
    >
      <View style={styles.inputRow}>
        <TextInput
          value={itemName}
          onChangeText={(t) => {
            setItemName(t);
            if (t.trim()) setNameError(false);
          }}
          placeholder="Item name"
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
            },
          ]}
        />
        <TextInput
          ref={priceRef}
          value={itemPrice}
          onChangeText={(t) => {
            setItemPrice(t);
            if (t) setPriceError(false);
          }}
          placeholder="₹ Price"
          placeholderTextColor={theme.textTertiary}
          keyboardType="decimal-pad"
          returnKeyType={Platform.OS === "ios" ? "done" : "next"}
          onSubmitEditing={handleAdd}
          style={[
            styles.priceInput,
            {
              backgroundColor: theme.inputBackground,
              color: theme.text,
              borderColor: priceError ? theme.destructive : "transparent",
              borderWidth: priceError ? 1.5 : 0,
            },
          ]}
        />
        <Pressable
          onPress={handleAdd}
          onPressIn={pressIn}
          onPressOut={pressOut}
        >
          <Animated.View
            style={[
              styles.addButton,
              {
                backgroundColor: theme.primary,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <Feather name="plus" size={22} color="#fff" />
          </Animated.View>
        </Pressable>
      </View>
      {(nameError || priceError) && (
        <Text style={[styles.errorText, { color: theme.destructive }]}>
          {nameError && priceError
            ? "Please enter a name and price"
            : nameError
            ? "Please enter an item name"
            : "Please enter a valid price"}
        </Text>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 12,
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
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  priceInput: {
    width: 90,
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 12,
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 6,
    marginLeft: 4,
  },
});
