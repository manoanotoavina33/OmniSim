import React, { createContext, useContext, useEffect, useState } from "react";
import * as SecureStore from "expo-secure-store";
import * as LocalAuthentication from "expo-local-authentication";

// Ce contexte gère UNIQUEMENT le code d'accès à l'application (4 chiffres,
// créé librement par l'utilisateur, modifiable dans Réglages).
//
// Il ne doit JAMAIS être utilisé pour le code secret Mobile Money : celui-ci
// est le vrai code de l'opérateur, n'est jamais stocké, et est redemandé à
// chaque transaction via <MobileMoneyPinField /> (voir src/components).
const APP_ACCESS_PIN_KEY = "omnisim-access-pin";
const APP_ACCESS_PIN_LENGTH = 4;

interface SecurityContextValue {
  hasPin: boolean;
  isUnlocked: boolean;
  setupPin: (pin: string) => Promise<void>;
  verifyPin: (pin: string) => Promise<boolean>;
  unlockWithBiometrics: () => Promise<boolean>;
  lock: () => void;
}

const SecurityContext = createContext<SecurityContextValue | undefined>(undefined);

export function SecurityProvider({ children }: { children: React.ReactNode }) {
  const [hasPin, setHasPin] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);

  useEffect(() => {
    SecureStore.getItemAsync(APP_ACCESS_PIN_KEY).then((stored) => setHasPin(!!stored));
  }, []);

  const setupPin = async (pin: string) => {
    if (!/^\d{4}$/.test(pin)) {
      throw new Error(`Le code d'accès doit contenir exactement ${APP_ACCESS_PIN_LENGTH} chiffres.`);
    }
    await SecureStore.setItemAsync(APP_ACCESS_PIN_KEY, pin);
    setHasPin(true);
    setIsUnlocked(true);
  };

  const verifyPin = async (pin: string) => {
    const stored = await SecureStore.getItemAsync(APP_ACCESS_PIN_KEY);
    const ok = stored === pin;
    if (ok) setIsUnlocked(true);
    return ok;
  };

  const unlockWithBiometrics = async () => {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    if (!hasHardware || !isEnrolled) return false;

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: "Déverrouiller l'application",
    });
    if (result.success) setIsUnlocked(true);
    return result.success;
  };

  const lock = () => setIsUnlocked(false);

  return (
    <SecurityContext.Provider
      value={{ hasPin, isUnlocked, setupPin, verifyPin, unlockWithBiometrics, lock }}
    >
      {children}
    </SecurityContext.Provider>
  );
}

export function useSecurity() {
  const ctx = useContext(SecurityContext);
  if (!ctx) throw new Error("useSecurity doit être utilisé dans un SecurityProvider");
  return ctx;
}
