import { Platform, Linking } from "react-native";
import operators from "../config/operators.json";

export type OperatorId = keyof typeof operators;

/**
 * Construit le code USSD final à partir d'un template (ex "*130*{code}#")
 * et de la valeur saisie/scannée par l'utilisateur.
 */
export function buildUssdCode(template: string, value?: string): string {
  if (!value) return template;
  return template.replace("{code}", value);
}

/**
 * Construit un code USSD à partir d'un template contenant plusieurs
 * placeholders (ex: {recipient}, {amount}, {pin}, {agentCode}).
 * Le PIN Mobile Money ne doit JAMAIS être stocké : il doit être fourni
 * fraîchement par l'appelant à chaque appel, puis oublié.
 */
export function buildUssdFromTemplate(
  template: string,
  values: Record<string, string>
): string {
  let result = template;
  for (const [key, value] of Object.entries(values)) {
    result = result.replaceAll(`{${key}}`, value);
  }
  return result;
}

/**
 * Envoie un code USSD.
 * - Android : utilise le module natif (réponse lue directement dans l'app).
 * - iOS : ouvre l'app Téléphone pré-remplie (Apple ne permet pas plus).
 */
export async function executeUssd(
  subscriptionId: number | null,
  rawCode: string
): Promise<{ success: boolean; response?: string; platformFallback?: boolean }> {
  if (Platform.OS === "android") {
    // Import dynamique : évite de casser le bundle iOS qui n'a pas ce module natif.
    const { sendUssd } = await import("../../modules/ussd-sim/src");
    if (subscriptionId === null) {
      throw new Error("subscriptionId requis sur Android pour cibler la bonne SIM");
    }
    const result = await sendUssd(subscriptionId, rawCode);
    return { success: result.success, response: result.response };
  }

  // iOS fallback : ouvre l'app Téléphone, la réponse s'affiche hors de notre app.
  const encoded = rawCode.replace("#", "%23");
  const url = `tel:${encoded}`;
  const canOpen = await Linking.canOpenURL(url);
  if (!canOpen) throw new Error("Impossible d'ouvrir le composeur téléphonique");
  await Linking.openURL(url);
  return { success: true, platformFallback: true };
}

export function getOperatorConfig(operatorId: OperatorId) {
  return operators[operatorId];
}
