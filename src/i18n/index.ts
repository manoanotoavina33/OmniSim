import { I18n } from "i18n-js";
import * as Localization from "expo-localization";
import fr from "./fr.json";
import en from "./en.json";
import mg from "./mg.json";

export const i18n = new I18n({ fr, en, mg });

// Français par défaut si la langue du téléphone n'est ni fr, ni en, ni mg.
i18n.defaultLocale = "fr";
i18n.locale = Localization.getLocales()[0]?.languageCode ?? "fr";
i18n.enableFallback = true;

export type SupportedLocale = "fr" | "en" | "mg";

export function setAppLocale(locale: SupportedLocale) {
  i18n.locale = locale;
}
