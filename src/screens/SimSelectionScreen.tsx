import React, { useEffect, useState } from "react";
import { View, Text, Pressable, ActivityIndicator, StyleSheet, Platform } from "react-native";
import { router } from "expo-router";
import { i18n } from "../i18n";
import { useTheme } from "../context/ThemeContext";
import { listSims, requestPhonePermissions } from "../services/simService";
import type { SimInfo, DetectedOperator } from "../../modules/ussd-sim/src";
import operators from "../config/operators.json";

export default function SimSelectionScreen() {
  const { effectiveTheme } = useTheme();
  const [loading, setLoading] = useState(true);
  const [sims, setSims] = useState<SimInfo[]>([]);
  const [manualMode, setManualMode] = useState(false);

  useEffect(() => {
    (async () => {
      if (Platform.OS !== "android") {
        // iOS : pas d'accès aux SIM, on passe directement en sélection manuelle.
        setManualMode(true);
        setLoading(false);
        return;
      }
      const granted = await requestPhonePermissions();
      if (!granted) {
        setManualMode(true);
        setLoading(false);
        return;
      }
      const result = await listSims();
      if (result.length === 0) setManualMode(true);
      setSims(result);
      setLoading(false);
    })();
  }, []);

  const confirmSim = (sim: SimInfo | null, operatorId: string) => {
    router.push({
      pathname: "/home",
      params: {
        subscriptionId: sim?.subscriptionId ?? "",
        operatorId,
      },
    });
  };

  const isDark = effectiveTheme === "dark";
  const styles = getStyles(isDark);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={styles.text}>{i18n.t("sim.detecting")}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{i18n.t("sim.selectTitle")}</Text>

      {!manualMode &&
        sims.map((sim) => (
          <Pressable
            key={sim.subscriptionId}
            style={styles.card}
            onPress={() => confirmSim(sim, sim.detectedOperator)}
          >
            <Text style={styles.cardTitle}>
              {sim.slotIndex === 0 ? i18n.t("sim.sim1") : i18n.t("sim.sim2")} — {sim.displayName}
            </Text>
            <Text style={styles.cardSubtitle}>
              {i18n.t("sim.operatorDetected", {
                operator:
                  sim.detectedOperator !== "UNKNOWN"
                    ? operators[sim.detectedOperator as keyof typeof operators]?.displayName
                    : "?",
              })}
            </Text>
          </Pressable>
        ))}

      {manualMode && (
        <>
          <Text style={styles.text}>{i18n.t("sim.manualSelect")}</Text>
          {Object.entries(operators).map(([id, op]) => (
            <Pressable
              key={id}
              style={[styles.card, { borderLeftColor: op.color, borderLeftWidth: 4 }]}
              onPress={() => confirmSim(null, id)}
            >
              <Text style={styles.cardTitle}>{op.displayName}</Text>
            </Pressable>
          ))}
        </>
      )}
    </View>
  );
}

const getStyles = (isDark: boolean) =>
  StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: isDark ? "#0F1115" : "#FFFFFF" },
    center: { flex: 1, alignItems: "center", justifyContent: "center" },
    title: {
      fontSize: 22,
      fontWeight: "700",
      marginBottom: 20,
      color: isDark ? "#FFFFFF" : "#111111",
    },
    text: { fontSize: 15, color: isDark ? "#CCCCCC" : "#444444", marginTop: 8 },
    card: {
      padding: 16,
      borderRadius: 12,
      backgroundColor: isDark ? "#1B1E24" : "#F4F6F9",
      marginBottom: 12,
    },
    cardTitle: { fontSize: 16, fontWeight: "600", color: isDark ? "#FFFFFF" : "#111111" },
    cardSubtitle: { fontSize: 13, color: isDark ? "#AAAAAA" : "#666666", marginTop: 4 },
  });
