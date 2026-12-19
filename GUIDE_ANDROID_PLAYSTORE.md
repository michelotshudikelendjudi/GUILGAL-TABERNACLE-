# Guide : Générer l'APK (téléphone) et l'AAB (Google Play Store)

Votre application **GUILGAL TABERNACLE** est entièrement empaquetée avec Capacitor dans le dossier `android/`.

Tout le contenu est inclus **à l'intérieur** de l'application (Bible Louis Segond 1910 complète, 868 cantiques et les 1 240 brochures de 1947 à 1965). La permission Internet a été retirée du manifeste Android : **aucune connexion n'est demandée ni pour l'installation, ni pour l'utilisation.**

---

## Option 1 : Automatique via GitHub (sans installer Android Studio)

1. Cliquez sur le bouton **GitHub** dans AI Studio pour envoyer le projet sur votre compte GitHub.
2. Sur GitHub, ouvrez l'onglet **Actions** → workflow **Build Android APK & AAB**.
3. Cliquez sur **Run workflow** (ou attendez la fin du premier lancement automatique).
4. Une fois terminé, téléchargez l'archive **GUILGAL-TABERNACLE-Android** qui contient :
   - `GUILGAL-TABERNACLE-telephone.apk` → à copier sur votre téléphone Android et installer directement.
   - `GUILGAL-TABERNACLE-playstore.aab` → à importer sur Google Play Console.

### Pour signer le fichier AAB avant publication sur Google Play Store
Créez une clé de signature (une seule fois) :
```bash
keytool -genkey -v -keystore guilgal-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias guilgal
```
Puis ajoutez dans GitHub → **Settings** → **Secrets and variables** → **Actions** :
- `ANDROID_KEYSTORE_BASE64` : contenu encodé en Base64 du fichier `guilgal-release.jks`
- `ANDROID_KEYSTORE_PASSWORD` : mot de passe du keystore
- `ANDROID_KEY_ALIAS` : `guilgal`
- `ANDROID_KEY_PASSWORD` : mot de passe de la clé

Relancez le workflow : l'APK et l'AAB générés seront automatiquement signés et prêts pour Google Play Store.

---

## Option 2 : Sur ordinateur avec Android Studio

1. Récupérez le projet sur votre ordinateur et installez les dépendances :
   ```bash
   npm install
   npm run android:sync
   ```
2. Ouvrez le dossier `android/` dans **Android Studio**.
3. Pour l'APK téléphone : **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
4. Pour l'AAB Play Store : **Build → Generate Signed Bundle / APK… → Android App Bundle**.
