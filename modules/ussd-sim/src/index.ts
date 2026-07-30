import { requireNativeModule } from "expo-modules-core";

export type DetectedOperator = "AIRTEL" | "ORANGE" | "YAS" | "HALOTEL" | "UNKNOWN";

export interface SimInfo {
  subscriptionId: number;
  slotIndex: number;
  displayName: string;
  carrierNameRaw: string;
  detectedOperator: DetectedOperator;
}

export interface UssdResult {
  success: boolean;
  response?: string;
  failureCode?: number;
}

interface NativeUssdSimModule {
  getActiveSims(): SimInfo[];
  sendUssd(subscriptionId: number, code: string): Promise<UssdResult>;
}

// Sur iOS ce module natif n'existe pas : l'app doit détecter la plateforme
// en amont (voir src/services/platform.ts) et proposer un fallback tel:// uniquement.
const NativeUssdSim = requireNativeModule<NativeUssdSimModule>("UssdSim");

export function getActiveSims(): SimInfo[] {
  return NativeUssdSim.getActiveSims();
}

export function sendUssd(subscriptionId: number, code: string): Promise<UssdResult> {
  return NativeUssdSim.sendUssd(subscriptionId, code);
}
