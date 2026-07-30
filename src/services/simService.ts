import { Platform, PermissionsAndroid } from "react-native";
import type { SimInfo } from "../../modules/ussd-sim/src";

export async function requestPhonePermissions(): Promise<boolean> {
  if (Platform.OS !== "android") return true;

  const granted = await PermissionsAndroid.requestMultiple([
    PermissionsAndroid.PERMISSIONS.READ_PHONE_STATE,
    PermissionsAndroid.PERMISSIONS.CALL_PHONE,
  ]);

  return (
    granted[PermissionsAndroid.PERMISSIONS.READ_PHONE_STATE] === "granted" &&
    granted[PermissionsAndroid.PERMISSIONS.CALL_PHONE] === "granted"
  );
}

export async function listSims(): Promise<SimInfo[]> {
  if (Platform.OS !== "android") return [];
  const { getActiveSims } = await import("../../modules/ussd-sim/src");
  try {
    return getActiveSims();
  } catch (e) {
    // Permission refusée ou appareil non compatible : l'écran appelant doit
    // proposer une sélection manuelle de l'opérateur en fallback.
    return [];
  }
}
