// Copy to Site.js and fill in your installation's values.
// Site.js is git-ignored; this file is excluded from clasp push (.claspignore).
var ORG_NAME         = 'Brf Example';
// Zaptec installation IDs. Sessions from all of them are included.
var INSTALLATION_IDS = ['00000000-0000-0000-0000-000000000000'];
// Charger ID → apartment and the electricity meter the charger is on.
var CHARGER_NAMES    = {
  '11111111-1111-1111-1111-111111111111': { name: 'Lägenhet 1', meter: 'Mätare A' },
  '22222222-2222-2222-2222-222222222222': { name: 'Lägenhet 2', meter: 'Mätare B' },
};
