import React from "react";
import { Stack } from "expo-router";
import { ThemeProvider } from "../src/context/ThemeContext";
import { SecurityProvider } from "../src/context/SecurityContext";

export default function RootLayout() {
  return (
    <ThemeProvider>
      <SecurityProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </SecurityProvider>
    </ThemeProvider>
  );
}
