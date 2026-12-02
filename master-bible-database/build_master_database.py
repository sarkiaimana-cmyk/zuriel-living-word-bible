#!/usr/bin/env python3
"""Build Zuriel's single offline master Bible SQLite database and ZIP package.

Run from the repository root:
  python master-bible-database/build_master_database.py

The script preserves the existing root KJV JSON verbatim at source level and
imports its verse strings without rewriting punctuation or bracket markup.
It does not fabricate missing lexicon, dictionary, commentary or cross-reference
records. Those tables remain ready for properly licensed source imports.
"""
from __future__ import annotations
import csv, hashlib, json, sqlite3, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "master-bible-database"
KJV = ROOT / "kjv.72bec70fcd.json"
DB = DATA / "zuriel_master_bible.sqlite"
ZIP = ROOT / "Zuriel-Master-Bible-Database.zip"
EXPECTED_BOOKS, EXPECTED_CHAPTERS, EXPECTED_VERSES = 66, 1189, 31102

def read_csv(path):
    with path.open("r", encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))

def main():
    if not KJV.is_file():
        raise SystemExit(f"Missing exact project KJV source: {KJV}")
    books = read_csv(DATA / "books.csv")
    if len(books) != EXPECTED_BOOKS:
        raise SystemExit(f"Book catalogue count is {len(books)}, expected {EXPECTED_BOOKS}")
    raw = KJV.read_bytes()
    bible = json.loads(raw.decode("utf-8"))
    if not isinstance(bible, dict):
        raise SystemExit("KJV JSON root must be a book-keyed object")
    codes = {b["abbreviation"]: b for b in books}
    if set(bible) != set(codes):
        missing, extra = sorted(set(codes)-set(bible)), sorted(set(bible)-set(codes))
        raise SystemExit(f"KJV book keys mismatch. Missing={missing}; extra={extra}")

    if DB.exists(): DB.unlink()
    con = sqlite3.connect(DB)
    con.execute("PRAGMA foreign_keys=ON")
    con.executescript((DATA / "schema.sql").read_text(encoding="utf-8"))
    con.executescript("""
      CREATE TABLE IF NOT EXISTS study_item_references (
        item_id TEXT NOT NULL, reference_text TEXT NOT NULL,
        PRIMARY KEY(item_id, reference_text),
        FOREIGN KEY(item_id) REFERENCES study_items(item_id)
      );
      CREATE VIRTUAL TABLE IF NOT EXISTS verse_search USING fts5(
        version_code UNINDEXED, book_name UNINDEXED,
        chapter UNINDEXED, verse UNINDEXED, verse_text,
        tokenize='unicode61'
      );
    """)
    con.execute("""INSERT INTO source_registry
      (source_id,title,creator,edition,source_url,licence_name,attribution,
       copyright_status,verification_status,notes)
      VALUES(?,?,?,?,?,?,?,?,?,?)""",
      ("zuriel-kjv-existing","Existing Zuriel KJV JSON","Existing project source",
       "Exact repository file","https://github.com/sarkiaimana-cmyk/zuriel-living-word-bible/blob/main/kjv.72bec70fcd.json",
       "Project-supplied source; verify jurisdiction-specific redistribution terms",
       "King James Version (KJV); source file retained unchanged","source-preserved",
       "structure-verified","Do not substitute another KJV edition."))
    con.execute("INSERT INTO bible_versions(version_code,version_name,source_id,offline_allowed,attribution) VALUES(?,?,?,?,?)",
      ("KJV","King James Version","zuriel-kjv-existing",1,"King James Version (KJV); exact existing Zuriel project file"))
    total_chapters = total_verses = 0
    for b in books:
        bid = int(b["book_id"])
        con.execute("""INSERT INTO bible_books
          (book_id,canonical_order,testament,name,abbreviation,chapter_count)
          VALUES(?,?,?,?,?,?)""",
          (bid,int(b["canonical_order"]),b["testament"],b["name"],b["abbreviation"],int(b["chapter_count"])))
        chapters = bible[b["abbreviation"]]
        if len(chapters) != int(b["chapter_count"]):
            raise SystemExit(f"{b['name']}: chapter count mismatch")
        total_chapters += len(chapters)
        for ci, verses in enumerate(chapters, 1):
            if not isinstance(verses, list) or not verses:
                raise SystemExit(f"{b['name']} {ci}: missing or invalid verse list")
            for vi, verse_text in enumerate(verses, 1):
                if not isinstance(verse_text, str) or not verse_text.strip():
                    raise SystemExit(f"{b['name']} {ci}:{vi}: empty or invalid verse")
                con.execute("INSERT INTO bible_verses VALUES(?,?,?,?,?,?)",
                  ("KJV",bid,ci,vi,verse_text,"zuriel-kjv-existing"))
                con.execute("INSERT INTO verse_search VALUES(?,?,?,?,?)",
                  ("KJV",b["name"],str(ci),str(vi),verse_text))
                total_verses += 1
    if (len(books),total_chapters,total_verses) != (EXPECTED_BOOKS,EXPECTED_CHAPTERS,EXPECTED_VERSES):
        raise SystemExit(f"Integrity failure: {len(books)} books, {total_chapters} chapters, {total_verses} verses")

    topics = read_csv(DATA / "topics_450_seed.csv")
    if len(topics) != 450:
        raise SystemExit(f"Expected 450 topic seeds; found {len(topics)}")
    for t in topics:
        con.execute("INSERT INTO topics(topic_id,topic_name,summary,editorial_status) VALUES(?,?,?,?)",
          (t["topic_id"],t["topic_name"],t["summary"],t["editorial_status"]))

    devotional_path = DATA / "devotional_study_seed.csv"
    devotionals = read_csv(devotional_path)
    for d in devotionals:
        con.execute("""INSERT INTO study_items
          (item_id,item_type,title,body,related_topic_id,source_id,editorial_status)
          VALUES(?,?,?,?,?,?,?)""",
          (d["item_id"],d["item_type"],d["title"],d["body"],None,None,d["editorial_status"]))
        for ref in filter(None, (x.strip() for x in d.get("verse_references","").split(";"))):
            con.execute("INSERT OR IGNORE INTO study_item_references VALUES(?,?)",(d["item_id"],ref))
    con.commit()
    checks = {
      "books": con.execute("SELECT count(*) FROM bible_books").fetchone()[0],
      "chapters": con.execute("SELECT count(DISTINCT book_id||':'||chapter) FROM bible_verses").fetchone()[0],
      "verses": con.execute("SELECT count(*) FROM bible_verses").fetchone()[0],
      "topics": con.execute("SELECT count(*) FROM topics").fetchone()[0],
      "devotional_items": con.execute("SELECT count(*) FROM study_items").fetchone()[0],
      "search_rows": con.execute("SELECT count(*) FROM verse_search").fetchone()[0],
    }
    con.close()
    if checks["books"] != EXPECTED_BOOKS or checks["chapters"] != EXPECTED_CHAPTERS or checks["verses"] != EXPECTED_VERSES:
        raise SystemExit(f"Post-import database validation failed: {checks}")
    manifest = {
      "package":"Zuriel Master Bible Database",
      "version":"1.0.0",
      "scripture_source":"kjv.72bec70fcd.json (existing repository file, not replaced)",
      "integrity":checks,
      "source_sha256":hashlib.sha256(raw).hexdigest(),
      "resource_status":{
        "KJV":"imported and count-validated",
        "topics":"450 draft topic headings imported; verse mapping/editorial review pending",
        "devotional":"32 draft prayers/declarations/affirmations/reflections imported",
        "lexicons":"schema ready; verified Hebrew/Aramaic/Greek dataset not yet imported",
        "strongs_mappings":"not yet imported",
        "dictionaries_encyclopedias_commentaries":"schema ready; verified licensed datasets not yet imported",
        "concordance":"schema ready; not yet populated",
        "cross_references":"schema ready; not yet populated",
        "people_places_events_timelines":"not yet populated"
      }
    }
    (DATA / "BUILD_MANIFEST.json").write_text(json.dumps(manifest,indent=2)+"\n",encoding="utf-8")
    files = [DB, DATA/"README.md", DATA/"QUALITY_AND_IMPORT.md", DATA/"schema.sql",
             DATA/"books.csv", DATA/"topics_450_seed.csv", DATA/"devotional_study_seed.csv",
             DATA/"KJV_VERIFICATION.json", DATA/"BUILD_MANIFEST.json", KJV]
    with zipfile.ZipFile(ZIP,"w",zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        for p in files: z.write(p, p.relative_to(ROOT))
        z.write(Path(__file__),Path(__file__).relative_to(ROOT))
    print(json.dumps({"database":str(DB),"zip":str(ZIP),"integrity":checks},indent=2))

if __name__ == "__main__":
    main()
