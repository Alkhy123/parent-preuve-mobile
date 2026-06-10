# PARENT PREUVE — MOBILE — Contexte de reprise

> Fichier à charger au début de chaque conversation portant sur la **version mobile** de Parent Preuve.
> Complète (ne remplace pas) `PARENT_PREUVE_CONTEXTE.md` (web), qui reste la référence pour le backend, l'IA et le positionnement juridique.
> En cas de contradiction entre ce fichier et le code réel : **le code fait foi**.

---

## 1. Objectif de la version mobile

Porter Parent Preuve (organisation factuelle d'un dossier parental après décision du JAF) sur **application mobile native**, distribuable à terme sur Android et iOS.

Le positionnement et les règles juridiques sont **identiques au web** :
- jamais « remplace un avocat » ni « conseil juridique personnalisé »
- jamais « remplace un commissaire de justice » / « constat »
- preuve photo = « preuve numérique renforcée, horodatée, scellée », jamais équivalente à un constat
- l'IA propose, l'utilisateur valide ; pas de qualification juridique ; pas d'inférence d'intention

## 2. Décisions d'architecture (actées)

- **Technologie : React Native via Expo** (et non PWA). Choix assumé pour viser une vraie app sur les stores.
- **Dépôt séparé** : `Alkhy123/parent-preuve-mobile` sur GitHub. **Pas de monorepo** — web et mobile sont deux dépôts indépendants. Le pont entre les deux est la base Supabase + les routes API Vercel, déjà déployées.
- **Projet local** : `C:\projets\parent-preuve-mobile` (le web reste dans `C:\projets\parent-preuve`).
- **Backend 100 % réutilisé tel quel** : même Supabase (base, Auth, Storage, RLS), aucun changement serveur. Même base que le web → mêmes comptes, mêmes données.

## 3. Stack mobile

- **Expo SDK 54** (volontairement figé, voir §4)
- **expo-router** (navigation par fichiers, dossier `app/`, **pas de `src/`**)
- TypeScript
- `@supabase/supabase-js` + `@react-native-async-storage/async-storage` + `react-native-url-polyfill`
- Test sur téléphone via **Expo Go** (SDK 54)
- Environnement : Windows / PowerShell / Cursor

## 4. Pourquoi SDK 54 (et pas le dernier)

L'Expo Go publié sur les stores reste **bloqué au SDK 54** pendant la transition vers le SDK 56 (sorti mai 2026). Un projet créé en SDK 55/56 affiche « requires a newer version of Expo Go ».
→ On crée donc le projet avec : `npx create-expo-app@latest parent-preuve-mobile --template default@sdk-54`.
→ Plus tard, le passage aux modules natifs (caméra, GPS, crypto) imposera un **development build** ; à ce moment-là on pourra monter de SDK. Expo Go ne suffira plus pour la preuve photo.

## 5. Variables d'environnement (`.env` à la racine mobile)

```
EXPO_PUBLIC_SUPABASE_URL=...            (même valeur que NEXT_PUBLIC_SUPABASE_URL côté web)
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...(même valeur que NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY côté web)
```

Règle de sécurité (importante, ne pas confondre avec « jamais de secret côté client ») :
- la clé **publishable / anon** est **conçue pour être publique** dans l'app ; ce sont les **policies RLS** (`auth.uid() = user_id`) qui protègent les données. ✅ autorisée dans l'app.
- la clé **service role** et la clé **Mistral** restent **uniquement sur le serveur Vercel**. ❌ jamais dans l'app mobile.
- pour l'IA, l'app mobile **appellera les routes Vercel existantes** (`/api/ia/reformuler`, `/api/ia/extraire`, etc.), jamais Mistral en direct.
- `.env` exclu de Git.

## 6. Fichiers clés déjà créés côté mobile

- `lib/supabase.ts` — client Supabase mobile :
  - `import 'react-native-url-polyfill/auto'`
  - storage = AsyncStorage, `persistSession: true`, `autoRefreshToken: true`, `detectSessionInUrl: false`
  - lit `process.env.EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `app/(tabs)/index.tsx` — écran d'accueil temporairement transformé en **écran de connexion** :
  - si pas de session → formulaire e-mail / mot de passe (`signInWithPassword`)
  - si session → affiche l'e-mail + bouton déconnexion (`signOut`)
  - écoute `onAuthStateChange`, session persistée entre ouvertures

## 7. Rappels base de données utiles (côté web, réutilisables)

- Table enfants : **`children`** — colonnes utiles : `id`, `prenom_ou_alias`, `date_naissance`, triées par `created_at`.
- Convention RLS : chaque table filtre par `auth.uid() = user_id` → l'app n'a pas à gérer le `user_id` à la main en lecture.
- Buckets sensibles privés : `preuves`, `justificatifs`. Jamais publics. URL signées courtes.
- 4 tables règles : `pension_regle`, `frais_regle`, `dvh_regle`, `decision_regle` (champs `source` 'manuel'|'ia', `valide`, `actif`, `enfant_id` nullable).

## 8. Identité visuelle (à réutiliser en mobile)

- Navy `#15233F` (titres, boutons principaux)
- Or `#C2A24C` (accents, avec parcimonie)
- Crème fond `#F8F6F1`
- Sémantiques : vert `#2E6A4D`, rouge `#9B2C2C`, ambre `#8A5A12`
- Une action principale par écran.

## 9. Avancement (juin 2026)

- [x] **Phase 1** — projet Expo SDK 54 qui tourne sur téléphone via Expo Go
- [x] **Phase 2** — client Supabase + écran de connexion + session persistée (authentification réelle sur la vraie base)
- [ ] **Phase 3** — garde d'accès (rediriger vers connexion si non connecté) + nettoyage navigation (retirer l'onglet « Explore ») + 1er écran de données réelles : **liste des enfants en lecture seule**
- [ ] frais / pension / documents / calendrier (lecture)
- [ ] journal factuel (création + garde-fou neutralité)
- [ ] appels aux routes IA Vercel existantes
- [ ] preuve photo native (`expo-camera`, `expo-location`, `expo-crypto`) → nécessite un **development build**
- [ ] export PDF (`expo-print` ou route serveur ; jsPDF non portable tel quel)

## 10. Conventions de travail (rappel)

- Développeur débutant : **une micro-étape testable à la fois**, plan validé avant le code.
- Chemins de fichiers et commandes PowerShell **exacts** ; test attendu après chaque étape.
- `npx expo install` (pas `npm install`) pour des versions compatibles SDK.
- Toujours vérifier le dossier courant (`Get-Location`) avant de lancer une commande.
- Pousser sur GitHub entre les sessions (vérifier que `.env` n'apparaît jamais dans `git status`).

## 11. Pièges Windows déjà rencontrés (et solutions)

- **`fetch failed` / TLS** à l'install : l'antivirus inspecte le HTTPS.
  → `setx NODE_OPTIONS "--use-system-ca"` (pour les nouveaux terminaux) **et** `$env:NODE_OPTIONS = "--use-system-ca"` (pour la session en cours). Nécessite Node 22+.
- **`.env` non pris en compte** : les variables `EXPO_PUBLIC_…` ne sont lues qu'au **démarrage** du serveur.
  → après création/modif du `.env` : `Ctrl + C` puis `npx expo start --clear` (un Fast Refresh ne suffit pas).
- **Mauvais dossier** : un `npm install` lancé hors du projet a pollué `C:\projets` (node_modules + package.json parasites au niveau parent), provoquant des erreurs Metro `Unable to resolve "../../App"`.
  → toujours `cd C:\projets\parent-preuve-mobile` avant les commandes.
- **`.env.txt` au lieu de `.env`** : Windows masque l'extension `.txt`. Vérifier avec `Get-ChildItem -Force -Filter ".env*"`.

## 12. Mémo Expo Go (test quotidien)

- Le PC fait tourner le serveur (`npx expo start`), le téléphone affiche l'app via Wi-Fi.
- Scanner le QR **une fois** ; ensuite chaque **sauvegarde de fichier** recharge l'app (Fast Refresh).
- **Secouer le téléphone** → menu dev → **Reload** (recharge forcée).
- Terminal : `r` recharge, `Ctrl + C` arrête le serveur.
- Écran rouge = erreur de code (indique fichier + ligne).
- Réseau bloqué : ajouter `--tunnel` à `npx expo start`.