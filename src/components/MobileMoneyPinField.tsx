import React, { useState } from "react";
import { View, Text, TextInput, StyleSheet } from "react-native";
import { useTheme } from "../context/ThemeContext";

interface Props {
  value: string;
  onChange: (value: string) => void;
}

/**
 * Champ de saisie du code secret Mobile Money.
 *
 * IMPORTANT : ce n'est PAS un code géré par l'application (contrairement au
 * code d'accès à 4 chiffres qui déverrouille l'app). C'est le vrai code
 * secret de l'utilisateur auprès de son opérateur Mobile Money.
 * - L'app ne le stocke JAMAIS (ni AsyncStorage, ni SecureStore).
 * - Il n'existe aucun écran "modifier mon code Mobile Money" : ce code se
 *   gère uniquement auprès de l'opérateur (agence, USSD dédié, etc.), pas
 *   depuis cette app.
 * - La valeur doit être effacée du state parent immédiatement après l'envoi
 *   USSD (voir les écrans Transfer/Withdraw/BuyCredit qui appellent
 *   `onChange("")` juste après l'appel à `executeUssd`).
 */
export function MobileMoneyPinField({ value, onChange }: Props) {
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === "dark";
  const [visible, setVisible] = useState(false);
  const styles = getStyles(isDark);

  return (
    <View>
      <Text style={styles.label}>Code secret Mobile Money</Text>
      <Text style={styles.hint}>
        C'est votre code secret habituel auprès de votre opérateur — l'application ne le
        conserve pas.
      </Text>
      <View style={styles.row}>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={(t) => onChange(t.replace(/[^0-9]/g, "").slice(0, 6))}
          keyboardType="number-pad"
          secureTextEntry={!visible}
          maxLength={6}
          placeholder="••••"
          placeholderTextColor={isDark ? "#666" : "#999"}
        />
        <Text style={styles.toggle} onPress={() => setVisible((v) => !v)}>
          {visible ? "Masquer" : "Afficher"}
        </Text>
      </View>
    </View>
  );
}

const getStyles = (isDark: boolean) =>
  StyleSheet.create({
    label: { fontSize: 14, color: isDark ? "#CCC" : "#333", marginBottom: 4 },
    hint: { fontSize: 12, color: isDark ? "#888" : "#777", marginBottom: 8 },
    row: { flexDirection: "row", alignItems: "center", gap: 10 },
    input: {
      flex: 1,
      borderWidth: 1,
      borderColor: isDark ? "#333" : "#DDD",
      borderRadius: 10,
      padding: 14,
      fontSize: 18,
      letterSpacing: 4,
      color: isDark ? "#FFF" : "#111",
    },
    toggle: { color: "#0B5FFF", fontWeight: "600", fontSize: 13 },
  });
