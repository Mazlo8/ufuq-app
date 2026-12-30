# Ufuq (أُفُق)

An Arabic app for adhkar and prayer times on Android and iPhone, built with
[Capacitor](https://capacitorjs.com). It has no accounts, ads or tracking.

This is an early version. It is not in the app stores yet.

## Features

- Adhkar with a counter and light vibration
- Prayer times calculated on the device, for a chosen city or the current location
- Prayer notifications
- A next-prayer widget for Android and iPhone

## Build

You need Node.js 24, plus Java 21 and the Android SDK for Android, or a Mac with Xcode for iPhone.

```sh
npm ci

# Android
npx cap sync android
cd android && ./gradlew assembleDebug

# iPhone: sync, then open ios/App/App.xcodeproj in Xcode
npx cap sync ios
```

`www/` holds the ready-built web part, so you don't need `build.mjs` to build the
apps. That script copies the website from a separate folder that is not in this repo.

## Checks

Both GitHub Actions workflows are started by hand:

- **build** compiles the Android and iPhone apps.
- **iphone pictures** runs the app on a simulated iPhone, waits for a real prayer
  notification and saves screenshots.

## Contributing

Bug reports and pull requests are welcome. Please do not change the text of the
Quran or the hadith. Report a mistake in an issue, with its source.

## Licence

The project's own code is under the [MIT licence](LICENSE). It does not cover
third-party material, which keeps its own terms:

- Quran text: [Tanzil Project](https://tanzil.net), CC BY 3.0. Changing the text is not allowed; see the notice in `www/js/quran.js`.
- Hadith and adhkar texts: [HadeethEnc.com](https://hadeethenc.com), copied unchanged
- City data: [GeoNames](https://www.geonames.org), CC BY 4.0
- Prayer time library (adhan) and the Noto Kufi Arabic and Scheherazade New fonts: see `www/licences/`
