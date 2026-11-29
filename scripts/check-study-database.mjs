import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const database = await readFile(new URL("../zuriel-study-database.js", import.meta.url), "utf8");
const settings = await readFile(new URL("../zuriel-settings.js", import.meta.url), "utf8");
const index = await readFile(new URL("../index.html", import.meta.url), "utf8");
const packaging = await readFile(new URL("../scripts/prepare-web.mjs", import.meta.url), "utf8");
const worker = await readFile(new URL("../sw.js", import.meta.url), "utf8");
const translation = await readFile(new URL("../zuriel-translations.js", import.meta.url), "utf8");
const design = await readFile(new URL("../zuriel-experience-design.js", import.meta.url), "utf8");
const books = require("../bible-data.js");

assert.doesNotThrow(() => new Function(database), "Study database module must parse.");
assert.doesNotThrow(() => new Function(settings), "Settings module must parse.");
assert.doesNotThrow(() => new Function(design), "Experience design module must parse.");
assert.equal(books.length, 66, "The canonical book catalogue must contain all 66 books.");
for (const store of ["bibleVersions","bibleBooks","verseTexts","lexiconEntries","verseWordMappings","studyNotes","highlights","bookmarks","personalPrayers","readingProgress"]) {
  assert.ok(database.includes('"'+store+'"'), "Missing database store: "+store);
}
assert.ok(database.includes('keyPath:["verseId","versionCode"]'), "Verse texts must use the composite verse/version key.");
assert.ok(database.includes("getParallelVerseTexts"), "Parallel version lookup API is required.");
assert.ok(database.includes("getChapterTexts"), "Chapter retrieval must support multiple stored editions.");
assert.ok(database.includes("searchParallelVerseTexts"), "Cross-translation search API is required.");
assert.ok(database.includes("importKJVCorpus"), "The validated bundled KJV corpus must populate normalized verse text rows.");
assert.ok(database.includes("importBibleEdition"), "A validated full-edition installer must be available.");
assert.ok(database.includes('edition.offlineStorageAllowed !== true'), "The importer must require explicit offline-storage rights.");
assert.ok(database.includes('edition.rightsConfirmed !== true'), "The importer must require user confirmation of the licence.");
assert.ok(database.includes('edition.books.length !== 66'), "The importer must reject incomplete editions.");
assert.ok(database.includes('stagingCode'), "The importer must stage and validate a complete edition before activation.");
assert.ok(translation.includes("Install a complete Bible edition"), "Translation controls must expose full-edition installation.");
assert.ok(translation.includes("Read installed edition"), "Users must be able to read a fully installed edition offline.");
assert.ok(translation.includes("editionRights.checked"), "Offline installation must require the user's rights confirmation.");
assert.ok(database.includes('typeof bibleBooks !== "undefined"'), "The browser database must seed from the canonical book index exposed as a global lexical binding.");
assert.ok(index.includes("importKJVCorpus(data, bibleBooks, bookCodes)"), "The KJV reader must trigger normalized indexing after integrity validation.");
assert.ok(database.includes('create("bibleBooks"'), "Canonical Bible books must have a dedicated store.");
assert.ok(database.includes('create("verseWordMappings"'), "Verse-to-original-word mapping store is required.");
assert.ok(database.includes('lexicon.verified !== true'), "Unverified lexicon entries must never be used to create verse-word mappings.");
assert.ok(database.includes('verified:false'), "Curated lookup index records must remain explicitly unverified.");
assert.ok(database.includes('zurielStudyDbMigrationV1'), "Personal record migration must be versioned and idempotent.");
assert.ok(database.includes('migratedFrom:"zuriel_personal_notes_v1"'), "Existing study notes must be migrated.");
assert.ok(database.includes('migratedFrom:"zuriel_prayer_journal_v1"'), "Existing prayer journal entries must be migrated.");
assert.ok(!/localStorage\.removeItem|localStorage\.clear\(/.test(database), "Migration must not delete existing personal records.");
assert.ok(settings.includes('id="zurielStudyDatabaseOverview"'), "Settings must expose the live database overview.");
assert.ok(settings.includes("getOverview()"), "Settings must read live table counts.");
assert.equal(settings.split("<article><strong>").length - 1, 10, "Settings must display all ten schema tables.");
assert.ok(index.includes('src="zuriel-study-database.js"'), "App entry point must load the study database.");
assert.ok(index.includes('src="zuriel-experience-design.js"'), "App entry point must load the distinct experience design.");
assert.ok(packaging.includes('"zuriel-study-database.js"'), "Android web packaging must include the database.");
assert.ok(packaging.includes('"zuriel-experience-design.js"'), "Android web packaging must include the design layer.");
assert.ok(worker.includes('"./zuriel-study-database.js"'), "Offline shell must precache the database.");
assert.ok(worker.includes('"./zuriel-experience-design.js"'), "Offline shell must precache the design layer.");
assert.ok(/zuriel-bible-offline-v\d+/.test(worker), "Service worker cache version must be set.");
assert.ok(design.includes("#zurielHomeDashboard .home-identity-hero"), "Home must have a distinct editorial hero design.");
assert.ok(design.includes("#zurielPersonalSpace .zps-tabs"), "Study Space must have its own card-based design.");

console.log("Study database checks passed: 10 stores, compound translation key, 66-book catalogue, guarded lexicon mapping, safe personal-record migration, live Settings overview, and offline app packaging.");
