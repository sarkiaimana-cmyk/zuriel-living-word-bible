# Zuriel Living Word Bible

An independent, offline-first Bible reading and study app.

**His Words.. My life.. My Victory.**

## Bible translation access

- The King James Version (KJV) is the bundled offline Bible and remains available without an internet connection.
- Online translation comparison is optional and lists only versions returned by the configured publisher-authorised provider account.
- YouVersion, NET Bible and ESV passages are not stored offline by default. A provider catalogue listing does not grant offline storage permission.
- API.Bible chapter caching is limited to the current chapter and follows the app's 14-day refresh policy. It is not a full-edition download.
- Full 66-book editions can be installed from a Zuriel edition JSON file only when the publisher's licence permits offline storage. The installer checks all canonical books, every chapter, non-empty verse text, source, copyright and licence reference before making the edition available offline. The app records the user's licence confirmation; it does not independently certify the publisher's licence.
- A complete-edition import is not a substitute for publisher permission. Do not create or import an offline copy unless the applicable licence expressly permits it.

## Full-edition JSON import format

The translation panel provides **Install a complete Bible edition**. Select a `.json` file in the format below and confirm that you have permission to store the complete edition offline. Books must be in canonical Bible order, with each book's complete chapter list and each chapter's verse strings.

```json
{
  "schema": "zuriel-bible-edition-v1",
  "versionCode": "EXAMPLE",
  "versionName": "Example Bible Edition",
  "source": "Publisher or authorised source",
  "copyright": "Exact publisher copyright notice",
  "licenseReference": "URL or identifier for the applicable offline-storage licence",
  "offlineStorageAllowed": true,
  "books": [
    {
      "name": "Genesis",
      "chapters": [
        ["Verse 1 text", "Verse 2 text"]
      ]
    }
  ]
}
```

The example above is only a format illustration, not a complete Bible file. A valid import must contain all 66 books and all chapters. Zuriel validates the edition, stages its verse records, and only then marks it as installed. An interrupted or invalid import is not shown as a completed edition.

## Study database

The local study database includes dedicated tables for Bible versions, canonical books, multi-version verse text, Hebrew/Greek lexicon entries, verse-word mappings, personal notes, highlights, bookmarks, prayers and reading progress. Verse text is keyed by `(verseId, versionCode)` for parallel lookup and cross-translation search.

The curated Strong's lookup index is not a complete lexicon. Zuriel does not claim a verse-word mapping is verified unless the corresponding lexicon entry is verified.

## Privacy and personal records

Personal study records are stored on the device. Database migration preserves the existing local records; it does not clear the original local storage.


## Unified Master Bible Database

The unified database foundation, schema, canonical book catalogue, topic seeds, and import/quality requirements are maintained in [`master-bible-database/`](./master-bible-database/). The existing bundled KJV JSON remains unchanged and is the Scripture source for this project. The database folder documents which reference collections still require verified, licence-cleared imports; it is not yet a fully populated reference library.
