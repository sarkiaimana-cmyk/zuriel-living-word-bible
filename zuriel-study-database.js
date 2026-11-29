/* Zuriel Living Word Bible — normalized offline study database.
   This establishes the schema and safely migrates existing personal records.
   It does not fabricate licensed translation text or unverified Strong's mappings. */
(function (root) {
  "use strict";
  if (root.ZurielStudyDatabase) return;

  const DB_NAME = "zuriel-living-word-study";
  const DB_VERSION = 1;
  const STORE_NAMES = [
    "bibleVersions", "bibleBooks", "verseTexts", "lexiconEntries",
    "verseWordMappings", "studyNotes", "highlights", "bookmarks",
    "personalPrayers", "readingProgress"
  ];
  const VERSION_SEEDS = [
    { versionCode:"KJV", versionName:"King James Version", source:"Bundled KJV corpus", status:"offline-ready", offlineComplete:true, rightsVerified:true },
    { versionCode:"GNT", versionName:"Good News Translation", source:"Provider access pending verification", status:"not-installed", offlineComplete:false },
    { versionCode:"AMP", versionName:"Amplified Bible", source:"Provider access; offline rights not confirmed", status:"not-installed", offlineComplete:false },
    { versionCode:"LB", versionName:"Living Bible", source:"Exact edition and rights pending verification", status:"not-installed", offlineComplete:false },
    { versionCode:"TPT", versionName:"The Passion Translation", source:"Provider access; offline rights not confirmed", status:"not-installed", offlineComplete:false },
    { versionCode:"NLT", versionName:"New Living Translation", source:"Provider access; offline rights not confirmed", status:"not-installed", offlineComplete:false },
    { versionCode:"NET", versionName:"New English Translation", source:"Provider access; offline rights not confirmed", status:"not-installed", offlineComplete:false },
    { versionCode:"NIV", versionName:"New International Version", source:"Provider access; offline rights not confirmed", status:"not-installed", offlineComplete:false },
    { versionCode:"ESV", versionName:"English Standard Version", source:"Crossway access not configured", status:"not-installed", offlineComplete:false },
    { versionCode:"NASB", versionName:"New American Standard Bible", source:"Provider access; offline rights not confirmed", status:"not-installed", offlineComplete:false },
    { versionCode:"CSB", versionName:"Christian Standard Bible", source:"Provider access pending verification", status:"not-installed", offlineComplete:false },
    { versionCode:"NKJV", versionName:"New King James Version", source:"Provider access; offline rights not confirmed", status:"not-installed", offlineComplete:false }
  ];

  let dbPromise;
  let initPromise;
  const listeners = new Set();
  let lexiconImportPromise = null;

  function requestResult(request) {
    return new Promise(function (resolve, reject) {
      request.onsuccess = function () { resolve(request.result); };
      request.onerror = function () { reject(request.error || new Error("Database request failed.")); };
    });
  }
  function transactionDone(tx) {
    return new Promise(function (resolve, reject) {
      tx.oncomplete = function () { resolve(); };
      tx.onerror = function () { reject(tx.error || new Error("Database transaction failed.")); };
      tx.onabort = function () { reject(tx.error || new Error("Database transaction was cancelled.")); };
    });
  }
  function openDatabase() {
    if (dbPromise) return dbPromise;
    if (!root.indexedDB) return Promise.reject(new Error("This device does not support the offline study database."));
    dbPromise = new Promise(function (resolve, reject) {
      const request = root.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = function () {
        const db = request.result;
        function create(name, options, indexes) {
          const store = db.objectStoreNames.contains(name)
            ? request.transaction.objectStore(name)
            : db.createObjectStore(name, options);
          (indexes || []).forEach(function (index) {
            if (!store.indexNames.contains(index[0])) store.createIndex(index[0], index[1], { unique: !!index[2] });
          });
        }
        create("bibleVersions", { keyPath:"versionCode" }, [["status","status"]]);
        create("bibleBooks", { keyPath:"bookId" }, [["bookOrder","bookOrder",true],["testament","testament"]]);
        create("verseTexts", { keyPath:["verseId","versionCode"] }, [["byVersion","versionCode"],["byReference",["bookId","chapter","verseNumber"]]]);
        create("lexiconEntries", { keyPath:"strongsId" }, [["language","language"],["lemma","lemma"]]);
        create("verseWordMappings", { keyPath:"mappingId" }, [["verseId","verseId"],["versionCode","versionCode"],["strongsId","strongsId"]]);
        create("studyNotes", { keyPath:"id" }, [["reference","reference"],["updatedAt","updatedAt"]]);
        create("highlights", { keyPath:"id" }, [["reference","reference"],["versionCode","versionCode"]]);
        create("bookmarks", { keyPath:"id" }, [["reference","reference"],["createdAt","createdAt"]]);
        create("personalPrayers", { keyPath:"id" }, [["reference","reference"],["createdAt","createdAt"]]);
        create("readingProgress", { keyPath:"id" }, [["updatedAt","updatedAt"]]);
      };
      request.onsuccess = function () {
        const db = request.result;
        db.onversionchange = function () { db.close(); dbPromise = null; };
        resolve(db);
      };
      request.onerror = function () { reject(request.error || new Error("Could not open the offline study database.")); };
      request.onblocked = function () { reject(new Error("Close another Zuriel tab and reopen Study Settings to finish the database update.")); };
    });
    return dbPromise;
  }
  function bookRows() {
    const books = Array.isArray(root.bibleBooks) ? root.bibleBooks : (typeof bibleBooks !== "undefined" && Array.isArray(bibleBooks) ? bibleBooks : []);
    return books.map(function (book, index) {
      const bookId = String(book.name || "").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
      return { bookId:bookId, bookName:book.name, testament:index < 39 ? "Old Testament" : "New Testament", bookOrder:index + 1, chapterCount:Number(book.chapters) || 0 };
    });
  }
  function localArray(key) {
    try {
      const raw = root.localStorage && root.localStorage.getItem(key);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) { return []; }
  }
  function makeId(prefix) {
    if (root.crypto && typeof root.crypto.randomUUID === "function") return prefix + "-" + root.crypto.randomUUID();
    return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
  }
  async function seedAndMigrate(db) {
    const tx = db.transaction(STORE_NAMES, "readwrite");
    const versions = tx.objectStore("bibleVersions");
    const books = tx.objectStore("bibleBooks");
    const notes = tx.objectStore("studyNotes");
    const prayers = tx.objectStore("personalPrayers");
    const bookmarks = tx.objectStore("bookmarks");
    const progress = tx.objectStore("readingProgress");
    VERSION_SEEDS.forEach(function (row) {
      const lookup = versions.get(row.versionCode);
      lookup.onsuccess = function () {
        if (!lookup.result) versions.add(Object.assign({ updatedAt:new Date().toISOString() }, row));
        else if (row.versionCode === "KJV") versions.put(Object.assign({},lookup.result,row,{updatedAt:new Date().toISOString()}));
      };
    });
    bookRows().forEach(function (row) { books.put(row); });

    let migrated = false;
    try { migrated = root.localStorage && root.localStorage.getItem("zurielStudyDbMigrationV1") === "complete"; } catch (error) {}
    if (!migrated) {
      localArray("zuriel_personal_notes_v1").forEach(function (item) {
        if (!item || !item.text) return;
        notes.put({ id:String(item.id || makeId("note")), title:String(item.title || "Personal study note"), reference:String(item.reference || ""), text:String(item.text), createdAt:item.createdAt || new Date().toISOString(), updatedAt:item.updatedAt || item.createdAt || new Date().toISOString(), migratedFrom:"zuriel_personal_notes_v1" });
      });
      localArray("zuriel_prayer_journal_v1").forEach(function (item) {
        if (!item || !item.text) return;
        prayers.put({ id:String(item.id || makeId("prayer")), entryType:item.entryType || "prayer", title:String(item.title || "Prayer journal"), reference:String(item.reference || ""), text:String(item.text), createdAt:item.createdAt || new Date().toISOString(), migratedFrom:"zuriel_prayer_journal_v1" });
      });
      let personalLibrary = {};
      try { personalLibrary = JSON.parse(root.localStorage.getItem("zuriel_personal_library_v1") || "{}") || {}; } catch (error) {}
      (Array.isArray(personalLibrary.bookmarks) ? personalLibrary.bookmarks : []).forEach(function (item) {
        if (!item) return;
        bookmarks.put({ id:String(item.id || makeId("bookmark")), title:String(item.title || "Saved Scripture"), reference:String(item.reference || ""), text:String(item.text || ""), createdAt:item.createdAt || new Date().toISOString(), migratedFrom:"zuriel_personal_library_v1" });
      });
      let verseNotes = {};
      let verseHighlights = {};
      try { verseNotes = JSON.parse(root.localStorage.getItem("zuriel-verse-study-notes-v1") || "{}") || {}; } catch (error) {}
      try { verseHighlights = JSON.parse(root.localStorage.getItem("zuriel-word-highlights-v1") || "{}") || {}; } catch (error) {}
      if (verseNotes && typeof verseNotes === "object" && !Array.isArray(verseNotes)) {
        Object.keys(verseNotes).forEach(function (referenceKey) {
          const item = verseNotes[referenceKey];
          if (!item || typeof item !== "object") return;
          notes.put({ id:"verse-note|" + referenceKey, title:String(item.title || "Verse study note"), reference:referenceKey.replace(/\|/g, " "), text:[item.note || "", item.application || ""].filter(Boolean).join("\n\n"), note:String(item.note || ""), application:String(item.application || ""), updatedAt:item.updated || new Date().toISOString(), migratedFrom:"zuriel-verse-study-notes-v1" });
        });
      }
      if (verseHighlights && typeof verseHighlights === "object" && !Array.isArray(verseHighlights)) {
        Object.keys(verseHighlights).forEach(function (referenceKey) {
          const item = verseHighlights[referenceKey];
          if (!item || typeof item !== "object") return;
          tx.objectStore("highlights").put({ id:"verse-highlight|" + referenceKey, reference:referenceKey.replace(/\|/g, " "), verseColor:String(item.verseColor || ""), words:item.words && typeof item.words === "object" ? item.words : {}, wordTokens:item.wordTokens && typeof item.wordTokens === "object" ? item.wordTokens : {}, createdAt:new Date().toISOString(), migratedFrom:"zuriel-word-highlights-v1" });
        });
      }
      let position = null;
      try { position = JSON.parse(root.localStorage.getItem("zurielLastReadingPosition") || "null"); } catch (error) {}
      localArray("zurielReadingHistory_v1").forEach(function (item) {
        if (!item || !item.book || Number(item.chapter) < 1) return;
        const book = String(item.book);
        const chapter = Number(item.chapter);
        progress.put({ id:"chapter|" + book + "|" + chapter, book:book, chapter:chapter, verse:null, openedAt:item.openedAt || "", updatedAt:item.openedAt || new Date().toISOString(), migratedFrom:"zurielReadingHistory_v1" });
      });
      if (position && position.book && Number(position.chapter) > 0) {
        progress.put({ id:"current", book:String(position.book), chapter:Number(position.chapter), verse:Number(position.verse) || null, updatedAt:new Date().toISOString(), migratedFrom:"zurielLastReadingPosition" });
      }
    }
    await transactionDone(tx);
    if (!migrated) {
      try { root.localStorage.setItem("zurielStudyDbMigrationV1","complete"); } catch (error) {}
    }
  }
  async function importCuratedLexiconIndex(indexState) {
    if (!indexState || !Array.isArray(indexState.entries) || !indexState.entries.length) return 0;
    if (lexiconImportPromise) return lexiconImportPromise;
    lexiconImportPromise = (async function () {
    const db = await ready();
    const readTx = db.transaction("lexiconEntries", "readonly");
    const existing = await requestResult(readTx.objectStore("lexiconEntries").getAll());
    await transactionDone(readTx);
    const seen = new Set(existing.map(function (entry) { return entry.strongsId; }));
    const tx = db.transaction("lexiconEntries", "readwrite");
    const store = tx.objectStore("lexiconEntries");
    let added = 0;
    indexState.entries.forEach(function (entry) {
      const strongsId = String(entry && entry.id || "").toUpperCase();
      if (!/^[HG]\d{1,5}$/.test(strongsId) || seen.has(strongsId)) return;
      store.add({
        strongsId:strongsId, language:String(entry.language || ""),
        lemma:String(entry.lemma || ""), transliteration:String(entry.transliteration || ""),
        studyLabel:String(entry.studyLabel || ""), keyReferences:Array.isArray(entry.keyReferences) ? entry.keyReferences.slice() : [],
        contextPrompt:String(entry.contextPrompt || ""), sourceLabel:String(entry.sourceLabel || ""),
        sourceUrl:String(entry.sourceUrl || ""), verified:false, source:"curated-study-index"
      });
      seen.add(strongsId);
      added += 1;
    });
    await transactionDone(tx);
    if (added) notify();
    return added;
    })().finally(function () { lexiconImportPromise = null; });
    return lexiconImportPromise;
  }

  async function importKJVCorpus(corpus, canonicalBooks, codes) {
    if (!corpus || typeof corpus !== "object" || !Array.isArray(canonicalBooks) || canonicalBooks.length !== 66 || !codes || typeof codes !== "object") {
      throw new Error("The complete, validated KJV corpus and canonical book map are required.");
    }
    const expected = canonicalBooks.reduce(function (total, book) {
      const code = codes[book.name];
      const chapters = code && corpus[code];
      if (!Array.isArray(chapters) || chapters.length !== Number(book.chapters)) throw new Error("The KJV corpus is incomplete for " + book.name + ".");
      return total + chapters.reduce(function (sum, verses) {
        if (!Array.isArray(verses) || !verses.length || verses.some(function (verse) { return typeof verse !== "string" || !verse.trim(); })) {
          throw new Error("A KJV chapter contains missing or invalid verse text.");
        }
        return sum + verses.length;
      }, 0);
    }, 0);
    const db = await ready();
    const countTx = db.transaction("verseTexts","readonly");
    const existingCount = await requestResult(countTx.objectStore("verseTexts").index("byVersion").count("KJV"));
    await transactionDone(countTx);
    if (existingCount === expected) return { imported:false, verseCount:expected };
    let batch = [];
    let written = 0;
    async function flush() {
      if (!batch.length) return;
      const tx = db.transaction("verseTexts","readwrite");
      const store = tx.objectStore("verseTexts");
      batch.forEach(function (row) { store.put(row); });
      await transactionDone(tx);
      written += batch.length;
      batch = [];
    }
    for (let bookIndex = 0; bookIndex < canonicalBooks.length; bookIndex += 1) {
      const book = canonicalBooks[bookIndex];
      const bookId = String(book.name).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
      const chapters = corpus[codes[book.name]];
      for (let chapterIndex = 0; chapterIndex < chapters.length; chapterIndex += 1) {
        const verses = chapters[chapterIndex];
        for (let verseIndex = 0; verseIndex < verses.length; verseIndex += 1) {
          batch.push({
            verseId:bookId + "." + (chapterIndex + 1) + "." + (verseIndex + 1),
            versionCode:"KJV", bookId:bookId, bookName:book.name,
            chapter:chapterIndex + 1, verseNumber:verseIndex + 1,
            text:verses[verseIndex], source:"bundled-kjv-corpus", rightsVerified:true
          });
          if (batch.length >= 500) await flush();
        }
      }
    }
    await flush();
    const versions = await getAll("bibleVersions");
    const kjv = versions.find(function (item) { return item.versionCode === "KJV"; });
    if (kjv) await put("bibleVersions", Object.assign({},kjv,{ status:"offline-ready", offlineComplete:true, verseCount:expected, importedAt:new Date().toISOString() }));
    notify();
    return { imported:true, verseCount:expected };
  }

  async function importBibleEdition(edition, onProgress) {
    const canonical = bookRows();
    if (!edition || edition.schema !== "zuriel-bible-edition-v1") throw new Error("This is not a supported Zuriel Bible edition file.");
    const versionCode = String(edition.versionCode || "").trim().toUpperCase();
    if (!/^[A-Z0-9]{2,8}$/.test(versionCode) || versionCode === "KJV") throw new Error("Choose a valid translation code; the built-in KJV cannot be overwritten.");
    if (edition.offlineStorageAllowed !== true || edition.rightsConfirmed !== true) throw new Error("Offline installation requires the edition provider's permission and your confirmation that this file may be stored on this device.");
    const versionName = String(edition.versionName || "").trim();
    const copyright = String(edition.copyright || "").trim();
    const source = String(edition.source || "").trim();
    const licenseReference = String(edition.licenseReference || "").trim();
    if (!versionName || !copyright || !source || !licenseReference) throw new Error("The edition must include its name, copyright, source and licence reference.");
    if (!Array.isArray(edition.books) || edition.books.length !== 66) throw new Error("A complete edition must contain all 66 Bible books.");
    let totalVerses = 0;
    const normalized = [];
    for (let i = 0; i < canonical.length; i += 1) {
      const expected = canonical[i];
      const input = edition.books[i];
      if (!input || String(input.name || "").trim().toLowerCase() !== expected.bookName.toLowerCase()) {
        throw new Error("Book " + (i + 1) + " must be " + expected.bookName + " in canonical Bible order.");
      }
      if (!Array.isArray(input.chapters) || input.chapters.length !== expected.chapterCount) {
        throw new Error(expected.bookName + " must contain all " + expected.chapterCount + " chapters.");
      }
      const chapters = [];
      for (let chapter = 0; chapter < input.chapters.length; chapter += 1) {
        const verses = input.chapters[chapter];
        if (!Array.isArray(verses) || !verses.length || verses.some(function (v) { return typeof v !== "string" || !v.trim(); })) {
          throw new Error(expected.bookName + " chapter " + (chapter + 1) + " contains missing or invalid verse text.");
        }
        totalVerses += verses.length;
        chapters.push(verses);
      }
      normalized.push({ bookId:expected.bookId, bookName:expected.bookName, chapters:chapters });
    }
    if (totalVerses < 20000) throw new Error("The edition contains too few verses to be accepted as a complete Bible.");
    const db = await ready();
    const stagingCode = versionCode + "__STAGING__" + Date.now().toString(36);
    let batch = [];
    let written = 0;
    async function flush() {
      if (!batch.length) return;
      const tx = db.transaction("verseTexts","readwrite");
      const store = tx.objectStore("verseTexts");
      batch.forEach(function (row) { store.put(row); });
      await transactionDone(tx);
      written += batch.length;
      batch = [];
      if (typeof onProgress === "function") onProgress(written,totalVerses);
    }
    try {
      for (let b = 0; b < normalized.length; b += 1) {
        const book = normalized[b];
        for (let ch = 0; ch < book.chapters.length; ch += 1) {
          const verses = book.chapters[ch];
          for (let v = 0; v < verses.length; v += 1) {
            batch.push({ verseId:book.bookId + "." + (ch + 1) + "." + (v + 1), versionCode:stagingCode, bookId:book.bookId, bookName:book.bookName, chapter:ch + 1, verseNumber:v + 1, text:verses[v], source:source, copyright:copyright, licenseReference:licenseReference, rightsConfirmedByUser:true, rightsVerified:false });
            if (batch.length >= 500) await flush();
          }
        }
      }
      await flush();
      const readTx = db.transaction("verseTexts","readonly");
      const staged = await requestResult(readTx.objectStore("verseTexts").index("byVersion").getAll(stagingCode));
      await transactionDone(readTx);
      if (staged.length !== totalVerses) throw new Error("The staged edition did not pass its full verse-count check.");
      const commitTx = db.transaction(["verseTexts","bibleVersions"],"readwrite");
      const store = commitTx.objectStore("verseTexts");
      const oldCursor = store.index("byVersion").openCursor(versionCode);
      oldCursor.onsuccess = function (event) {
        const cursor = event.target.result;
        if (cursor) { cursor.delete(); cursor.continue(); }
      };
      const stageCursor = store.index("byVersion").openCursor(stagingCode);
      stageCursor.onsuccess = function (event) {
        const cursor = event.target.result;
        if (cursor) {
          const row = Object.assign({},cursor.value,{versionCode:versionCode});
          store.put(row);
          cursor.delete();
          cursor.continue();
        }
      };
      commitTx.objectStore("bibleVersions").put({
        versionCode:versionCode, versionName:versionName, source:source,
        copyright:copyright, licenseReference:licenseReference,
        status:"offline-ready", offlineComplete:true, rightsConfirmedByUser:true, rightsVerified:false,
        verseCount:totalVerses, bookCount:66, importedAt:new Date().toISOString()
      });
      await transactionDone(commitTx);
      notify();
      return { versionCode:versionCode, versionName:versionName, bookCount:66, verseCount:totalVerses, offlineComplete:true };
    } catch (error) {
      try {
        const cleanup = db.transaction("verseTexts","readwrite");
        const store = cleanup.objectStore("verseTexts");
        const cursor = store.index("byVersion").openCursor(stagingCode);
        cursor.onsuccess = function (event) { const item = event.target.result; if (item) { item.delete(); item.continue(); } };
        await transactionDone(cleanup);
      } catch (_) {}
      throw error;
    }
  }

  async function ready() {
    if (!initPromise) initPromise = openDatabase().then(async function (db) {
      await seedAndMigrate(db);
      return db;
    }).catch(function (error) { initPromise = null; throw error; });
    return initPromise;
  }
  async function put(storeName, value) {
    const db = await ready();
    const tx = db.transaction(storeName, "readwrite");
    tx.objectStore(storeName).put(value);
    await transactionDone(tx);
    notify();
    return value;
  }
  async function getAll(storeName) {
    const db = await ready();
    const tx = db.transaction(storeName, "readonly");
    const result = await requestResult(tx.objectStore(storeName).getAll());
    await transactionDone(tx);
    return result;
  }
  function notify() { listeners.forEach(function (fn) { try { fn(); } catch (error) {} }); try { root.dispatchEvent(new CustomEvent("zuriel:study-database-updated")); } catch (error) {} }

  const api = {
    name:DB_NAME, version:DB_VERSION, stores:STORE_NAMES.slice(), versionCatalogue:VERSION_SEEDS.map(function (v) { return Object.assign({},v); }),
    ready:ready,
    subscribe:function (fn) { if (typeof fn !== "function") return function () {}; listeners.add(fn); return function () { listeners.delete(fn); }; },
    getOverview:async function () {
      const db = await ready();
      const counts = {};
      const tx = db.transaction(STORE_NAMES, "readonly");
      await Promise.all(STORE_NAMES.map(async function (name) { counts[name] = await requestResult(tx.objectStore(name).count()); }));
      await transactionDone(tx);
      return { databaseName:DB_NAME, schemaVersion:DB_VERSION, tableCount:STORE_NAMES.length, counts:counts, bookCount:counts.bibleBooks || 0, versionCatalogueCount:counts.bibleVersions || 0, note:"A table or catalogue row is not proof that its full Bible text, licence or verse-level annotation is installed." };
    },
    listVersions:getAll.bind(null,"bibleVersions"),
    importKJVCorpus:importKJVCorpus,
    importBibleEdition:importBibleEdition,
    listBooks:getAll.bind(null,"bibleBooks"),
    saveVerseText:function (row) {
      if (!row || !row.verseId || !row.versionCode || typeof row.text !== "string") return Promise.reject(new Error("Verse text needs verseId, versionCode and text."));
      return put("verseTexts", Object.assign({},row,{ verseId:String(row.verseId), versionCode:String(row.versionCode).toUpperCase(), updatedAt:new Date().toISOString() }));
    },
    getVerseTexts:async function (verseId) { return (await getAll("verseTexts")).filter(function (row) { return row.verseId === String(verseId); }); },
    searchVerseTexts:async function (query, versionCodes) {
      const term = String(query || "").trim().toLocaleLowerCase();
      if (!term) return [];
      const allowed = Array.isArray(versionCodes) && versionCodes.length ? new Set(versionCodes.map(function (v) { return String(v).toUpperCase(); })) : null;
      return (await getAll("verseTexts")).filter(function (row) { return (!allowed || allowed.has(row.versionCode)) && String(row.text || "").toLocaleLowerCase().includes(term); });
    },
    getParallelVerseTexts:async function (verseId, versionCodes) {
      const requested = Array.isArray(versionCodes) && versionCodes.length
        ? versionCodes.map(function (v) { return String(v).toUpperCase(); })
        : (await getAll("bibleVersions")).map(function (v) { return v.versionCode; });
      const db = await ready();
      const tx = db.transaction("verseTexts","readonly");
      const store = tx.objectStore("verseTexts");
      const rows = await Promise.all(requested.map(function (code) {
        return requestResult(store.get([String(verseId),String(code)]));
      }));
      await transactionDone(tx);
      const result = {};
      rows.filter(Boolean).forEach(function (row) { result[row.versionCode] = row; });
      return result;
    },
    getOfflineEditionChapter:async function (bookId, chapter, versionCode) {
      const db = await ready();
      const tx = db.transaction("verseTexts","readonly");
      const range = IDBKeyRange.bound([String(bookId),Number(chapter),0],[String(bookId),Number(chapter),Number.MAX_SAFE_INTEGER]);
      const rows = await requestResult(tx.objectStore("verseTexts").index("byReference").getAll(range));
      await transactionDone(tx);
      return rows.filter(function (row) { return row.versionCode === String(versionCode).toUpperCase(); }).sort(function(a,b){return a.verseNumber-b.verseNumber;});
    },
    getChapterTexts:async function (bookId, chapter, versionCodes) {
      const allowed = new Set((Array.isArray(versionCodes) ? versionCodes : []).map(function (v) { return String(v).toUpperCase(); }));
      return (await getAll("verseTexts")).filter(function (row) {
        return row.bookId === String(bookId) && Number(row.chapter) === Number(chapter) && (!allowed.size || allowed.has(row.versionCode));
      }).sort(function (a,b) { return Number(a.verseNumber)-Number(b.verseNumber) || String(a.versionCode).localeCompare(String(b.versionCode)); });
    },
    searchParallelVerseTexts:async function (query, versionCodes) {
      const matches = await api.searchVerseTexts(query, versionCodes);
      const grouped = new Map();
      matches.forEach(function (row) {
        if (!grouped.has(row.verseId)) grouped.set(row.verseId, { verseId:row.verseId, bookId:row.bookId || "", chapter:Number(row.chapter)||0, verseNumber:Number(row.verseNumber)||0, versions:{} });
        grouped.get(row.verseId).versions[row.versionCode] = row.text;
      });
      return Array.from(grouped.values()).sort(function (a,b) { return String(a.bookId).localeCompare(String(b.bookId)) || a.chapter-b.chapter || a.verseNumber-b.verseNumber; });
    },
    saveLexiconEntry:function (entry) {
      if (!entry || !/^[HG]\d{1,5}$/i.test(String(entry.strongsId || "")) || !entry.lemma || !entry.language) return Promise.reject(new Error("A verified lexicon entry needs a Strong's ID, lemma and language."));
      return put("lexiconEntries", Object.assign({},entry,{ strongsId:String(entry.strongsId).toUpperCase(), verified:entry.verified === true }));
    },
    importLexiconEntries:async function (entries) {
      if (!Array.isArray(entries)) throw new Error("Lexicon import requires an array of source entries.");
      const db = await ready();
      let imported = 0;
      for (let offset = 0; offset < entries.length; offset += 250) {
        const batch = entries.slice(offset, offset + 250);
        const tx = db.transaction("lexiconEntries", "readwrite");
        const store = tx.objectStore("lexiconEntries");
        batch.forEach(function (entry) {
          if (!entry || !/^[HG]\\d{4}$/i.test(String(entry.strongsId || "")) || !entry.language || !Array.isArray(entry.senses) || !entry.senses.length) return;
          store.put(Object.assign({}, entry, { strongsId:String(entry.strongsId).toUpperCase(), verified:true }));
          imported++;
        });
        await transactionDone(tx);
      }
      notify();
      return { imported:imported, total:entries.length };
    },
    getLexiconEntry:async function (id) { return (await getAll("lexiconEntries")).find(function (row) { return row.strongsId === String(id).toUpperCase(); }) || null; },
    searchLexiconEntries:async function (query, language, limit) {
      const term=String(query || "").trim().toLocaleLowerCase();
      if(!term)return [];
      const lang=String(language || "").toLowerCase();
      const max=Math.max(1,Math.min(100,Number(limit)||30));
      return (await getAll("lexiconEntries")).filter(function(row){
        return (!lang || String(row.language||"").toLowerCase()===lang) &&
          [row.strongsId,row.lemma,row.transliteration,row.studyLabel,row.definition,row.gloss]
            .some(function(value){return String(value||"").toLocaleLowerCase().includes(term);});
      }).sort(function(a,b){return String(a.strongsId).localeCompare(String(b.strongsId));}).slice(0,max);
    },
    getWordMappings:async function (verseId, versionCode) {
      const code=String(versionCode||"").toUpperCase();
      return (await getAll("verseWordMappings")).filter(function(row){
        return row.verseId===String(verseId) && (!code || row.versionCode===code);
      }).sort(function(a,b){return Number(a.wordPosition)-Number(b.wordPosition);});
    },
    importCuratedLexiconIndex:importCuratedLexiconIndex,
    saveWordMapping:async function (mapping) {
      if (!mapping || !mapping.verseId || !mapping.versionCode || !mapping.strongsId || !Number.isInteger(Number(mapping.wordPosition))) throw new Error("A verse-word mapping requires a verse, version, Strong's ID and word position.");
      const lexicon = await api.getLexiconEntry(mapping.strongsId);
      if (!lexicon || lexicon.verified !== true) throw new Error("Zuriel will not save a word mapping without a verified lexicon entry.");
      return put("verseWordMappings", Object.assign({},mapping,{ mappingId:String(mapping.mappingId || [mapping.verseId,mapping.versionCode,mapping.wordPosition,mapping.strongsId].join("|")), strongsId:String(mapping.strongsId).toUpperCase(), wordPosition:Number(mapping.wordPosition), verified:true }));
    },
    saveNote:function (item) { return put("studyNotes",Object.assign({id:makeId("note"),createdAt:new Date().toISOString()},item || {},{updatedAt:new Date().toISOString()})); },
    saveHighlight:function (item) { return put("highlights",Object.assign({id:makeId("highlight"),createdAt:new Date().toISOString()},item || {})); },
    saveBookmark:function (item) { return put("bookmarks",Object.assign({id:makeId("bookmark"),createdAt:new Date().toISOString()},item || {})); },
    savePrayer:function (item) { return put("personalPrayers",Object.assign({id:makeId("prayer"),createdAt:new Date().toISOString()},item || {})); },
    deleteRecord:async function (storeName,id) {
      if (!["studyNotes","highlights","bookmarks","personalPrayers","readingProgress","lexiconEntries","verseWordMappings"].includes(storeName)) throw new Error("Unsupported study table.");
      const database = await ready();
      const tx = database.transaction(storeName,"readwrite");
      tx.objectStore(storeName).delete(String(id));
      await transactionDone(tx);
      notify();
      return true;
    },
    saveReadingProgress:async function (item) {
      const row = Object.assign({id:"current"},item || {},{updatedAt:new Date().toISOString()});
      const db = await ready();
      const tx = db.transaction("readingProgress","readwrite");
      const store = tx.objectStore("readingProgress");
      store.put(row);
      if (row.book && Number(row.chapter) > 0) {
        store.put({ id:"chapter|" + String(row.book) + "|" + Number(row.chapter), book:String(row.book), chapter:Number(row.chapter), verse:null, openedAt:row.updatedAt, updatedAt:row.updatedAt });
      }
      await transactionDone(tx);
      notify();
      return row;
    },
    getRecords:async function (storeName) { if (!["studyNotes","highlights","bookmarks","personalPrayers","readingProgress","lexiconEntries","verseWordMappings"].includes(storeName)) throw new Error("Unsupported study table."); return getAll(storeName); }
  };
  root.ZurielStudyDatabase = Object.freeze(api);
  root.addEventListener("zuriel:lexicon-index-ready", function () { if (root.ZurielLexiconStudyIndex) importCuratedLexiconIndex(root.ZurielLexiconStudyIndex).catch(function () {}); });
  ready().then(function () { root.dispatchEvent(new CustomEvent("zuriel:study-database-ready")); if (root.ZurielLexiconStudyIndex) return importCuratedLexiconIndex(root.ZurielLexiconStudyIndex); }).catch(function (error) {
    root.dispatchEvent(new CustomEvent("zuriel:study-database-error",{detail:{message:error.message}}));
  });
})(typeof window !== "undefined" ? window : globalThis);
