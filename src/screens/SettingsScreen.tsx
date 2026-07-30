import React, { useState } from "react";
import { View, Text, Pressable, TextInput, StyleSheet, Alert } from "react-native";
import { useTheme } from "../context/ThemeContext";
import { useSecurity } from "../context/SecurityContext";
import { i18n, setAppLocale, SupportedLocale } from "../i18n";

const LOCALES: { code: SupportedLocale; label: string }[] = [
  { code: "fr", label: "Français" },
  { code: "mg", label: "Malagasy" },
  { code: "en", label: "English" },
];

export default function SettingsScreen() {
  const { mode, effectiveTheme, setMode } = useTheme();
  const { setupPin } = useSecurity();
  const isDark = effectiveTheme === "dark";
  const styles = getStyles(isDark);

  const [locale, setLocale] = useState<SupportedLocale>(i18n.locale as SupportedLocale);
  const [changingPin, setChangingPin] = useState(false);
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");

  const handleLocaleChange = (code: SupportedLocale) => {
    setAppLocale(code);
    setLocale(code);
  };

  const handleChangeAccessPin = async () => {
    if (newPin.length !== 4 || newPin !== confirmPin) {
      Alert.alert("Erreur", "Les deux codes doivent être identiques et contenir 4 chiffres.");
      return;
    }
    await setupPin(newPin);
    setChangingPin(false);
    setNewPin("");
    setConfirmPin("");
    Alert.alert("Code d'accès mis à jour");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Réglages</Text>

      <Text style={styles.sectionTitle}>Langue</Text>
      <View style={styles.row}>
        {LOCALES.map((l) => (
          <Pressable
            key={l.code}
            style={[styles.chip, locale === l.code && styles.chipActive]}
            onPress={() => handleLocaleChange(l.code)}
          >
            <Text style={[styles.chipText, locale === l.code && styles.chipTextActive]}>
              {l.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Apparence</Text>
      <View style={styles.row}>
        {(["system", "light", "dark"] as const).map((m) => (
          <Pressable
            key={m}
            style={[styles.chip, mode === m && styles.chipActive]}
            onPress={() => setMode(m)}
          >
            <Text style={[styles.chipText, mode === m && styles.chipTextActive]}>
              {m === "system" ? "Automatique" : m === "light" ? "Clair" : "Sombre"}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Code d'accès à l'application</Text>
      <Text style={styles.hint}>
        Ce code sert uniquement à ouvrir l'application. Il est différent de votre code secret
        Mobile Money, qui n'est jamais géré ni stocké par l'application.
      </Text>

      {!changingPin ? (
        <Pressable style={styles.secondaryButton} onPress={() => setChangingPin(true)}>
          <Text style={styles.secondaryButtonText}>Changer le code d'accès</Text>
        </Pressable>
      ) : (
        <>
          <TextInput
            style={styles.input}
            value={newPin}
            onChangeText={(t) => setNewPin(t.replace(/[^0-9]/g, "").slice(0, 4))}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={4}
            placeholder="Nouveau code"
            placeholderTextColor={isDark ? "#666" : "#999"}
          />
          <TextInput
            style={styles.input}
            value={confirmPin}
            onChangeText={(t) => setConfirmPin(t.replace(/[^0-9]/g, "").slice(0, 4))}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={4}
            placeholder="Confirmez"
            placeholderTextColor={isDark ? "#666" : "#999"}
          />
          <Pressable style={styles.primaryButton} onPress={handleChangeAccessPin}>
            <Text style={styles.primaryButtonText}>Enregistrer</Text>
          </Pressable>
        </>
      )}

      <Text style={[styles.sectionTitle, { marginTop: 24 }]}>À propos du code Mobile Money</Text>
      <Text style={styles.hint}>
        Il n'existe volontairement aucune option ici pour modifier votre code secret Mobile
        Money : ce code appartient à votre opérateur, pas à cette application. Pour le changer,
        contactez votre opérateur ou utilisez son service dédié.
      </Text>
    </View>
  );
}

const getStyles = (isDark: boolean) =>
  StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: isDark ? "#0F1115" : "#FFFFFF" },
    title: { fontSize: 22, fontWeight: "700", marginBottom: 20, color: isDark ? "#FFF" : "#111" },
    sectionTitle: {
      fontSize: 15,
      fontWeight: "700",
      marginTop: 16,
      marginBottom: 10,
      color: isDark ? "#FFF" : "#111",
    },
    hint: { fontSize: 13, color: isDark ? "#999" : "#666", marginBottom: 12 },
    row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    chip: {
      paddingVertical: 8,
      paddingHorizontal: 14,
      borderRadius: 20,
      backgroundColor: isDark ? "#1B1E24" : "#F4F6F9",
    },
    chipActive: { backgroundColor: "#0B5FFF" },
    chipText: { color: isDark ? "#CCC" : "#444", fontSize: 13, fontWeight: "600" },
    chipTextActive: { color: "#FFF" },
    secondaryButton: {
      padding: 14,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: "#0B5FFF",
      alignItems: "center",
    },
    secondaryButtonText: { color: "#0B5FFF", fontWeight: "600" },
    input: {
      borderWidth: 1,
      borderColor: isDark ? "#333" : "#DDD",
      borderRadius: 10,
      padding: 14,
      fontSize: 16,
      color: isDark ? "#FFF" : "#111",
      marginBottom: 12,
    },
    primaryButton: { padding: 16, borderRadius: 10, backgroundColor: "#0B5FFF", alignItems: "center" },
    primaryButtonText: { color: "#FFF", fontWeight: "700" },
  });
