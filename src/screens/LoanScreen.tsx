import React, { useEffect, useState } from "react";
import { View, Text, Pressable, ActivityIndicator, StyleSheet, Alert } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { i18n } from "../i18n";
import { useTheme } from "../context/ThemeContext";
import { executeUssd, getOperatorConfig, OperatorId } from "../services/ussdService";
import { saveTransaction } from "../services/historyService";

// Parse basique de la réponse USSD pour détecter un emprunt en cours.
// À AFFINER selon le vrai format de réponse de chaque opérateur (les libellés
// exacts varient et doivent être testés en conditions réelles).
function parseLoanStatus(response: string): { hasPendingLoan: boolean; amount?: string } {
  const lower = response.toLowerCase();
  const match = response.match(/(\d+[.,]?\d*)\s?(fr|ar|frs)?/i);
  const hasPendingLoan = lower.includes("solde") && lower.includes("emprunt") || lower.includes("due") || lower.includes("dû");
  return { hasPendingLoan, amount: match?.[0] };
}

export default function LoanScreen() {
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === "dark";
  const styles = getStyles(isDark);
  const { operatorId, subscriptionId } = useLocalSearchParams<{
    operatorId: OperatorId;
    subscriptionId?: string;
  }>();

  const operator = getOperatorConfig(operatorId);
  const subId = subscriptionId ? Number(subscriptionId) : null;

  const [checking, setChecking] = useState(true);
  const [loanBlocked, setLoanBlocked] = useState(false);
  const [pendingAmount, setPendingAmount] = useState<string | undefined>();

  useEffect(() => {
    checkLoanStatus();
  }, []);

  const checkLoanStatus = async () => {
    setChecking(true);
    try {
      const result = await executeUssd(subId, operator.ussd.checkBalance);
      if (result.response) {
        const status = parseLoanStatus(result.response);
        setLoanBlocked(status.hasPendingLoan);
        setPendingAmount(status.amount);
      }
    } catch (e: any) {
      Alert.alert("Erreur", e.message ?? "Vérification impossible.");
    } finally {
      setChecking(false);
    }
  };

  const requestLoan = async () => {
    try {
      const result = await executeUssd(subId, operator.ussd.loanCredit);
      await saveTransaction({
        type: "LOAN",
        operatorId,
        amount: null,
        success: result.success,
        timestamp: Date.now(),
      });
      Alert.alert(result.success ? "Succès" : "Échec", result.response ?? "");
      if (result.success) router.back();
    } catch (e: any) {
      Alert.alert("Erreur", e.message ?? "");
    }
  };

  if (checking) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={styles.text}>{i18n.t("loan.checkingStatus")}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{i18n.t("loan.title")}</Text>

      {loanBlocked ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{i18n.t("loan.blockedTitle")}</Text>
          <Text style={styles.text}>
            {i18n.t("loan.blockedMessage", { amount: pendingAmount ?? "?" })}
          </Text>
        </View>
      ) : (
        <>
          <Text style={styles.text}>{i18n.t("loan.available")}</Text>
          <Pressable style={styles.primaryButton} onPress={requestLoan}>
            <Text style={styles.primaryButtonText}>{i18n.t("common.confirm")}</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

const getStyles = (isDark: boolean) =>
  StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: isDark ? "#0F1115" : "#FFFFFF" },
    center: { flex: 1, alignItems: "center", justifyContent: "center" },
    title: { fontSize: 22, fontWeight: "700", marginBottom: 16, color: isDark ? "#FFF" : "#111" },
    text: { fontSize: 15, color: isDark ? "#CCC" : "#444", marginTop: 8 },
    card: {
      padding: 16,
      borderRadius: 12,
      backgroundColor: isDark ? "#2A1B1B" : "#FDECEC",
      borderLeftWidth: 4,
      borderLeftColor: "#E63946",
    },
    cardTitle: { fontSize: 16, fontWeight: "700", color: "#E63946" },
    primaryButton: {
      marginTop: 20,
      padding: 16,
      borderRadius: 10,
      backgroundColor: "#0B5FFF",
      alignItems: "center",
    },
    primaryButtonText: { color: "#FFF", fontWeight: "700" },
  });
