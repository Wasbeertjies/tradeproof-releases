# Ferment Keeper

A phone app for home fermentation, built with Expo (React Native) for iPhone and Android.

- **Batches**: track every ferment: type, ingredients, weight, salt %, start and target dates, container, location, notes and a cover photo.
- **QR labels**: every batch gets an 8-character code (e.g. `X2SKPNZY`) and a QR label you can print or save as a PDF. Scan it in the app to open that batch's full record.
- **Log**: tastings (with a star rating), pH and gravity readings, burps, feeds, notes and photos, shown as a timeline.
- **Reminders**: local notifications ("burp the jar daily at 9 am", "taste in 7 days", "ready on target date"), with presets for each ferment type.
- **Guides**: 17 ferments (sauerkraut, kimchi, pickles, brined veg, hot sauce, beet kvass, kombucha, water and milk kefir, yogurt, sourdough, ginger beer, mead, cider, miso, tempeh, garlic honey). Each guide covers ingredients, equipment, method, how to tell it's ready, troubleshooting, safety and storage.
- **Tools**: salt/brine calculator, ABV from hydrometer readings, °C/°F converter, an "Is it safe?" checker (kahm yeast vs mold, etc.), batch label printing, and backup export/import.

All data stays on the phone. No account or server is needed.

## How the QR codes work

Each label's QR holds a link such as `ferment://batch/X2SKPNZY`. It contains only the batch code; the details live in the app, so the label stays current as you add notes.

- **Scan tab in the app**: opens the batch. If the camera won't focus, you can type the code printed under the QR.
- **Phone's own camera app**: offers to open Ferment Keeper at that batch. This works only in an installed build (see below), not in Expo Go.
- **A different phone** can read the code, but it only finds the batch if that phone has the data. Use **Tools → Backup** to export from one phone and import on the other.

## Run it on your phone

You need [Node.js](https://nodejs.org) (LTS) on your computer.

```bash
cd ferment-app
npm install
npx expo start
```

Install **Expo Go** from the App Store or Play Store, then scan the QR code shown in the terminal. Your phone and computer must be on the same Wi-Fi.

Expo Go is fine for trying the app. Its limits: the phone's built-in camera won't open `ferment://` links, and Android notification support in Expo Go is limited. For a real installable app, make a build with EAS:

```bash
npx eas-cli@latest build --profile preview --platform android   # APK you can install directly
npx eas-cli@latest build --platform ios                          # needs an Apple Developer account
```

## Project layout

```
src/app/              Screens (Expo Router: each file is a route)
  (tabs)/             Batches, Scan, Guides, Tools
  batch/new.tsx       New batch form
  batch/[id]/         Batch detail (QR, log, reminders) and edit
  guide/[slug].tsx    Guide page
  labels.tsx          Print labels for several batches
src/data/guides.ts    All guide content (edit here to add ferments)
src/data/troubleshooting.ts
src/lib/              Storage, QR, labels/printing, reminders, photos, backup, calculators
```

## Checks

```bash
npx tsc --noEmit
npx eslint src
```

## A note on safety

The guides summarise common home-fermentation practice and widely published guidance (e.g. USDA/NCHFP on sauerkraut and pickles). They are not a substitute for judgement: if something looks or smells wrong, throw it out.
