import React, { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, Alert } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { i18n } from "../i18n";
import { useTheme } from "../context/ThemeContext";
import { executeUssd, buildUssdFromTemplate, getOperatorConfig, OperatorId } from "../services/ussdService";
import { saveTransaction } from "../services/historyService";
import { MobileMoneyPinField } from "../components/MobileMoneyPinField";

export default function WithdrawScreen() {
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === "dark";
  const styles = getStyles(isDark);
  const { operatorId, subscriptionId } = useLocalSearchParams<{
    operatorId: OperatorId;
    subscriptionId?: string;
  }>();

  const operator = getOperatorConfig(operatorId);
  const subId = subscriptionId ? Number(subscriptionId) : null;

  const [agentCode, setAgentCode] = useState("");
  const [amount, setAmount] = useState("");
  const [mobileMoneyPin, setMobileMoneyPin] = useState("");
  const [step, setStep] = useState<"form" | "confirm">("form");

  const canProceed = agentCode.length >= 3 && Number(amount) > 0;
  const canSend = mobileMoneyPin.length >= 4;

  const handleWithdraw = async () => {
    try {
      const ussd = buildUssdFromTemplate(operator.ussd.withdraw, {
        agentCode,
        amount,
        pin: mobileMoneyPin,
      });
      const result = await executeUssd(subId, ussd);
      setMobileMoneyPin("");
      await saveTransaction({
        type: "WITHDRAW",
        operatorId,
        amount: Number(amount),
        code: agentCode,
        success: result.success,
        timestamp: Date.now(),
      });
      Alert.alert(result.success ? "Succès" : "Échec", result.response ?? "");
      if (result.success) router.back();
    } catch (e: any) {
      setMobileMoneyPin("");
      Alert.alert("Erreur", e.message ?? "");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{i18n.t("home.withdrawCash")}</Text>
      <Text style={styles.subtitle}>{operator.displayName}</Text>

      {step === "form" ? (
        <>
          <Text style={styles.label}>Code de l'agent / point de retrait</Text>
          <TextInput
            style={styles.input}
            value={agentCode}
            onChangeText={setAgentCode}
            keyboardType="default"
            placeholder="Ex: 12345"
            placeholderTextColor={isDark ? "#666" : "#999"}
          />
          <Text style={styles.label}>Montant à retirer</Text>
          <TextInput
            style={styles.input}
            value={amount}
            onChangeText={(t) => setAmount(t.replace(/[^0-9]/g, ""))}
            keyboardType="number-pad"
            placeholder="0"
            placeholderTextColor={isDark ? "#666" : "#999"}
          />
          <Pressable
            style={[styles.primaryButton, !canProceed && styles.disabledButton]}
            onPress={() => setStep("confirm")}
            disabled={!canProceed}
          >
            <Text style={styles.primaryButtonText}>{i18n.t("common.next")}</Text>
          </Pressable>
        </>
      ) : (
        <>
          <View style={styles.card}>
            <Text style={styles.cardLine}>Point de retrait : {agentCode}</Text>
            <Text style={styles.cardLine}>Montant : {amount}</Text>
            <Text style={styles.cardLine}>Opérateur : {operator.displayName}</Text>
          </View>
          <MobileMoneyPinField value={mobileMoneyPin} onChange={setMobileMoneyPin} />
          <Pressable
            style={[styles.primaryButton, !canSend && styles.disabledButton, { marginTop: 20 }]}
            onPress={handleWithdraw}
            disabled={!canSend}
          >
            <Text style={styles.primaryButtonText}>{i18n.t("common.confirm")}</Text>
          </Pressable>
          <Pressable style={styles.secondaryButton} onPress={() => setStep("form")}>
            <Text style={styles.secondaryButtonText}>{i18n.t("common.back")}</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

const getStyles = (isDark: boolean) =>
  StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: isDark ? "#0F1115" : "#FFFFFF" },
    title: { fontSize: 22, fontWeight: "700", color: isDark ? "#FFF" : "#111" },
    subtitle: { fontSize: 15, color: isDark ? "#AAA" : "#666", marginBottom: 20 },
    label: { fontSize: 14, color: isDark ? "#CCC" : "#333", marginBottom: 6 },
    input: {
      borderWidth: 1,
      borderColor: isDark ? "#333" : "#DDD",
      borderRadius: 10,
      padding: 14,
      fontSize: 16,
      color: isDark ? "#FFF" : "#111",
      marginBottom: 14,
    },
    primaryButton: { padding: 16, borderRadius: 10, backgroundColor: "#0B5FFF", alignItems: "center" },
    disabledButton: { opacity: 0.5 },
    primaryButtonText: { color: "#FFF", fontWeight: "700", fontSize: 16 },
    secondaryButton: { padding: 14, alignItems: "center", marginTop: 10 },
    secondaryButtonText: { color: "#0B5FFF", fontWeight: "600" },
    card: {
      padding: 16,
      borderRadius: 12,
      backgroundColor: isDark ? "#1B1E24" : "#F4F6F9",
      marginBottom: 20,
    },
    cardLine: { fontSize: 15, color: isDark ? "#FFF" : "#111", marginBottom: 6 },
  });
