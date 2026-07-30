import React, { useCallback, useState } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import { useFocusEffect } from "expo-router";
import { useTheme } from "../context/ThemeContext";
import { getHistory, TransactionRecord, TransactionType } from "../services/historyService";
import operators from "../config/operators.json";

const TYPE_LABELS: Record<TransactionType, string> = {
  RECHARGE_CARD: "Recharge (carte)",
  RECHARGE_MOBILE_MONEY: "Recharge (Mobile Money)",
  TRANSFER: "Transfert",
  LOAN: "Emprunt",
  WITHDRAW: "Retrait",
};

export default function HistoryScreen() {
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === "dark";
  const styles = getStyles(isDark);
  const [items, setItems] = useState<TransactionRecord[]>([]);

  useFocusEffect(
    useCallback(() => {
      getHistory().then(setItems);
    }, [])
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Historique</Text>
      <FlatList
        data={items}
        keyExtractor={(item, index) => `${item.timestamp}-${index}`}
        ListEmptyComponent={<Text style={styles.empty}>Aucune transaction pour le moment.</Text>}
        renderItem={({ item }) => {
          const operatorLabel =
            operators[item.operatorId as keyof typeof operators]?.displayName ?? item.operatorId;
          const date = new Date(item.timestamp);
          return (
            <View style={[styles.row, !item.success && styles.rowFailed]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>{TYPE_LABELS[item.type]}</Text>
                <Text style={styles.rowSubtitle}>
                  {operatorLabel}
                  {item.amount ? ` — ${item.amount}` : ""}
                  {item.recipient ? ` — ${item.recipient}` : ""}
                </Text>
                <Text style={styles.rowDate}>
                  {date.toLocaleDateString()} {date.toLocaleTimeString()}
                </Text>
              </View>
              <Text style={[styles.status, item.success ? styles.statusOk : styles.statusFail]}>
                {item.success ? "OK" : "Échec"}
              </Text>
            </View>
          );
        }}
      />
    </View>
  );
}

const getStyles = (isDark: boolean) =>
  StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: isDark ? "#0F1115" : "#FFFFFF" },
    title: { fontSize: 22, fontWeight: "700", marginBottom: 16, color: isDark ? "#FFF" : "#111" },
    empty: { color: isDark ? "#888" : "#777", textAlign: "center", marginTop: 40 },
    row: {
      flexDirection: "row",
      alignItems: "center",
      padding: 14,
      borderRadius: 12,
      backgroundColor: isDark ? "#1B1E24" : "#F4F6F9",
      marginBottom: 10,
    },
    rowFailed: { borderLeftWidth: 4, borderLeftColor: "#E63946" },
    rowTitle: { fontSize: 15, fontWeight: "600", color: isDark ? "#FFF" : "#111" },
    rowSubtitle: { fontSize: 13, color: isDark ? "#AAA" : "#666", marginTop: 2 },
    rowDate: { fontSize: 11, color: isDark ? "#777" : "#999", marginTop: 4 },
    status: { fontSize: 12, fontWeight: "700", marginLeft: 10 },
    statusOk: { color: "#2ECC71" },
    statusFail: { color: "#E63946" },
  });
