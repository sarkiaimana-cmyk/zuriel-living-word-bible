# Zuriel Master Bible Database

This folder is the single in-repository home for the unified Bible application and study-database foundation.

## Scripture foundation
The existing root file `kjv.72bec70fcd.json` remains the exact KJV source of truth already used by Zuriel. Keep it unchanged; do not replace it with another KJV edition.

## Current contents
- Relational database schema for Scripture, translations, original-language resources, dictionaries, concordance, cross-references, topics, study notes and user-created material.
- Canonical 66-book catalogue.
- Starter topic catalogue.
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

See schema.sql and QUALITY_AND_IMPORT.md for implementation requirements.
