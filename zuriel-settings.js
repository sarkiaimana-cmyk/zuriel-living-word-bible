/* =========================================================
   ZURIEL LIVING WORD BIBLE — READER & DISPLAY SETTINGS
   Lightweight, local-first preferences; no external libraries.
   ========================================================= */
(function () {
  "use strict";

  if (window.ZurielSettings) return;

  const STORAGE_KEY = "zurielDisplaySettings";
  const COLORS = [
    { id: "amber", label: "Amber", color: "#f2c14e", ink: "#332400" },
    { id: "emerald", label: "Emerald", color: "#43b581", ink: "#082d1d" },
    { id: "sapphire", label: "Sapphire", color: "#69aef5", ink: "#092343" },
    { id: "violet", label: "Violet", color: "#b49af7", ink: "#29164c" },
    { id: "rose", label: "Rose", color: "#f19ab5", ink: "#4a1528" },
    { id: "tangerine", label: "Tangerine", color: "#f5a45d", ink: "#492006" }
  ];
  const FONT_FAMILIES = [
    { id: "georgia", label: "Georgia", stack: 'Georgia, "Times New Roman", serif' },
    { id: "times", label: "Times New Roman", stack: '"Times New Roman", Times, serif' },
    { id: "arial", label: "Arial", stack: 'Arial, Helvetica, sans-serif' },
    { id: "verdana", label: "Verdana", stack: 'Verdana, Geneva, sans-serif' },
    { id: "trebuchet", label: "Trebuchet MS", stack: '"Trebuchet MS", Arial, sans-serif' },
    { id: "system", label: "System Sans", stack: 'system-ui, -apple-system, "Segoe UI", sans-serif' }
  ];
  const DEFAULTS = {
    theme: "navy",
    paper: "white",
    fontSize: 18,
    fontFamily: "georgia",
    highlight: "amber",
    cardFinish: "ivory",
    reducedMotion: false
  };

  let settings = loadSettings();
  let settingsOpen = false;
  let previousSection = "home";

  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      const loaded = Object.assign({}, DEFAULTS, saved);
      // Existing installs previously inherited ivory as the default. Move that
      // legacy default to the newly requested clean white page once, while
      // preserving any other paper choice the reader deliberately selected.
      const migrationKey = "zurielReaderWhitePageDefaultV172";
      if (!localStorage.getItem(migrationKey)) {
        if (!saved.paper || saved.paper === "ivory") loaded.paper = "white";
        localStorage.setItem(migrationKey, "1");
      }
      return loaded;
    } catch (error) {
      return Object.assign({}, DEFAULTS);
    }
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (error) {
      // Keep the current session usable if storage is unavailable.
    }
    applySettings();
  }

  function colorFor(id) {
    return COLORS.find(item => item.id === id) || COLORS[0];
  }

  function fontFor(id) {
    return FONT_FAMILIES.find(item => item.id === id) || FONT_FAMILIES[0];
  }

  function applySettings() {
    const main = document.querySelector("main");
    const message = document.getElementById("message");
    const root = document.documentElement;
    const highlight = colorFor(settings.highlight);
    const readerFont = fontFor(settings.fontFamily);

    root.dataset.zurielTheme = settings.theme;
    root.dataset.zurielPaper = settings.paper;
    root.style.setProperty("--zuriel-highlight", highlight.color);
    root.style.setProperty("--zuriel-highlight-ink", highlight.ink);
    root.style.setProperty("--zuriel-reader-font-size", settings.fontSize + "px");
    root.style.setProperty("--zuriel-reader-font-family", readerFont.stack);
    root.style.setProperty("--zuriel-card-finish", settings.cardFinish);

    if (message) {
      message.style.setProperty("--zuriel-reading-font-size", settings.fontSize + "px");
      message.style.fontFamily = readerFont.stack;
      message.dataset.zurielPaper = settings.paper;
      message.dataset.zurielFont = readerFont.id;
    }
    if (main) main.dataset.zurielTheme = settings.theme;

    document.body.classList.toggle("zuriel-reduced-motion", !!settings.reducedMotion);
  }

  function addStyles() {
    if (document.getElementById("zurielSettingsStyles")) return;
    const style = document.createElement("style");
    style.id = "zurielSettingsStyles";
    style.textContent = `
      :root {
        --zuriel-highlight: #f2c14e;
        --zuriel-highlight-ink: #332400;
      }
      html[data-zuriel-theme="forest"] #zurielTopReturnBar,
      html[data-zuriel-theme="forest"] #zurielBottomNavigation { background:#123c32; }
      html[data-zuriel-theme="warm"] #zurielTopReturnBar,
      html[data-zuriel-theme="warm"] #zurielBottomNavigation { background:#6d5634; }
      html[data-zuriel-theme="night"] #zurielTopReturnBar,
      html[data-zuriel-theme="night"] #zurielBottomNavigation { background:#080f1b; }
      html[data-zuriel-theme="forest"] #zurielSettingsPanel { background:linear-gradient(155deg,#16483b,#0d2c27); }
      html[data-zuriel-theme="warm"] #zurielSettingsPanel { background:linear-gradient(155deg,#6d5634,#3e3325); }
      html[data-zuriel-theme="night"] #zurielSettingsPanel { background:linear-gradient(155deg,#111d31,#080f1b); }
      #message[data-zuriel-paper="white"] {
        background: #ffffff;
        color: #202b3a;
        border: 1px solid #e5e7eb;
        border-radius: 14px;
        padding: 12px;
      }
      #message[data-zuriel-paper="ivory"] {
        background: #fbf8ef;
        color: #24334a;
        border-radius: 14px;
        padding: 12px;
      }
      #message[data-zuriel-paper="parchment"] {
        background-color: #f3e8cf;
        background-image: repeating-linear-gradient(0deg,#8b6d4210 0,#8b6d4210 1px,transparent 1px,transparent 5px);
        color: #3d2e1d;
        border: 1px solid #d6c39d;
        border-radius: 14px;
        padding: 12px;
      }
      #message[data-zuriel-paper="linen"] {
        background-color: #f4f0e7;
        background-image: repeating-linear-gradient(90deg,#64748b08 0,#64748b08 1px,transparent 1px,transparent 4px),repeating-linear-gradient(0deg,#64748b08 0,#64748b08 1px,transparent 1px,transparent 4px);
        color: #28364b;
        border: 1px solid #d7d1c4;
        border-radius: 14px;
        padding: 12px;
      }
      #message[data-zuriel-paper="night"] {
        background: #111d31;
        color: #f6f1e5;
        border: 1px solid #354a68;
        border-radius: 14px;
        padding: 12px;
      }
      #message[data-zuriel-paper="night"] .verse { border-bottom-color:#34445b; }
      #message .verse { font-family:var(--zuriel-reader-font-family,Georgia,serif); }
      #message .verse.zuriel-nav-highlight,
      #message .verse.zuriel-selected-verse,
      #message .verse.zuriel-search-highlight {
        background: color-mix(in srgb,var(--zuriel-highlight) 28%,transparent) !important;
        border-left: 4px solid var(--zuriel-highlight) !important;
        color: inherit;
      }
      #zurielSettingsPanel {
        margin: 0 0 22px;
        padding: 18px;
        border: 1px solid #c8b477;
        border-radius: 18px;
        background: linear-gradient(155deg,#142744,#0d1b31);
        color: #f7f3e9;
        box-shadow: 0 8px 24px #08132625;
      }
      #zurielSettingsPanel h2 { margin:0 0 7px;color:#f0d99f;font-size:21px; }
      #zurielSettingsPanel .settings-intro { color:#dce5f1;font-size:13px;line-height:1.6;margin:0 0 16px; }
      #zurielSettingsPanel .settings-group {
        margin-top:13px;padding:14px;border:1px solid #ffffff20;
        border-radius:13px;background:#ffffff08;
      }
      #zurielSettingsPanel h3 { margin:0 0 10px;color:#f0d99f;font-size:15px; }
      #zurielSettingsPanel p { line-height:1.55; }
      #zurielSettingsPanel .settings-options {
        display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;
      }
      #zurielSettingsPanel button,
      #zurielSettingsPanel select {
        min-width:0;min-height:44px;margin:0;padding:10px;
        border:1px solid #d8c99f;border-radius:10px;
        background:#f8f4e9;color:#18304d;font:700 13px Arial,sans-serif;
      }
      #zurielSettingsPanel button[aria-pressed="true"] {
        background:#e8cf91;border:2px solid #fff1c6;
        box-shadow:0 0 0 2px #e8cf9140;
      }
      #zurielSettingsPanel .color-options {
        display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;
      }
      #zurielSettingsPanel .color-choice {
        display:flex;align-items:center;gap:8px;justify-content:flex-start;
      }
      #zurielSettingsPanel .color-dot {
        width:18px;height:18px;flex:0 0 18px;border-radius:50%;
        border:1px solid #ffffff99;background:var(--swatch);
      }
      #zurielSettingsPanel label {
        display:block;margin:9px 0 6px;color:#e6eaf1;font-size:13px;font-weight:700;
      }
      #zurielSettingsPanel input[type="range"] { width:100%;accent-color:#e8cf91; }
      #zurielSettingsPanel .settings-value { color:#f0d99f;font-weight:700;font-size:13px; }
      #zurielSettingsPanel .settings-footnote { color:#cbd5e1;font-size:12px;margin:9px 0 0; }
      #zurielSettingsPanel .settings-reset {
        width:100%;margin-top:14px;background:transparent;color:#f0d99f;
      }
      body.zuriel-reduced-motion *,
      body.zuriel-reduced-motion *::before,
      body.zuriel-reduced-motion *::after {
        scroll-behavior:auto !important;animation-duration:.01ms !important;
        animation-iteration-count:1 !important;transition-duration:.01ms !important;
      }
      @media(max-width:380px) {
        #zurielSettingsPanel { padding:13px; }
        #zurielSettingsPanel .color-options { grid-template-columns:repeat(2,minmax(0,1fr)); }
      }
    `;
    const databaseStyle = document.createElement("style");
    databaseStyle.id = "zurielStudyDatabaseStyles";
    databaseStyle.textContent = `
      #zurielStudyDatabaseOverview { margin-top:18px; padding:16px; border:1px solid #d9e3dc; border-radius:18px; background:#f7faf7; color:#17231d; }
      #zurielStudyDatabaseOverview .zuriel-db-heading { display:flex; gap:12px; align-items:flex-start; margin-bottom:14px; }
      #zurielStudyDatabaseOverview .zuriel-db-mark { display:grid; place-items:center; flex:0 0 42px; height:42px; border-radius:13px; background:#dff1e7; color:#176b4b; font-size:23px; }
      #zurielStudyDatabaseOverview h3 { margin:0 0 5px; color:#17231d; font:800 18px/1.25 Arial,sans-serif; letter-spacing:-.35px; }
      #zurielStudyDatabaseOverview .zuriel-db-heading p { margin:0; color:#48584e; font:13px/1.55 Arial,sans-serif; }
      #zurielStudyDatabaseOverview .zuriel-db-summary { padding:11px 12px; border-radius:11px; background:#eaf3ed; color:#164b35; font:700 12px/1.5 Arial,sans-serif; }
      #zurielStudyDatabaseOverview .zuriel-db-stats { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; margin:11px 0; }
      #zurielStudyDatabaseOverview .zuriel-db-stat { min-width:0; padding:12px; border:1px solid #e0e7e1; border-radius:12px; background:#fff; }
      #zurielStudyDatabaseOverview .zuriel-db-stat strong { display:block; color:#17231d; font:800 24px/1.1 Arial,sans-serif; }
      #zurielStudyDatabaseOverview .zuriel-db-stat span { display:block; margin-top:5px; color:#59665d; font:11px/1.35 Arial,sans-serif; }
      #zurielStudyDatabaseOverview .zuriel-db-tables { display:grid; gap:0; margin:8px 0 12px; border:1px solid #e1e6e1; border-radius:12px; background:#fff; overflow:hidden; }
      #zurielStudyDatabaseOverview .zuriel-db-row { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:9px 11px; border-bottom:1px solid #edf0ed; color:#35443a; font:12px/1.35 Arial,sans-serif; }
      #zurielStudyDatabaseOverview .zuriel-db-row:last-child { border-bottom:0; }
      #zurielStudyDatabaseOverview .zuriel-db-row strong { color:#17231d; font-weight:800; font-variant-numeric:tabular-nums; }
      #zurielStudyDatabaseOverview .zuriel-db-schema { margin:12px 0; padding:11px; border:1px solid #dfe7df; border-radius:12px; background:#fff; }
      #zurielStudyDatabaseOverview .zuriel-db-schema summary { cursor:pointer; color:#176b4b; font:800 12px/1.5 Arial,sans-serif; }
      #zurielStudyDatabaseOverview .zuriel-db-schema-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:7px; margin-top:10px; }
      #zurielStudyDatabaseOverview .zuriel-db-schema-grid article { min-width:0; padding:9px; border:1px solid #e7ece7; border-radius:9px; background:#fbfdfb; }
      #zurielStudyDatabaseOverview .zuriel-db-schema-grid strong { display:block; color:#17231d; font:800 11px/1.4 Arial,sans-serif; overflow-wrap:anywhere; }
      #zurielStudyDatabaseOverview .zuriel-db-schema-grid span { display:block; margin:4px 0; color:#176b4b; font:700 10px/1.4 Arial,sans-serif; overflow-wrap:anywhere; }
      #zurielStudyDatabaseOverview .zuriel-db-schema-grid small { display:block; color:#526158; font:11px/1.45 Arial,sans-serif; }
      #zurielStudyDatabaseOverview .zuriel-db-refresh { width:100%; min-height:45px; border:0; border-radius:12px; background:#176b4b; color:#fff; font:700 13px Arial,sans-serif; }
      #zurielStudyDatabaseOverview .settings-footnote { color:#4d5b52; }
      @media(max-width:360px){ #zurielStudyDatabaseOverview { padding:12px; } #zurielStudyDatabaseOverview .zuriel-db-stats { gap:6px; } }
    `;
    document.head.appendChild(databaseStyle);
    document.head.appendChild(style);
  }

  function createPanel(main) {
    const panel = document.createElement("section");
    panel.id = "zurielSettingsPanel";
    panel.hidden = true;
    panel.setAttribute("aria-labelledby", "zurielSettingsTitle");
    panel.innerHTML = `
      <h2 id="zurielSettingsTitle">⚙️ Zuriel Settings</h2>
      <p class="settings-intro">Make your Scripture reading comfortable. Your choices are saved on this device and work without an internet connection.</p>

      <div class="settings-group">
        <h3>Display atmosphere</h3>
        <div class="settings-options" id="zurielThemeOptions">
          <button type="button" data-theme="navy">Kingdom Navy</button>
          <button type="button" data-theme="forest">Living Forest</button>
          <button type="button" data-theme="warm">Warm Ivory</button>
          <button type="button" data-theme="night">Quiet Night</button>
        </div>
        <label for="zurielPaperChoice">Reading page / paper texture</label>
        <select id="zurielPaperChoice">
          <option value="white">Clean white page</option>
          <option value="ivory">Classic ivory paper</option>
          <option value="parchment">Soft parchment</option>
          <option value="linen">Linen paper</option>
          <option value="night">Night reading</option>
        </select>
      </div>

      <div class="settings-group">
        <h3>Scripture typography</h3>
        <label for="zurielFontFamily">Reading font</label>
        <select id="zurielFontFamily">
          <option value="georgia">Georgia — classic book style</option>
          <option value="times">Times New Roman — traditional</option>
          <option value="arial">Arial — clean and simple</option>
          <option value="verdana">Verdana — open and spacious</option>
          <option value="trebuchet">Trebuchet MS — soft modern</option>
          <option value="system">System Sans — device default</option>
        </select>
        <label for="zurielFontRange">Reading text size <span class="settings-value" id="zurielFontValue"></span></label>
        <input id="zurielFontRange" type="range" min="16" max="28" step="1">
        <p class="settings-footnote">Adjusts the Bible text without reducing the size of navigation controls.</p>
      </div>

      <div class="settings-group">
        <h3>Kingdom highlight colours</h3>
        <div class="color-options" id="zurielHighlightOptions"></div>
        <p class="settings-footnote">Choose the default accent for selected and highlighted Scripture.</p>
      </div>

      <div class="settings-group">
        <h3>Glory Verse Affirmation cards</h3>
        <label for="zurielCardFinish">Preferred open-book card finish</label>
        <select id="zurielCardFinish">
          <option value="ivory">Warm ivory pages</option>
          <option value="navy">Kingdom navy</option>
          <option value="forest">Living forest</option>
          <option value="parchment">Classic parchment</option>
        </select>
        <p class="settings-footnote">This preference is saved for the card studio design system.</p>
      </div>

      <div class="settings-group">
        <h3>Motion and comfort</h3>
        <label><input id="zurielReduceMotion" type="checkbox"> Reduce movement and transitions</label>
      </div>

      <div class="settings-group" id="zurielAboutSection">
        <details id="zurielBibleCopyrightCredits" style="margin:12px 0;text-align:left;color:#f4f1e8;background:#101c2d;border:1px solid #b99b58;border-radius:14px;padding:14px;">
    <summary style="cursor:pointer;color:#e6c77b;font-weight:bold;padding:8px;">About Zuriel &amp; Bible Translation Copyright Credits</summary>
    <p style="line-height:1.65;">Zuriel Living Word Bible is an independent, offline-first Bible reading and study project. Bible translations and trademarks belong to their respective copyright owners. Zuriel does not claim ownership of third-party Bible text. Online access and offline storage are offered only where the relevant platform and publisher permissions allow them; the app may display the attribution supplied by each provider.</p>
    <h3 style="color:#e6c77b;">Translation copyright acknowledgements</h3>
    <ul style="line-height:1.7;padding-left:22px;">
      <li><strong>KJV — King James Version:</strong> Public domain in many jurisdictions; Crown rights and restrictions may apply in the United Kingdom.</li>
      <li><strong>GNT — Good News Translation:</strong> Copyright © 1992 American Bible Society. All rights reserved. Used subject to permission.</li>
      <li><strong>AMP — Amplified Bible:</strong> Copyright © 2015 by The Lockman Foundation. All rights reserved.</li>
      <li><strong>LB/LT — Living Bible / Living Translation label:</strong> Rights and edition details must be confirmed against the exact edition supplied by the provider before use. Living Bible editions are associated with Tyndale House Publishers.</li>
      <li><strong>TPT — The Passion Translation:</strong> Copyright © 2017 by BroadStreet Publishing Group, LLC. Used by permission where authorised.</li>
      <li><strong>NLT — New Living Translation:</strong> Copyright © 1996, 2004, 2015 by Tyndale House Foundation. All rights reserved. Used by permission.</li>
      <li><strong>NET — New English Translation:</strong> Copyright © 1996, 2019 by Biblical Studies Press, L.L.C. All rights reserved.</li>
      <li><strong>NIV — New International Version:</strong> Copyright © 1973, 1978, 1984, 2011 by Biblica, Inc.® All rights reserved worldwide.</li>
      <li><strong>ESV — English Standard Version:</strong> Copyright © 2001 by Crossway, a publishing ministry of Good News Publishers. All rights reserved.</li>
      <li><strong>NASB — New American Standard Bible:</strong> Copyright © 1960, 1971, 1977, 1995, 2020 by The Lockman Foundation. All rights reserved.</li>
      <li><strong>CSB — Christian Standard Bible:</strong> Copyright © 2017 by Holman Bible Publishers. All rights reserved.</li>
      <li><strong>NKJV — New King James Version:</strong> Copyright © 1982 by Thomas Nelson. All rights reserved.</li>
    </ul>
    <p style="line-height:1.65;">These acknowledgements identify translation rights holders and are not themselves permission to reproduce or redistribute copyrighted text. Version availability, quotation, comparison, and downloads depend on the actual licences granted to Zuriel and the user, and the copyright notice returned with each passage must be retained.</p>
    <p style="font:12px/1.6 Arial,sans-serif;">Publisher rights and notices may change. Zuriel will display the provider-supplied copyright and promotional notices alongside passages when required.</p>
    <h3 style="color:#e6c77b;">Original-language study data</h3>
    <p style="line-height:1.65;">The curated Hebrew and Greek Strong's study index is limited. When an original-language entry is opened online, Zuriel also saves the STEPBible brief lexicon entry on this device for later offline lookup. The cache grows as entries are consulted; it is not a complete preloaded Strong's dictionary or a complete interlinear Bible. Zuriel keeps original-word mappings separate and will only treat a mapping as verified when its source lexicon entry and exact verse-word alignment have been verified. The app does not infer Hebrew or Greek from an English word.</p>
    <p style="font:12px/1.6 Arial,sans-serif;">The database also records the source and licence reference supplied with any imported study dataset. A source label or user-uploaded licence statement is not independent proof of rights or scholarly accuracy.</p>
  </details>
      </div>
      <section class="settings-group zuriel-db-overview" id="zurielStudyDatabaseOverview" aria-labelledby="zurielDbHeading">
        <div class="zuriel-db-heading"><span class="zuriel-db-mark" aria-hidden="true">✦</span><div><h3 id="zurielDbHeading">Living Word Study Database</h3><p>One organised foundation for Scripture editions, original-language study and your personal walk.</p></div></div>
        <div class="zuriel-db-summary" id="zurielDbSummary" aria-live="polite">Preparing the local study database…</div>
        <div class="zuriel-db-stats" id="zurielDbStats"></div>
        <div class="zuriel-db-tables" id="zurielDbTables"></div>
        <details class="zuriel-db-schema">
          <summary>Explore the database schema and relationships</summary>
          <div class="zuriel-db-schema-grid">
            <article><strong>BibleVersions</strong><span>Primary key: versionCode</span><small>Edition name, source, rights and download state.</small></article>
            <article><strong>BibleBooks</strong><span>Primary key: bookId</span><small>Canonical order, testament and chapter count.</small></article>
            <article><strong>VerseTexts</strong><span>Composite key: verseId + versionCode</span><small>One verse can hold parallel text rows for multiple editions.</small></article>
            <article><strong>LexiconEntries</strong><span>Primary key: strongsId</span><small>STEPBible lemma and sense records cached after lookup; not a complete preloaded lexicon.</small></article>
            <article><strong>VerseWordMappings</strong><span>Primary key: mappingId</span><small>Exact verse, edition, word position and verified Strong’s entry.</small></article>
            <article><strong>StudyNotes</strong><span>Primary key: id</span><small>Personal observations, study notes and application.</small></article>
            <article><strong>Highlights</strong><span>Primary key: id</span><small>Verse and word highlight colours.</small></article>
            <article><strong>Bookmarks</strong><span>Primary key: id</span><small>Saved Scriptures and study references.</small></article>
            <article><strong>PersonalPrayers</strong><span>Primary key: id</span><small>Prayer journal and testimony records.</small></article>
            <article><strong>ReadingProgress</strong><span>Primary key: id</span><small>Current position and opened-chapter history.</small></article>
          </div>
        </details>
        <button type="button" class="zuriel-db-refresh" id="zurielDbRefresh">Refresh live table counts</button>
        <p class="settings-footnote">Catalogue entries are not downloaded Bible editions. Verse text, full lexicon records and verse-word links are counted only when their actual data is present. Existing notes and prayers are preserved during migration.</p>
      </section>
      <button type="button" class="settings-reset" id="zurielResetSettings">Restore recommended settings</button>
    `;
    main.appendChild(panel);
    return panel;
  }

  async function refreshDatabaseOverview() {
    const summary = document.getElementById("zurielDbSummary");
    const stats = document.getElementById("zurielDbStats");
    const tables = document.getElementById("zurielDbTables");
    if (!summary || !stats || !tables) return;
    if (!window.ZurielStudyDatabase) {
      summary.textContent = "Study database module is not available in this build.";
      return;
    }
    summary.textContent = "Reading live counts from this device…";
    try {
      const overview = await window.ZurielStudyDatabase.getOverview();
      const counts = overview.counts || {};
      const catalogue = await window.ZurielStudyDatabase.listVersions();
      const readyVersions = catalogue.filter(function (item) { return item.offlineComplete === true; }).length;
      stats.replaceChildren();
      [
        [overview.bookCount, "Canonical Bible books"],
        [catalogue.length, "Translation catalogue entries"],
        [counts.verseTexts || 0, "Stored verse texts"],
        [counts.lexiconEntries || 0, "Sourced lexicon entries cached on device"]
      ].forEach(function (item) {
        const tile = document.createElement("div");
        tile.className = "zuriel-db-stat";
        const number = document.createElement("strong");
        number.textContent = String(item[0]);
        const label = document.createElement("span");
        label.textContent = item[1];
        tile.append(number, label);
        stats.appendChild(tile);
      });
      tables.replaceChildren();
      const labels = {
        bibleVersions:"Bible text versions", bibleBooks:"Canonical books",
        verseTexts:"Multi-version verse texts", lexiconEntries:"Sourced Hebrew / Greek lexicon entries cached",
        verseWordMappings:"Verse-to-word mappings", studyNotes:"Personal study notes",
        highlights:"Verse highlights", bookmarks:"Bookmarks", personalPrayers:"Personal prayers",
        readingProgress:"Reading progress records"
      };
      Object.keys(labels).forEach(function (name) {
        const row = document.createElement("div");
        row.className = "zuriel-db-row";
        const label = document.createElement("span");
        label.textContent = labels[name];
        const value = document.createElement("strong");
        value.textContent = String(counts[name] || 0);
        row.append(label, value);
        tables.appendChild(row);
      });
      const status = readyVersions ? "KJV is the only edition currently marked as fully offline-ready." : "No complete offline edition is currently marked ready.";
      summary.textContent = "Schema v" + overview.schemaVersion + " · " + overview.tableCount + " live tables · " + readyVersions + " fully offline-ready edition. " + status;
    } catch (error) {
      summary.textContent = "Database could not be read: " + (error && error.message ? error.message : "Unknown error.");
      stats.replaceChildren();
      tables.replaceChildren();
    }
  }

  function syncControls(panel) {
    panel.querySelectorAll("[data-theme]").forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.theme === settings.theme));
    });
    panel.querySelector("#zurielPaperChoice").value = settings.paper;
    panel.querySelector("#zurielFontFamily").value = fontFor(settings.fontFamily).id;
    panel.querySelector("#zurielFontRange").value = String(settings.fontSize);
    panel.querySelector("#zurielFontValue").textContent = settings.fontSize + " px";
    panel.querySelector("#zurielCardFinish").value = settings.cardFinish;
    panel.querySelector("#zurielReduceMotion").checked = !!settings.reducedMotion;
    panel.querySelectorAll("[data-highlight]").forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.highlight === settings.highlight));
    });
  }

  function setActiveNav(nav, section) {
    nav.querySelectorAll("button").forEach(button => {
      button.classList.toggle("active", button.dataset.section === section);
    });
  }

  function openSettings(main, panel, nav) {
    const active = nav.querySelector("button.active");
    previousSection = active && active.dataset.section !== "settings"
      ? active.dataset.section
      : previousSection;
    settingsOpen = true;
    Array.from(main.children).forEach(section => {
      if (section.id === "zurielTopReturnBar" || section === panel) {
        section.hidden = false;
      } else {
        section.hidden = true;
      }
    });
    const footer = document.querySelector("footer");
    if (footer) footer.hidden = true;
    panel.hidden = false;
    setActiveNav(nav, "settings");
    const label = document.getElementById("zurielTopSection");
    if (label) label.textContent = "Settings";
    panel.scrollIntoView({ behavior: settings.reducedMotion ? "auto" : "smooth", block: "start" });
  }

  function closeSettings(nav, main, panel) {
    settingsOpen = false;
    panel.hidden = true;
    const previous = nav.querySelector('[data-section="' + previousSection + '"]');
    if (previous) previous.click();
    else nav.querySelector('[data-section="home"]')?.click();
  }

  let initialized = false;

  function init() {
    if (initialized) return true;
    const main = document.querySelector("main");
    const nav = document.getElementById("zurielBottomNavigation");
    if (!main || !nav) return false;

    addStyles();
    const panel = createPanel(main);
    let settingsButton = nav.querySelector('[data-section="settings"]');
    if (!settingsButton) {
      settingsButton = document.createElement("button");
      settingsButton.type = "button";
      settingsButton.dataset.section = "settings";
      settingsButton.innerHTML = "<span>⚙️</span>Settings";
      nav.appendChild(settingsButton);
    }
    settingsButton.setAttribute("aria-label", "Open app settings");
    if (settingsButton.dataset.zurielSettingsBound !== "1") {
      settingsButton.dataset.zurielSettingsBound = "1";
      settingsButton.addEventListener("click", function () {
        openSettings(main, panel, nav);
      });
    }
    nav.style.gridTemplateColumns = "repeat(7,minmax(0,1fr))";
    nav.querySelectorAll("button").forEach(button => {
      button.style.fontSize = "9px";
    });

    panel.querySelectorAll("[data-theme]").forEach(button => {
      button.addEventListener("click", function () {
        settings.theme = button.dataset.theme;
        saveSettings();
        syncControls(panel);
      });
    });

    const paper = panel.querySelector("#zurielPaperChoice");
    paper.addEventListener("change", function () {
      settings.paper = paper.value;
      saveSettings();
    });

    const fontFamily = panel.querySelector("#zurielFontFamily");
    fontFamily.addEventListener("change", function () {
      settings.fontFamily = fontFor(fontFamily.value).id;
      saveSettings();
    });

    const font = panel.querySelector("#zurielFontRange");
    font.addEventListener("input", function () {
      settings.fontSize = Number(font.value);
      panel.querySelector("#zurielFontValue").textContent = settings.fontSize + " px";
      saveSettings();
    });

    const colors = panel.querySelector("#zurielHighlightOptions");
    COLORS.forEach(item => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "color-choice";
      button.dataset.highlight = item.id;
      button.innerHTML = '<span class="color-dot" style="--swatch:' + item.color + '"></span>' + item.label;
      button.addEventListener("click", function () {
        settings.highlight = item.id;
        saveSettings();
        syncControls(panel);
      });
      colors.appendChild(button);
    });

    const finish = panel.querySelector("#zurielCardFinish");
    finish.addEventListener("change", function () {
      settings.cardFinish = finish.value;
      saveSettings();
    });

    panel.querySelector("#zurielReduceMotion").addEventListener("change", function (event) {
      settings.reducedMotion = event.target.checked;
      saveSettings();
    });

    panel.querySelector("#zurielResetSettings").addEventListener("click", function () {
      settings = Object.assign({}, DEFAULTS);
      saveSettings();
      syncControls(panel);
    });

    const back = document.getElementById("zurielTopBack");
    if (back) {
      back.addEventListener("click", function (event) {
        if (!settingsOpen) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        closeSettings(nav, main, panel);
      }, true);
    }

    syncControls(panel);
    applySettings();
    initialized = true;
    return true;
  }

  window.ZurielSettings = {
    get: function () { return Object.assign({}, settings); },
    apply: applySettings,
    open: function () {
      const main = document.querySelector("main");
      const panel = document.getElementById("zurielSettingsPanel");
      const nav = document.getElementById("zurielBottomNavigation");
      if (main && panel && nav) openSettings(main, panel, nav);
    }
  };

  if (!init()) {
    const retrySettingsInit = new MutationObserver(function () {
      if (init()) retrySettingsInit.disconnect();
    });
    retrySettingsInit.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
    document.addEventListener("DOMContentLoaded", function () {
      if (init()) retrySettingsInit.disconnect();
    }, { once: true });
  }
})();