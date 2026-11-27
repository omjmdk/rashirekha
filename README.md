# Rashirekha · ରାଶିରେଖା

*Kundli, rashifal, matching and panji, in Odia and English.*

Rashirekha is a bilingual (English / ଓଡ଼ିଆ) Vedic horoscope app for Odisha. It installs on Android and iPhone home screens and works offline.

- **Horoscope readings (phalafala):** lagna, Moon sign and nakshatra nature; each planet's house result; yogas and doshas (Gajakesari, Budhaditya, the five Mahapurusha yogas, Kemadruma, Kaal Sarpa, Manglik); the running dasha explained; Sade Sati status.
- **Daily rashifal** for all 12 rashis from the Moon's transit, with yearly Jupiter and Saturn results and a personal tara for your birth star.
- **Kundli matching:** Ashtakoota guna milan (36 points) with Nadi, Bhakoot and Manglik notes.
- **Kundli:** Rashi (D1) and Navamsa (D9) charts in Odia (East Indian) or North Indian style, planet table, nakshatra and pada, dignity, retrograde flags.
- **Accuracy aids:** the birth-time window in which the lagna stays the same, and a warning on any planet within a few arcminutes of a sign, nakshatra or navamsa boundary.
- **Vimshottari dasha** with all antardashas, plus the panchang at birth.
- **Daily panchang:** tithi, nakshatra, yoga and karana at sunrise, with end times and the Odia solar month.
- **Reports:** a framed Janma Patrika PDF (charts, tables, dasha and the full readings) and a one-page matching report. Save, share (WhatsApp, email) or print.
- **Places:** all 30 Odisha district headquarters and nearby cities, or any coordinates. War time (1941–45) and Calcutta time are handled for old birth records.

All calculations run on the device. Nothing is uploaded.

## Calculation method

Sidereal (nirayana) positions with the Lahiri ayanamsa. The Sun and Moon use Jean Meeus's solar and lunar theories (under 1′ error); Mars to Saturn use orbital elements with Jupiter–Saturn perturbations and light-time correction (about 1–3′). Rahu and Ketu can use the mean or true node.

The research file `siddhanta_darpana_mean.js` (kept outside this repository) contains Samanta Chandrasekhar's Siddhanta Darpana mean-motion constants, transcribed from the 1976 Utkal University edition and checked against the book's own tables. It is not used by the app yet.

## Put it online with GitHub Pages

1. Create a new repository on GitHub (for example `rashirekha`).
2. Upload the contents of this folder, or push it:
   ```bash
   git remote add origin https://github.com/YOUR-NAME/rashirekha.git
   git push -u origin main
   ```
3. On GitHub open **Settings → Pages**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`, and save.
4. After a minute the app is live at `https://YOUR-NAME.github.io/rashirekha/`.

To install it on a phone, open that address and choose **Install app** (Android Chrome) or **Share → Add to Home Screen** (iPhone Safari). Open it online once so the fonts are saved for offline use.

### Releasing an update

Change `VERSION` at the top of `sw.js` (for example `ojk-1.0.1`) and `version` in `config.js`, then push. Installed apps pick up the new files the next time they are opened online.

## Free trial and licence keys

The app runs free for 30 days on each device. After that it asks for a licence key.

- Keys are signed with ECDSA P-256. The app contains only the **public** key (`publicKey` in `config.js`), so it can check keys offline but nobody can create keys from the app's code.
- Keys can be lifetime, valid for a number of days, valid until a date, or locked to one device (the Device ID is shown on the app's licence screen).
- Keys are made with the separate **keygen kit**, which holds the private key. Never put the keygen kit or `private-key.json` in this repository.
- Set `contact` in `config.js` to show buyers where to get a key. Change `trialDays` to change the trial length.

**Limits of a web app licence.** The trial date lives in the browser's storage, so clearing the app's data restarts the trial on that device. And because the code is public in this repository, a technical person could edit out the check. Signed keys stop casual sharing and forging, not determined copying. For stronger protection, keep this repository private and host the site elsewhere.

## Files

All files sit in the repository's top level: `index.html`, `app.css`, the scripts (`config.js`, `engine.js`, `i18n.js`, `license.js`, `horoscope.js`, `app.js`), `sw.js`, `manifest.webmanifest` and the icon images.

## Licence

Copyright © 2026. All rights reserved. See `LICENSE`.
