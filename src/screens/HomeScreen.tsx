import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { i18n } from "../i18n";
import { useTheme } from "../context/ThemeContext";
import { getOperatorConfig, OperatorId } from "../services/ussdService";

const ACTIONS: { key: string; labelKey: string; route: string }[] = [
  { key: "buy", labelKey: "home.buyCredit", route: "/buy-credit" },
  { key: "balance", labelKey: "home.checkBalance", route: "/check-balance" },
  { key: "transfer", labelKey: "home.transferMoney", route: "/transfer" },
  { key: "loan", labelKey: "home.borrowCredit", route: "/loan" },
  { key: "withdraw", labelKey: "home.withdrawCash", route: "/withdraw" },
  { key: "history", labelKey: "home.history", route: "/history" },
  { key: "settings", labelKey: "home.settings", route: "/settings" },
];

export default function HomeScreen() {
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === "dark";
  const styles = getStyles(isDark);
  const { operatorId, subscriptionId } = useLocalSearchParams<{
    operatorId: OperatorId;
    subscriptionId?: string;
  }>();

  const operator = getOperatorConfig(operatorId);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{operator.displayName}</Text>
      <View style={styles.grid}>
        {ACTIONS.map((action) => (
          <Pressable
            key={action.key}
            style={styles.tile}
            onPress={() =>
              router.push({
                pathname: action.route,
                params: { operatorId, subscriptionId },
              })
            }
          >
            <Text style={styles.tileText}>{i18n.t(action.labelKey)}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const getStyles = (isDark: boolean) =>
  StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: isDark ? "#0F1115" : "#FFFFFF" },
    title: { fontSize: 22, fontWeight: "700", marginBottom: 20, color: isDark ? "#FFF" : "#111" },
    grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
    tile: {
      width: "47%",
      padding: 20,
      borderRadius: 14,
      backgroundColor: isDark ? "#1B1E24" : "#F4F6F9",
      alignItems: "center",
      justifyContent: "center",
      minHeight: 90,
    },
    tileText: {
      fontSize: 15,
      fontWeight: "600",
      color: isDark ? "#FFF" : "#111",
      textAlign: "center",
    },
  });
