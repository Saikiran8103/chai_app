import { Feather } from "@expo/vector-icons";
import * as FileSystem from "expo-file-system";
import { router } from "expo-router";
import * as Sharing from "expo-sharing";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getTodayDate, useHistoryDb } from "@/context/ExpenseContext";
import { useTheme } from "@/hooks/useTheme";
import * as XLSX from "xlsx";

type RangeOption = "week" | "month" | "year";

function getRange(option: RangeOption): { start: string; end: string; label: string } {
  const today = new Date();
  const end = getTodayDate();

  if (option === "week") {
    const start = new Date(today);
    start.setDate(today.getDate() - 6);
    return { start: fmt(start), end, label: "Last 7 Days" };
  }
  if (option === "month") {
    const start = new Date(today.getFullYear(), today.getMonth(), 1);
    return { start: fmt(start), end, label: "This Month" };
  }
  const start = new Date(today.getFullYear(), 0, 1);
  return { start: fmt(start), end, label: "This Year" };
}

function fmt(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatReadableDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function ExportScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { getExpensesByRange } = useHistoryDb();
  const [exporting, setExporting] = useState<RangeOption | null>(null);

  const handleExport = async (option: RangeOption) => {
    setExporting(option);
    try {
      const { start, end, label } = getRange(option);
      const items = await getExpensesByRange(start, end);

      if (items.length === 0) {
        alert("No expenses found for this period.");
        return;
      }

      const grouped: Record<string, typeof items> = {};
      for (const item of items) {
        if (!grouped[item.date]) grouped[item.date] = [];
        grouped[item.date].push(item);
      }

      const wb = XLSX.utils.book_new();

      const summaryRows: (string | number)[][] = [
        ["Date", "Items", "Total (₹)"],
      ];
      for (const date of Object.keys(grouped).sort()) {
        const dayItems = grouped[date];
        const total = dayItems.reduce((s, i) => s + i.price, 0);
        summaryRows.push([
          formatReadableDate(date),
          dayItems.length,
          parseFloat(total.toFixed(2)),
        ]);
      }
      const grandTotal = items.reduce((s, i) => s + i.price, 0);
      summaryRows.push(["", "TOTAL", parseFloat(grandTotal.toFixed(2))]);
      const summarySheet = XLSX.utils.aoa_to_sheet(summaryRows);
      summarySheet["!cols"] = [{ wch: 18 }, { wch: 8 }, { wch: 12 }];
      XLSX.utils.book_append_sheet(wb, summarySheet, "Summary");

      const detailRows: (string | number)[][] = [
        ["Date", "Item", "Price (₹)"],
      ];
      for (const item of items) {
        detailRows.push([
          formatReadableDate(item.date),
          item.name,
          parseFloat(item.price.toFixed(2)),
        ]);
      }
      const detailSheet = XLSX.utils.aoa_to_sheet(detailRows);
      detailSheet["!cols"] = [{ wch: 18 }, { wch: 28 }, { wch: 12 }];
      XLSX.utils.book_append_sheet(wb, detailSheet, "All Items");

      const wbOut = XLSX.write(wb, { type: "base64", bookType: "xlsx" });
      const safeLabel = label.replace(/\s+/g, "_");
      const fileName = `ChaiPrice_${safeLabel}_${end}.xlsx`;
      const fileUri = FileSystem.documentDirectory + fileName;

      await FileSystem.writeAsStringAsync(fileUri, wbOut, {
        encoding: FileSystem.EncodingType.Base64,
      });

      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(fileUri, {
          mimeType:
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          dialogTitle: `Export: ${label}`,
        });
      } else {
        alert(`File saved to: ${fileUri}`);
      }
    } catch (e) {
      console.error(e);
      alert("Export failed. Please try again.");
    } finally {
      setExporting(null);
    }
  };

  const options: { key: RangeOption; icon: string; title: string; subtitle: string }[] =
    [
      {
        key: "week",
        icon: "calendar",
        title: "LAST 7 DAYS",
        subtitle: "Weekly spending overview",
      },
      {
        key: "month",
        icon: "calendar",
        title: "THIS MONTH",
        subtitle: "Full month breakdown",
      },
      {
        key: "year",
        icon: "calendar",
        title: "THIS YEAR",
        subtitle: "All expenses this year",
      },
    ];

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
        <Text style={[styles.headerTitle, { color: theme.text }]}>EXPORT</Text>
        <View style={styles.headerRight} />
      </View>

      <View style={styles.body}>
        <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
          CHOOSE PERIOD
        </Text>
        <Text style={[styles.sectionDesc, { color: theme.textTertiary }]}>
          exports as .xlsx — open in Google Sheets or Excel
        </Text>

        <View style={styles.options}>
          {options.map((opt) => {
            const isLoading = exporting === opt.key;
            const disabled = exporting !== null;
            return (
              <Pressable
                key={opt.key}
                onPress={() => handleExport(opt.key)}
                disabled={disabled}
                style={({ pressed }) => [
                  styles.optionCard,
                  {
                    backgroundColor: theme.card,
                    borderColor: theme.border,
                    opacity: disabled && !isLoading ? 0.4 : pressed ? 0.7 : 1,
                  },
                ]}
              >
                <View style={styles.optionLeft}>
                  <Text style={[styles.optionTitle, { color: theme.text }]}>
                    {opt.title}
                  </Text>
                  <Text style={[styles.optionSubtitle, { color: theme.textSecondary }]}>
                    {opt.subtitle}
                  </Text>
                </View>
                {isLoading ? (
                  <ActivityIndicator size="small" color={theme.text} />
                ) : (
                  <Feather name="download" size={18} color={theme.textSecondary} />
                )}
              </Pressable>
            );
          })}
        </View>

        <View style={[styles.infoBox, { borderColor: theme.border }]}>
          <Feather name="info" size={13} color={theme.textTertiary} />
          <Text style={[styles.infoText, { color: theme.textTertiary }]}>
            The file includes a daily summary sheet and a full itemised list. Open
            it in Google Sheets, Microsoft Excel, or any spreadsheet app.
          </Text>
        </View>
      </View>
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
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 14,
    fontFamily: "SpaceMono_700Bold",
    letterSpacing: 3,
  },
  headerRight: { width: 36 },
  body: {
    flex: 1,
    padding: 20,
  },
  sectionLabel: {
    fontSize: 10,
    fontFamily: "SpaceMono_700Bold",
    letterSpacing: 2,
    marginBottom: 6,
  },
  sectionDesc: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginBottom: 24,
  },
  options: {
    gap: 12,
  },
  optionCard: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 18,
    borderRadius: 4,
    borderWidth: 1,
  },
  optionLeft: { flex: 1 },
  optionTitle: {
    fontSize: 13,
    fontFamily: "SpaceMono_700Bold",
    letterSpacing: 1.5,
    marginBottom: 5,
  },
  optionSubtitle: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  infoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginTop: 32,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 4,
    borderWidth: 1,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
});
