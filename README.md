# OmniSim — Achat de crédit, Mobile Money & USSD (offline)

Application mobile (Expo / React Native) permettant de sélectionner une SIM,
détecter automatiquement l'opérateur (Airtel, Orange, Yas, Halotel), acheter
du crédit (carte à gratter ou scan), transférer de l'argent, emprunter du
crédit, faire un retrait cash point — le tout via USSD, sans connexion
internet requise pour l'exécution des transactions.

## ⚠️ Limitations importantes à connaître

- **Android uniquement** pour les fonctionnalités USSD/SIM automatiques.
  iOS ne permet pas l'accès à `TelephonyManager` ni la lecture de réponse USSD
  depuis une app tierce — sur iOS, l'app ouvre l'app Téléphone pré-remplie,
  l'utilisateur doit appuyer sur Appeler, et la réponse s'affiche hors de l'app.
- **Expo Go ne fonctionnera pas.** Il faut un **Custom Dev Client**
  (`expo-dev-client`) car le module natif Kotlin (`modules/ussd-sim`) n'est
  pas inclus dans Expo Go.
- **Les codes USSD dans `src/config/operators.json` sont des exemples
  plausibles, pas les vrais codes officiels.** Vérifie et remplace-les par
  les vrais codes de ton pays/opérateur avant tout usage réel.
- **OCR du scan de carte** branché sur `@react-native-ml-kit/text-recognition`
  (Google ML Kit, 100% on-device/offline). L'extraction cherche la première
  suite de 14 chiffres dans le texte détecté — à tester en conditions réelles
  et ajuster si le format des cartes de ton pays diffère (groupes séparés par
  des espaces, chiffres mélangés à d'autres textes imprimés, etc.).
- **Le flow Mobile Money multi-étapes** (menu → montant → code secret) est
  simplifié ici (ouverture du menu uniquement) — la gestion complète des
  sous-menus dynamiques dépend du format exact de réponse de chaque
  opérateur et doit être testée en conditions réelles.

## Deux codes bien distincts — à ne jamais confondre

- **Code d'accès à l'app (4 chiffres)** : créé librement par l'utilisateur au
  premier lancement (`app/app-lock.tsx` → `AppLockScreen`), sert uniquement à
  déverrouiller l'application (comme un code de verrouillage d'écran).
  Modifiable à tout moment dans **Réglages**. Stocké via `expo-secure-store`
  dans `SecurityContext`.
- **Code secret Mobile Money** : c'est le vrai code confidentiel de
  l'utilisateur auprès de son opérateur. L'application **ne le stocke
  jamais** et **ne propose aucune option pour le modifier** — il est
  redemandé à chaque transaction sensible (achat crédit Mobile Money,
  transfert, retrait) via `<MobileMoneyPinField />`, puis effacé de la
  mémoire immédiatement après l'envoi USSD, succès ou échec.

## État des écrans

Tous les écrans prévus sont maintenant scaffoldés et routés via
`expo-router` (dossier `app/`) :

| Écran | Route | Statut |
|---|---|---|
| Verrouillage app | `/app-lock` | ✅ Fonctionnel |
| Sélection SIM | `/sim-selection` | ✅ Fonctionnel (détection auto + fallback manuel) |
| Accueil | `/home` | ✅ Fonctionnel |
| Achat crédit (carte + Mobile Money) | `/buy-credit` | ✅ Fonctionnel |
| Scan carte à gratter (OCR) | `/scan-card` | ✅ Branché sur ML Kit |
| Vérifier solde | `/check-balance` | ✅ Fonctionnel |
| Transfert Mobile Money | `/transfer` | ✅ Fonctionnel |
| Emprunt crédit | `/loan` | ✅ Fonctionnel (vérif. statut avant emprunt) |
| Retrait cash point | `/withdraw` | ✅ Fonctionnel |
| Historique | `/history` | ✅ Fonctionnel (SQLite local) |
| Réglages (langue/thème/code d'accès) | `/settings` | ✅ Fonctionnel |



- Node.js 20+
- Un compte [Expo](https://expo.dev) (gratuit) pour EAS Build
- Un appareil Android physique pour tester (l'émulateur ne gère pas les
  vraies SIM/USSD)

## Installation locale

```bash
npm install
npx expo prebuild --platform android
npx expo run:android
```

## Build APK via GitHub Actions — sans compte Expo/EAS

Le workflow `.github/workflows/build-apk-gradle.yml` compile l'APK
directement avec Gradle sur les serveurs GitHub, sans passer par le service
cloud EAS et donc sans compte Expo requis.

1. Push le projet sur ton repo GitHub (branche `main`).
2. Le workflow se déclenche automatiquement, ou lance-le manuellement depuis
   l'onglet **Actions** de GitHub (bouton "Run workflow").
3. Deux façons de récupérer l'APK une fois le build terminé (~10–15 min) :
   - **Onglet Actions** → ouvre le run → section "Artifacts" en bas → télécharge
     `omnisim-debug-apk` (zip contenant l'APK).
   - **Onglet Releases** de ton repo → une release `build-N` est créée
     automatiquement avec l'APK attaché en pièce jointe, prête à partager en
     lien direct.
4. Transfère l'APK sur ton téléphone Android (câble, Drive, etc.) et installe-le
   (active "Sources inconnues" si demandé par Android).

**Notes importantes :**
- Cet APK est une build **debug**, non signée pour la production — parfaite
  pour tester, mais à remplacer par une build **release signée** avant
  publication sur le Play Store (nécessite un keystore, non couvert ici).
- Aucun secret GitHub à configurer pour cette méthode : le token
  `GITHUB_TOKEN` utilisé pour créer la Release est fourni automatiquement par
  GitHub Actions.
- `eas.json` reste dans le projet si tu veux basculer sur EAS Build plus tard
  (utile pour les builds de production signées, plus simples à gérer via EAS).

## Structure du projet

```
omnisim/
├── modules/ussd-sim/       # Module natif Android (Kotlin) : SIM + USSD
├── src/
│   ├── screens/            # Écrans de l'app
│   ├── services/           # Logique USSD, SIM, historique SQLite
│   ├── context/            # Thème clair/sombre, sécurité (PIN/biométrie)
│   ├── i18n/                # Traductions FR / MG / EN
│   └── config/operators.json  # Codes USSD par opérateur (À VÉRIFIER)
└── .github/workflows/      # CI/CD build APK
```

## Prochaines étapes suggérées

- Vérifier/remplacer les vrais codes USSD par opérateur et par pays (y compris
  les templates chaînés `transfer`/`withdraw`/`buyCreditMobileMoney` qui
  incluent le PIN — leur structure exacte varie beaucoup et doit être testée)
- Tester le vrai comportement de `sendUssdRequest` pour ces commandes
  chaînées à un seul niveau ; si l'opérateur exige un vrai dialogue
  multi-étapes (envoi progressif avec attente de chaque réponse), il faudra
  adapter `executeUssd` pour enchaîner plusieurs appels `sendUssd` successifs
  au lieu d'un seul code complet
- Affiner l'extraction OCR (`ScanCardScreen.tsx`) selon le vrai visuel des
  cartes de ton pays
- Tester sur appareils dual-SIM réels de chaque opérateur ciblé
- Ajouter un verrouillage automatique de l'app après un délai d'inactivité
  (actuellement le déverrouillage persiste tant que l'app reste ouverte)
