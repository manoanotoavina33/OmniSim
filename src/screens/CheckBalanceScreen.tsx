import React, { useEffect, useState } from "react";
import { View, Text, ActivityIndicator, Pressable, StyleSheet } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { useTheme } from "../context/ThemeContext";
import { executeUssd, getOperatorConfig, OperatorId } from "../services/ussdService";

export default function CheckBalanceScreen() {
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === "dark";
  const styles = getStyles(isDark);
  const { operatorId, subscriptionId } = useLocalSearchParams<{
    operatorId: OperatorId;
    subscriptionId?: string;
  }>();

  const operator = getOperatorConfig(operatorId);
  const subId = subscriptionId ? Number(subscriptionId) : null;

  const [loading, setLoading] = useState(true);
  const [response, setResponse] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    check();
  }, []);

  const check = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await executeUssd(subId, operator.ussd.checkBalance);
      setResponse(result.response ?? "Consultez l'écran du composeur.");
    } catch (e: any) {
      setError(e.message ?? "Erreur inconnue.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Solde — {operator.displayName}</Text>

      {loading ? (
        <ActivityIndicator size="large" style={{ marginTop: 30 }} />
      ) : error ? (
        <Text style={styles.error}>{error}</Text>
      ) : (
        <Text style={styles.response}>{response}</Text>
      )}

      <Pressable style={styles.secondaryButton} onPress={check}>
        <Text style={styles.secondaryButtonText}>Actualiser</Text>
      </Pressable>
      <Pressable style={styles.secondaryButton} onPress={() => router.back()}>
        <Text style={styles.secondaryButtonText}>Retour</Text>
      </Pressable>
    </View>
  );
}

const getStyles = (isDark: boolean) =>
  StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: isDark ? "#0F1115" : "#FFFFFF" },
    title: { fontSize: 22, fontWeight: "700", marginBottom: 20, color: isDark ? "#FFF" : "#111" },
    response: {
      fontSize: 18,
      color: isDark ? "#FFF" : "#111",
      backgroundColor: isDark ? "#1B1E24" : "#F4F6F9",
      padding: 20,
      borderRadius: 12,
      marginBottom: 20,
    },
    error: { color: "#E63946", marginBottom: 20 },
    secondaryButton: {
      padding: 14,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: "#0B5FFF",
      alignItems: "center",
      marginBottom: 12,
    },
    secondaryButtonText: { color: "#0B5FFF", fontWeight: "600" },
  });
