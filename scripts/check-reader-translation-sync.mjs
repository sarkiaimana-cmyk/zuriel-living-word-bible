import assert from "node:assert/strict";
import fs from "node:fs";

const navigation = fs.readFileSync("zuriel-grid-navigation.js", "utf8");
const topbar = fs.readFileSync("zuriel-reader-topbar.js", "utf8");

assert.match(navigation, /function publishTranslationSelection\(version, available\)/,
  "navigation publishes the final translation state");
assert.match(navigation, /new CustomEvent\("zuriel:translation-changed"/,
  "navigation emits a shared translation-change event");
assert.match(navigation, /publishTranslationSelection\("KJV", true\)/,
  "choosing KJV confirms the offline version");
assert.match(navigation, /if \(!selected\)[\s\S]*?publishTranslationSelection\("KJV", false\)/,
  "an unavailable online edition restores KJV in the selector");
assert.match(navigation, /else \{[\s\S]*?publishTranslationSelection\("KJV", false\)/,
  "a missing translation service cannot leave a false selected edition");
assert.match(navigation, /publishTranslationSelection\(version, true\)/,
  "only a successfully loaded edition becomes the active selection");
assert.match(topbar, /window\.addEventListener\("zuriel:translation-changed"[\s\S]*?setTranslation\(event\.detail\.version\)/,
  "the compact top selector follows the actual reader version");
assert.match(topbar, /translationSelect\.addEventListener\("change"[\s\S]*?tab\.click\(\)/,
  "the compact selector uses the same translation-loading path as the version chips");

console.log("Reader translation synchronization checks passed.");
