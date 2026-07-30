import React, { useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import { useSecurity } from "../src/context/SecurityContext";

export default function Index() {
  const { isUnlocked } = useSecurity();

  useEffect(() => {
    if (isUnlocked) {
      router.replace("/sim-selection");
    } else {
      router.replace("/app-lock");
    }
  }, [isUnlocked]);

  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <ActivityIndicator size="large" />
    </View>
  );
}
