# Zuriel Master Bible Database

This folder is the single in-repository home for the unified Bible application and study-database foundation.

## Scripture foundation
The existing root file `kjv.72bec70fcd.json` remains the exact KJV source of truth already used by Zuriel. Keep it unchanged; do not replace it with another KJV edition.

## Current contents
- Relational database schema for Scripture, translations, original-language resources, dictionaries, concordance, cross-references, topics, study notes and user-created material.
- Canonical 66-book catalogue.
- 450-topic study catalogue seed (`topics_450_seed.csv`; headings remain draft until verse mapping and editorial review).
- 32 devotional study seeds (`devotional_study_seed.csv`): prayers, declarations, affirmations and reflections; all remain draft.
- Import and quality rules for source verification, copyright/licence tracking and data integrity.

## Completeness status
This is the database foundation and catalogue seed, not a claim that every reference resource has been populated. The KJV text remains in the existing root JSON file. Greek/Hebrew/Aramaic lexicons, Strong's mappings, dictionaries, encyclopedias, commentaries, concordance, cross-references, historical/geographical resources and the larger 400–500-topic collection still require verified source datasets and licence review before being marked complete.

## Principles
1. Offline-first; no paid upgrade is required by this data model.
2. Preserve the bundled KJV exactly.
3. Separate biblical text from commentary, interpretation and devotional writing.
4. Record source, edition, licence, attribution and verification status for every imported resource.
5. Never invent lexical meanings, Strong's numbers, cross-references or quotations.
6. Keep user notes, highlights, bookmarks, prayers and declarations exportable.

## Build the single offline package
Run `python master-bible-database/build_master_database.py` from the repository root. It imports the existing KJV JSON into one SQLite database, adds the topic and devotional seeds, builds full-text verse search, validates 66 books / 1,189 chapters / 31,102 verses, and creates `Zuriel-Master-Bible-Database.zip`. A GitHub Actions workflow also builds the ZIP automatically on relevant pushes and manual dispatch; its output is published as one workflow artifact.

The builder records the source SHA-256 and an honest resource-status manifest. The ZIP is a single package; it does not falsely label empty lexicon/reference tables as populated.

See schema.sql and QUALITY_AND_IMPORT.md for implementation requirements.
