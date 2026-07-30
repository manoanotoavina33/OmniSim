import React, { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, Alert } from "react-native";
import { router } from "expo-router";
import { useSecurity } from "../context/SecurityContext";
import { useTheme } from "../context/ThemeContext";
import { i18n } from "../i18n";

export default function AppLockScreen() {
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === "dark";
  const styles = getStyles(isDark);
  const { hasPin, setupPin, verifyPin, unlockWithBiometrics } = useSecurity();

  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [step, setStep] = useState<"create" | "confirm">("create");

  const handleCreate = async () => {
    if (pin.length !== 4) return;
    setStep("confirm");
  };

  const handleConfirmCreate = async () => {
    if (pin !== confirmPin) {
      Alert.alert("Erreur", "Les deux codes ne correspondent pas.");
      setConfirmPin("");
      return;
    }
    await setupPin(pin);
    router.replace("/sim-selection");
  };

  const handleUnlock = async () => {
    const ok = await verifyPin(pin);
    if (ok) {
      router.replace("/sim-selection");
    } else {
      Alert.alert(i18n.t("security.wrongPin"));
      setPin("");
    }
  };

  const handleBiometrics = async () => {
    const ok = await unlockWithBiometrics();
    if (ok) router.replace("/sim-selection");
  };

  if (!hasPin) {
    // Première utilisation : l'utilisateur crée librement son code d'accès.
    return (
      <View style={styles.container}>
        <Text style={styles.title}>{i18n.t("security.setupPin")}</Text>
        <Text style={styles.hint}>Ce code sert uniquement à déverrouiller l'application.</Text>

        {step === "create" ? (
          <>
            <TextInput
              style={styles.input}
              value={pin}
              onChangeText={(t) => setPin(t.replace(/[^0-9]/g, "").slice(0, 4))}
              keyboardType="number-pad"
              secureTextEntry
              maxLength={4}
              placeholder="••••"
              placeholderTextColor={isDark ? "#666" : "#999"}
              autoFocus
            />
            <Pressable
              style={[styles.primaryButton, pin.length !== 4 && styles.disabled]}
              onPress={handleCreate}
              disabled={pin.length !== 4}
            >
              <Text style={styles.primaryButtonText}>{i18n.t("common.next")}</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Text style={styles.hint}>Confirmez votre code</Text>
            <TextInput
              style={styles.input}
              value={confirmPin}
              onChangeText={(t) => setConfirmPin(t.replace(/[^0-9]/g, "").slice(0, 4))}
              keyboardType="number-pad"
              secureTextEntry
              maxLength={4}
              placeholder="••••"
              placeholderTextColor={isDark ? "#666" : "#999"}
              autoFocus
            />
            <Pressable
              style={[styles.primaryButton, confirmPin.length !== 4 && styles.disabled]}
              onPress={handleConfirmCreate}
              disabled={confirmPin.length !== 4}
            >
              <Text style={styles.primaryButtonText}>{i18n.t("common.confirm")}</Text>
            </Pressable>
          </>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{i18n.t("security.enterPin")}</Text>
      <TextInput
        style={styles.input}
        value={pin}
        onChangeText={(t) => {
          const clean = t.replace(/[^0-9]/g, "").slice(0, 4);
          setPin(clean);
          if (clean.length === 4) handleUnlock();
        }}
        keyboardType="number-pad"
        secureTextEntry
        maxLength={4}
        placeholder="••••"
        placeholderTextColor={isDark ? "#666" : "#999"}
        autoFocus
      />
      <Pressable style={styles.secondaryButton} onPress={handleBiometrics}>
        <Text style={styles.secondaryButtonText}>Utiliser l'empreinte / Face ID</Text>
      </Pressable>
    </View>
  );
}

const getStyles = (isDark: boolean) =>
  StyleSheet.create({
    container: { flex: 1, padding: 24, justifyContent: "center", backgroundColor: isDark ? "#0F1115" : "#FFFFFF" },
    title: { fontSize: 22, fontWeight: "700", color: isDark ? "#FFF" : "#111", marginBottom: 8, textAlign: "center" },
    hint: { fontSize: 14, color: isDark ? "#AAA" : "#666", marginBottom: 20, textAlign: "center" },
    input: {
      borderWidth: 1,
      borderColor: isDark ? "#333" : "#DDD",
      borderRadius: 10,
      padding: 16,
      fontSize: 24,
      letterSpacing: 10,
      textAlign: "center",
      color: isDark ? "#FFF" : "#111",
      marginBottom: 20,
    },
    primaryButton: { padding: 16, borderRadius: 10, backgroundColor: "#0B5FFF", alignItems: "center" },
    disabled: { opacity: 0.5 },
    primaryButtonText: { color: "#FFF", fontWeight: "700", fontSize: 16 },
    secondaryButton: { padding: 14, alignItems: "center", marginTop: 16 },
    secondaryButtonText: { color: "#0B5FFF", fontWeight: "600" },
  });
