import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable, Alert } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { router, useLocalSearchParams } from "expo-router";
import { i18n } from "../i18n";
import { useTheme } from "../context/ThemeContext";
import TextRecognition from "@react-native-ml-kit/text-recognition";

// Reconnaissance texte on-device via Google ML Kit (offline, Android & iOS).
// On récupère tout le texte détecté sur la photo, puis on isole la première
// suite de 14 chiffres consécutifs (en ignorant espaces/tirets éventuels
// que ML Kit peut laisser entre les blocs).
async function extractDigitsFromImage(photoUri: string): Promise<string | null> {
  const result = await TextRecognition.recognize(photoUri);
  const cleaned = result.text.replace(/[^0-9]/g, "");

  // On cherche une fenêtre de 14 chiffres dans le texte nettoyé. Si ML Kit
  // a scindé le code en plusieurs blocs avec des séparateurs, ce nettoyage
  // les recolle ; à affiner si le format réel des cartes diffère (ex: groupes
  // de 4 chiffres avec espaces qu'il faut valider séparément plutôt que
  // concaténer aveuglément).
  const match = cleaned.match(/\d{14}/);
  return match ? match[0] : null;
}

export default function ScanCardScreen() {
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === "dark";
  const styles = getStyles(isDark);
  const { operatorId, subscriptionId } = useLocalSearchParams();

  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(false);
  let cameraRef: CameraView | null = null;

  if (!permission) return <View style={styles.container} />;

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.text}>Autorisation caméra requise pour scanner la carte.</Text>
        <Pressable style={styles.primaryButton} onPress={requestPermission}>
          <Text style={styles.primaryButtonText}>Autoriser</Text>
        </Pressable>
      </View>
    );
  }

  const handleCapture = async () => {
    if (!cameraRef) return;
    setScanning(true);
    try {
      const photo = await cameraRef.takePictureAsync();
      const digits = await extractDigitsFromImage(photo.uri);
      if (digits && /^\d{14}$/.test(digits)) {
        router.replace({
          pathname: "/buy-credit",
          params: { operatorId, subscriptionId, prefillCode: digits },
        });
      } else {
        Alert.alert(
          "Code non détecté",
          "Réessayez avec un meilleur éclairage, ou saisissez le code manuellement."
        );
      }
    } finally {
      setScanning(false);
    }
  };

  return (
    <View style={styles.container}>
      <CameraView style={styles.camera} ref={(r) => (cameraRef = r)} />
      <View style={styles.overlay}>
        <Text style={styles.hint}>Cadrez les 14 chiffres sous le grattage</Text>
        <Pressable style={styles.primaryButton} onPress={handleCapture} disabled={scanning}>
          <Text style={styles.primaryButtonText}>
            {scanning ? i18n.t("common.loading") : "Capturer"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const getStyles = (isDark: boolean) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: "#000" },
    camera: { flex: 1 },
    center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20 },
    text: { color: isDark ? "#FFF" : "#111", marginBottom: 16, textAlign: "center" },
    overlay: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      padding: 20,
      backgroundColor: "rgba(0,0,0,0.5)",
      alignItems: "center",
    },
    hint: { color: "#FFF", marginBottom: 12 },
    primaryButton: { padding: 16, borderRadius: 10, backgroundColor: "#0B5FFF", minWidth: 160, alignItems: "center" },
    primaryButtonText: { color: "#FFF", fontWeight: "700" },
  });
