# Ferment Keeper

A simple Android app for keeping track of your ferments: sourdough, kraut, kombucha, anything.

- **Add a batch**: name, kind, start date, number of jars, what's in it, notes.
- **Batch references**: each batch gets one like `SAU-001` (prefix from the kind), and each jar its own, like `SAU-001-J02`. References never change once given.
- **Status**: Planned, Fermenting, Curing, Ageing … Completed, Failed, Discarded. Failed and discarded batches stay on record.
- **Take photos** of it as it goes, and see how long it has been going.
- **65 kinds in 7 categories** (vegetables, preserves, charcuterie, cheese & dairy, drinks, bread, koji/soy/fish), each with its own code, e.g. `COP-001` Coppa, `CHD-001` Cheddar. Anything else is `FER-001`.
- **Measurements**: dated readings of weight, pH, temperature, humidity, water activity and gravity. Shows weight loss % from the first weight, pH change, and estimated ABV ((OG − FG) × 131.25). Weight loss is a drying measure, not a safety check.
- **Batch record card**: dates in South African style (typed dd/mm/yyyy, shown as 5 December 2026). With a planned fermentation period it shows the proposed refrigeration date, days remaining and a reminder to assess the batch rather than go by time alone. Tap the main ingredient and the salt line to get the salt % (e.g. 30 g of 1,492 g = 2.01%).
- **Wording per category**: "Proposed refrigeration" for vegetables, "end of drying" for charcuterie, "end of ageing" for cheese, "bottling" for drinks, "bake" for bread.
- **Cure calculator** (charcuterie): tap the meat and curing-salt lines and enter the nitrite/nitrate % from the packet; shows g per kg and ppm.
- **Diary**: dated entries of what was done or seen, with one-tap entries per category.
- **Jar stock**: each container (J01, J02…) marked Full, Opened, Finished or Given away, with where it is stored.
- **Due-soon list**: in-progress batches sorted by days remaining; due within 3 days in orange, overdue in red.
- **Make again** and **Recipes**: start a new batch from an old one, or save it as a recipe with a method and start batches from it. Recipes are in the backup file too.
- **Tools tab**:
  - **Calculators**: salt for a dry-salted ferment, brine (both % conventions), equilibrium cure with nitrite ppm, sourdough hydration, honey for a mead's target gravity.
  - **Starters & cultures**: sourdough starter, SCOBY, kefir grains… with a feeding log, "feed every N days" and the batches made with each.
  - **Chambers**: curing chamber, cheese cave or fridge with targets, temperature/humidity readings against target, and the batches in it now.
  - **Stats**: success rate, average Overall score, money spent and cost per kg, in total and per kind.
- **Costs in rand**: line items, total, and cost per kg / L / jar / bottle from the finished yield.
- **Tasting & review**: 1–10 scores (flavour, aroma, texture …), what worked, what to change, make again? Scores are about quality, not safety.
- **Print QR labels**: one per jar.
- **Backup tab**: save the whole register as a backup file (to Google Drive, email…), export a spreadsheet (CSV) for Google Sheets or Excel, and restore a backup on any phone. Restoring merges and never deletes. Photos are not in the backup file.

Everything is stored on your phone only. There is no account, server, or internet needed. Back up regularly: a lost or reset phone loses whatever isn't in a backup file.

## The QR label works on any phone

The QR code holds plain text, like:

```
Red cabbage kraut
Type: Sauerkraut
Started: 21 Dec 2026
Contains: 1.2 kg red cabbage, 24 g salt (2%)
Ref: SAU-002-J02
```

Any phone's normal camera shows that text when pointed at the label. No app or internet is needed. Your own app's **Scan** tab goes one step further and opens the full record with photos and notes.

The label doesn't change after printing. If you edit the name, date or ingredients, print a new one. Ingredients are shortened on the label after about 220 characters so the code stays easy to scan.

## Installing and updating

- **Updates are automatic.** Each push that changes `ferment-app/` publishes an update (`.github/workflows/ferment-update.yml`). The app downloads it when opened and uses it from the next launch.
- **A new APK is only needed** when the native side changes (new permissions or native modules, or a new `version` in `app.json`). Run **Ferment Keeper APK** from the Actions tab (`.github/workflows/ferment-apk.yml`); the build appears on expo.dev under the `fermentaion-plantation` project, with an **Install** button.
- Both workflows use the Expo token stored in the `FERMENTAION_STATION` repository secret.

## For developers

```bash
npm install
npx expo start      # run with Expo Go during development
npx tsc --noEmit    # type check
npx eslint src      # lint
```
