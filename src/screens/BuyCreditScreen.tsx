import React, { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, Alert } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { i18n } from "../i18n";
import { useTheme } from "../context/ThemeContext";
import {
  buildUssdCode,
  buildUssdFromTemplate,
  executeUssd,
  getOperatorConfig,
  OperatorId,
} from "../services/ussdService";
import { saveTransaction } from "../services/historyService";
import { MobileMoneyPinField } from "../components/MobileMoneyPinField";

type Mode = "card" | "mobileMoney";

export default function BuyCreditScreen() {
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === "dark";
  const styles = getStyles(isDark);

  const { operatorId, subscriptionId, prefillCode } = useLocalSearchParams<{
    operatorId: OperatorId;
    subscriptionId?: string;
    prefillCode?: string;
  }>();

  const [mode, setMode] = useState<Mode>("card");
  const [code, setCode] = useState(prefillCode ?? "");
  const [amount, setAmount] = useState("");
  const [mobileMoneyPin, setMobileMoneyPin] = useState("");
  const [sending, setSending] = useState(false);

  const operator = getOperatorConfig(operatorId);
  const subId = subscriptionId ? Number(subscriptionId) : null;

  const isValidCode = /^\d{14}$/.test(code);
  const isValidMobileMoney = Number(amount) > 0 && mobileMoneyPin.length >= 4;

  const handleCardSubmit = () => {
    if (!isValidCode) {
      Alert.alert("Code invalide", "Le code doit contenir exactement 14 chiffres.");
      return;
    }
    Alert.alert(
      i18n.t("buyCredit.reviewTitle"),
      `${operator.displayName} — ${code}`,
      [
        { text: i18n.t("common.cancel"), style: "cancel" },
        { text: i18n.t("common.confirm"), onPress: sendCardRecharge },
      ]
    );
  };

  const sendCardRecharge = async () => {
    setSending(true);
    try {
      const ussd = buildUssdCode(operator.ussd.rechargeCardPrefix, code);
      const result = await executeUssd(subId, ussd);
      await saveTransaction({
        type: "RECHARGE_CARD",
        operatorId,
        amount: null,
        code,
        success: result.success,
        timestamp: Date.now(),
      });
      Alert.alert(
        result.success ? "Succès" : "Échec",
        result.response ?? (result.platformFallback ? "Composeur ouvert, suivez l'écran." : "")
      );
      if (result.success) router.back();
    } catch (e: any) {
      Alert.alert("Erreur", e.message ?? "Une erreur est survenue.");
    } finally {
      setSending(false);
    }
  };

  const sendMobileMoneyRecharge = async () => {
    setSending(true);
    try {
      const ussd = buildUssdFromTemplate(operator.ussd.buyCreditMobileMoney, {
        amount,
        pin: mobileMoneyPin,
      });
      const result = await executeUssd(subId, ussd);
      // Le code secret Mobile Money n'est jamais conservé au-delà de l'envoi.
      setMobileMoneyPin("");
      await saveTransaction({
        type: "RECHARGE_MOBILE_MONEY",
        operatorId,
        amount: Number(amount),
        success: result.success,
        timestamp: Date.now(),
      });
      Alert.alert(result.success ? "Succès" : "Échec", result.response ?? "");
      if (result.success) router.back();
    } catch (e: any) {
      setMobileMoneyPin("");
      Alert.alert("Erreur", e.message ?? "");
    } finally {
      setSending(false);
    }
  };

  const goToScan = () => {
    router.push({ pathname: "/scan-card", params: { operatorId, subscriptionId } });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{i18n.t("buyCredit.title")}</Text>
      <Text style={styles.subtitle}>{operator.displayName}</Text>

      <View style={styles.tabs}>
        <Pressable
          style={[styles.tab, mode === "card" && styles.tabActive]}
          onPress={() => setMode("card")}
        >
          <Text style={[styles.tabText, mode === "card" && styles.tabTextActive]}>
            {i18n.t("buyCredit.byCard")}
          </Text>
        </Pressable>
        <Pressable
          style={[styles.tab, mode === "mobileMoney" && styles.tabActive]}
          onPress={() => setMode("mobileMoney")}
        >
          <Text style={[styles.tabText, mode === "mobileMoney" && styles.tabTextActive]}>
            {i18n.t("buyCredit.byMobileMoney")}
          </Text>
        </Pressable>
      </View>

      {mode === "card" ? (
        <>
          <Text style={styles.label}>{i18n.t("buyCredit.enterCode")}</Text>
          <TextInput
            style={styles.input}
            value={code}
            onChangeText={(t) => setCode(t.replace(/[^0-9]/g, "").slice(0, 14))}
            keyboardType="number-pad"
            maxLength={14}
            placeholder="00000000000000"
            placeholderTextColor={isDark ? "#666" : "#999"}
          />

          <Pressable style={styles.secondaryButton} onPress={goToScan}>
            <Text style={styles.secondaryButtonText}>{i18n.t("buyCredit.scanCode")}</Text>
          </Pressable>

          <Pressable
            style={[styles.primaryButton, (!isValidCode || sending) && styles.disabledButton]}
            onPress={handleCardSubmit}
            disabled={!isValidCode || sending}
          >
            <Text style={styles.primaryButtonText}>
              {sending ? i18n.t("common.loading") : i18n.t("buyCredit.submit")}
            </Text>
          </Pressable>
        </>
      ) : (
        <>
          <Text style={styles.label}>Montant à recharger</Text>
          <TextInput
            style={styles.input}
            value={amount}
            onChangeText={(t) => setAmount(t.replace(/[^0-9]/g, ""))}
            keyboardType="number-pad"
            placeholder="0"
            placeholderTextColor={isDark ? "#666" : "#999"}
          />
          <MobileMoneyPinField value={mobileMoneyPin} onChange={setMobileMoneyPin} />
          <Pressable
            style={[
              styles.primaryButton,
              (!isValidMobileMoney || sending) && styles.disabledButton,
              { marginTop: 20 },
            ]}
            onPress={sendMobileMoneyRecharge}
            disabled={!isValidMobileMoney || sending}
          >
            <Text style={styles.primaryButtonText}>
              {sending ? i18n.t("common.loading") : i18n.t("buyCredit.submit")}
            </Text>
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
    subtitle: { fontSize: 15, color: isDark ? "#AAA" : "#666", marginBottom: 16 },
    tabs: { flexDirection: "row", marginBottom: 20, gap: 8 },
    tab: {
      flex: 1,
      padding: 12,
      borderRadius: 10,
      alignItems: "center",
      backgroundColor: isDark ? "#1B1E24" : "#F4F6F9",
    },
    tabActive: { backgroundColor: "#0B5FFF" },
    tabText: { color: isDark ? "#CCC" : "#444", fontWeight: "600", fontSize: 13 },
    tabTextActive: { color: "#FFF" },
    label: { fontSize: 14, color: isDark ? "#CCC" : "#333", marginBottom: 8 },
    input: {
      borderWidth: 1,
      borderColor: isDark ? "#333" : "#DDD",
      borderRadius: 10,
      padding: 14,
      fontSize: 18,
      letterSpacing: 2,
      color: isDark ? "#FFF" : "#111",
      marginBottom: 16,
    },
    secondaryButton: {
      padding: 14,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: "#0B5FFF",
      alignItems: "center",
      marginBottom: 16,
    },
    secondaryButtonText: { color: "#0B5FFF", fontWeight: "600" },
    primaryButton: {
      padding: 16,
      borderRadius: 10,
      backgroundColor: "#0B5FFF",
      alignItems: "center",
    },
    disabledButton: { opacity: 0.5 },
    primaryButtonText: { color: "#FFF", fontWeight: "700", fontSize: 16 },
  });
