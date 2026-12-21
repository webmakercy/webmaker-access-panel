# WebMaker Access Panel

A small WordPress plugin that gives visitors reading and display options: text size, spacing, plain font, dark or light contrast, highlighted links, no animations, large cursor and a reading guide. A **Listen** button reads the page aloud.

- Written from scratch by WebMakerCY.
- Everything is served from your own site. No outside requests, accounts or tracking on the front end.
- Choices are kept in the visitor's own browser (`localStorage`), and only after they choose something.
- Texts in English, Greek, Italian, Polish, Swedish and Czech, following the page language.
- Listen uses the voices of the visitor's device. Which languages work depends on the device. The plugin prefers voices that run on the device; some browsers also offer online voices, and those send the text to the browser's maker.
- Listen says written shorthand the way a person would ("εκπαιδευτές/τριες", "e.g.", "< 20"): rules in `assets/speech.js`. Extra words can be added under **Pronunciation** in the settings.
- Position, colour and Listen on/off: **Settings → Access Panel**.

The panel is a help for visitors. It does not replace accessible content and code, and does not make a site WCAG compliant by itself.

## Release an update

1. Change `Version:` and `WMAP_VERSION` in `webmaker-access-panel.php`, commit and push.
2. `gh release create vX.Y.Z` (the tag must match the version). Sites then show the update in wp-admin.

First install: `python build_zip.py`, then upload `dist/webmaker-access-panel.zip`.

Bundled: Plugin Update Checker 5.6 (MIT), Yahnis Elsts. License: GPL-2.0-or-later.
