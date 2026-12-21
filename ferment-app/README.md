# Ferment Keeper

A simple Android app for keeping track of your ferments: sourdough, kraut, kombucha, anything.

- **Add a ferment**: name, kind, start date, what's in it, notes.
- **Take photos** of it as it goes.
- **See how long it's been fermenting** ("12 days", or how long it took once finished).
- **Print a QR label** for the jar.

Everything is stored on your phone only. There is no account, server, or internet needed.

## The QR label works on any phone

The QR code holds plain text, like:

```
Rye sourdough starter
Type: Sourdough
Started: 19 Dec 2026
Contains: Rye flour, Water
Ref: AHAC44BB
```

Any phone's normal camera shows that text when pointed at the label. No app or internet is needed. Your own app's **Scan** tab goes one step further and opens the full record with photos and notes.

The label doesn't change after printing. If you edit the name, date or ingredients, print a new one. Ingredients are shortened on the label after about 220 characters so the code stays easy to scan.

## Install it on your Android phone

GitHub builds the app for you (workflow: `.github/workflows/ferment-android-apk.yml`):

1. On GitHub, open the repository's **Actions** tab, then **Ferment Keeper APK**, then the latest green run.
2. Under **Artifacts**, download `ferment-keeper-apk`, then unzip it to get `ferment-keeper.apk`.
3. Open the `.apk` on your phone. Android will ask you to allow installing apps from your browser or file manager; allow it once.

Each change to `ferment-app/` builds a new APK automatically. You can also start a build from the Actions tab with **Run workflow**. Installing a newer APK updates the app and keeps your ferments.

## For developers

```bash
npm install
npx expo start      # run with Expo Go during development
npx tsc --noEmit    # type check
npx eslint src      # lint
```
