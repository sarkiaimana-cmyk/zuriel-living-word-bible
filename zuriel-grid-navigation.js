/* =========================================================
   ZURIEL — FULL-SCREEN BOOK / CHAPTER / VERSE NAVIGATOR
   Grid-based, touch-friendly navigation inspired by the
   supplied reference. Uses the existing Bible reader engine.
   ========================================================= */
(function () {
  "use strict";

  const root = document.getElementById("bibleReader");
  const books = typeof bibleBooks !== "undefined" ? bibleBooks : window.bibleBooks;
  if (!root || !Array.isArray(books) || !books.length) return;
  if (document.getElementById("zurielGridNavigator")) return;

  const style = document.createElement("style");
  style.id = "zurielGridNavigatorStyles";
  style.textContent = `
    /* Retire the old dropdown/button selector; the grid navigator is the single UI. */
    #bibleReader > #book,
    #bibleReader > #openBible,
    #bibleReader > .study-hint { display:none !important; }

    #zurielGridLaunch {
      width:100%;min-height:48px;margin:12px 0 5px;padding:12px 14px;
      border:1px solid #cbb47b;border-radius:11px;
      background:linear-gradient(135deg,#10213d,#203e68);
      color:#f8f4e9;font:700 15px Arial,sans-serif;
      box-shadow:0 4px 14px #10213d20;
    }
    #zurielGridNavigator {
      position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;
      background:#090f12;color:#e8edf2;
      padding:calc(12px + env(safe-area-inset-top)) 16px calc(12px + env(safe-area-inset-bottom));
      font-family:Arial,sans-serif;
    }
    #zurielGridNavigator[hidden] { display:none !important; }
    #zurielGridNavigator * { box-sizing:border-box; }
    #zurielGridNavigator .zgn-header {
      display:grid;grid-template-columns:48px 1fr 48px;align-items:center;
      min-height:56px;gap:8px;margin-bottom:12px;
    }
    #zurielGridNavigator .zgn-title {
      margin:0;text-align:center;color:#e9edf3;font-size:clamp(19px,5vw,25px);
      font-weight:500;letter-spacing:.1px;
    }
    #zurielGridNavigator .zgn-icon {
      min-height:44px;width:44px;padding:0;margin:0;border:0;border-radius:10px;
      background:transparent;color:#e7edf3;font-size:27px;
    }
    #zurielGridNavigator .zgn-reference {
      display:flex;min-height:58px;overflow:hidden;border-radius:11px;
      background:#252b2f;border:1px solid #343b40;
    }
    #zurielGridNavigator .zgn-reference input {
      flex:1;min-width:0;width:0;padding:0 14px;border:0;outline:0;
      background:transparent;color:#f4f6f8;font-size:17px;
    }
    #zurielGridNavigator .zgn-reference input::placeholder { color:#aeb8c0; }
    #zurielGridNavigator .zgn-go {
      flex:0 0 88px;margin:0;border:0;border-radius:0;
      background:#00516a;color:#d9f2ff;font-size:16px;font-weight:700;
    }
    #zurielGridNavigator .zgn-tabs {
      display:grid;grid-template-columns:repeat(3,1fr);gap:6px;
      margin:18px 0 10px;border-bottom:1px solid #30383d;
    }
    #zurielGridNavigator .zgn-tab {
      min-height:48px;margin:0;padding:8px 2px 11px;border:0;border-radius:0;
      border-bottom:4px solid transparent;background:transparent;
      color:#d6dce2;font-size:14px;font-weight:700;
    }
    #zurielGridNavigator .zgn-tab[aria-selected="true"] {
      color:#f5f8fa;border-bottom-color:#82c9ed;
    }
    #zurielGridNavigator .zgn-current {
      min-height:28px;margin:8px 4px 10px;color:#d8e1e7;
      font-size:15px;font-weight:700;font-style:italic;
    }
    #zurielGridNavigator .zgn-search {
      width:100%;min-height:44px;margin:0 0 10px;padding:10px 12px;
      border:1px solid #3c474d;border-radius:10px;
      background:#171f23;color:#f4f6f8;font-size:15px;
    }
    #zurielGridNavigator .zgn-grid {
      display:grid;grid-template-columns:repeat(6,minmax(0,1fr));
      gap:10px 9px;align-content:start;overflow:auto;overscroll-behavior:contain;
      padding:2px 2px 22px;flex:1;min-height:0;
    }
    #zurielGridNavigator .zgn-choice {
      display:flex;align-items:center;justify-content:center;
      min-width:0;min-height:56px;margin:0;padding:5px 2px;
      border:1px solid transparent;border-radius:30px;
      background:#303234;color:#e8e9ec;font-size:clamp(15px,4.5vw,21px);
      font-weight:500;line-height:1.15;overflow-wrap:anywhere;
      -webkit-tap-highlight-color:transparent;
    }
    #zurielGridNavigator .zgn-choice[aria-pressed="true"] {
      background:#d6effb;color:#0b2a38;border:2px solid #8bcff0;font-weight:800;
    }
    #zurielGridNavigator .zgn-choice.zgn-book {
      min-height:62px;border-radius:13px;font-size:13px;padding:7px 4px;
    }
    #zurielGridNavigator .zgn-choice:disabled { opacity:.35; }
    #zurielGridNavigator .zgn-footer {
      padding:10px 2px 0;color:#aebbc3;font-size:12px;line-height:1.5;
      text-align:center;
    }
    #zurielGridNavigator .zgn-empty {
      grid-column:1/-1;padding:24px 10px;text-align:center;color:#cbd5dc;
    }
    @media(max-width:370px) {
      #zurielGridNavigator { padding-left:11px;padding-right:11px; }
      #zurielGridNavigator .zgn-grid { gap:8px 6px; }
      #zurielGridNavigator .zgn-choice { min-height:51px; }
      #zurielGridNavigator .zgn-choice.zgn-book { min-height:57px;font-size:12px; }
    }
    @media(min-width:700px) {
      #zurielGridNavigator { padding-left:max(24px,calc((100vw - 680px)/2));padding-right:max(24px,calc((100vw - 680px)/2)); }
      #zurielGridNavigator .zgn-grid { grid-template-columns:repeat(8,minmax(0,1fr)); }
    }

    /* Zuriel Passage Picker redesign: clear, bright, phone-first selection. */
    #zurielGridNavigator { background:#f4f7fb;color:#162b47;padding:calc(10px + env(safe-area-inset-top)) 12px calc(10px + env(safe-area-inset-bottom));font-family:Arial,sans-serif; }
    #zurielGridNavigator .zgn-header { grid-template-columns:44px minmax(0,1fr) 44px;min-height:52px;margin-bottom:8px;background:#102f66;border-radius:14px;padding:4px 8px; }
    #zurielGridNavigator .zgn-title { color:#fff;font-size:clamp(17px,4.7vw,22px);font-weight:700; }
    #zurielGridNavigator .zgn-icon { color:#fff;background:#17488c;border-radius:12px; }
    #zurielGridNavigator .zgn-reference { min-height:48px;border:1px solid #c5d3e8;border-radius:13px;background:#fff; }
    #zurielGridNavigator .zgn-reference input { color:#182c49;font-size:16px; }
    #zurielGridNavigator .zgn-reference input::placeholder { color:#687a92; }
    #zurielGridNavigator .zgn-go { flex-basis:72px;background:#0875ed;color:white;border-radius:0 12px 12px 0; }
    #zurielGridNavigator .zgn-tabs { gap:5px;margin:10px 0 7px;border:1px solid #c9d7ec;border-radius:14px;background:#e7edf7;padding:4px; }
    #zurielGridNavigator .zgn-tab { min-height:44px;padding:6px 2px;border:0;border-radius:11px;background:transparent;color:#254365;font-size:13px; }
    #zurielGridNavigator .zgn-tab[aria-selected="true"] { background:#0875ed;color:white;border:0;box-shadow:0 2px 6px #0a62c522; }
    #zurielGridNavigator .zgn-current { min-height:42px;margin:3px 0 8px;padding:10px 12px;border:1px solid #bfd4f4;border-radius:12px;background:#e1edff;color:#123a70;font-size:16px;font-style:normal;font-weight:700; }
    #zurielGridNavigator .zgn-search { min-height:45px;margin:0 0 8px;border:1px solid #c8d4e6;border-radius:12px;background:#fff;color:#172b43; }
    #zurielGridNavigator .zgn-search::placeholder { color:#66758b; }
    #zurielGridNavigator .zgn-grid { grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;padding:3px 1px 12px; }
    #zurielGridNavigator .zgn-choice { min-height:50px;border:1px solid #d4deec;border-radius:12px;background:#fff;color:#18304e;font-size:18px;box-shadow:0 1px 3px #142a4510; }
    #zurielGridNavigator .zgn-choice[aria-pressed="true"] { background:#0875ed;color:#fff;border:2px solid #005ec9;box-shadow:0 3px 9px #0875ed25; }
    #zurielGridNavigator .zgn-choice.zgn-book { min-height:54px;border-radius:12px;font-size:13px;font-weight:600; }
    #zurielGridNavigator .zgn-empty { padding:10px;text-align:center;color:#284563;background:#eaf1fb;border:1px solid #d2dfef;border-radius:10px; }
    #zurielGridNavigator .zgn-footer { padding:8px 4px;color:#506780;font-size:12px; }
    @media(max-width:420px) { #zurielGridNavigator { padding-left:9px;padding-right:9px; } #zurielGridNavigator .zgn-grid { grid-template-columns:repeat(4,minmax(0,1fr));gap:7px; } #zurielGridNavigator .zgn-choice.zgn-book { min-height:53px;font-size:13px; } }
    @media(min-width:700px) { #zurielGridNavigator .zgn-grid { grid-template-columns:repeat(7,minmax(0,1fr)); } }
  `;
  document.head.appendChild(style);

  const translationBar = document.createElement("nav");
  translationBar.id = "zurielReaderTranslations";
  translationBar.setAttribute("aria-label", "Choose Bible translation");
  translationBar.innerHTML = '<button type="button" class="zrt-tab is-active" data-version="KJV" aria-pressed="true">KJV</button><button type="button" class="zrt-tab" data-version="NIV" aria-pressed="false">NIV</button><button type="button" class="zrt-tab" data-version="ESV" aria-pressed="false">ESV</button><button type="button" class="zrt-tab" data-version="NKJV" aria-pressed="false">NKJV</button><button type="button" class="zrt-tab" data-version="NLT" aria-pressed="false">NLT</button><button type="button" class="zrt-tab" data-version="AMP" aria-pressed="false">AMP</button><button type="button" class="zrt-tab" data-version="TPT" aria-pressed="false">TPT</button><button type="button" class="zrt-tab" data-version="GNT" aria-pressed="false">GNT</button><button type="button" class="zrt-tab" data-version="NET" aria-pressed="false">NET</button><button type="button" class="zrt-tab" data-version="CSB" aria-pressed="false">CSB</button><button type="button" class="zrt-tab" data-version="NASB" aria-pressed="false">NASB</button><button type="button" class="zrt-tab" data-version="LB/LT" aria-pressed="false">LB/LT</button>';
  const translationStyle = document.createElement("style");
  translationStyle.textContent = "#zurielReaderTranslations{display:flex;gap:7px;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:thin;padding:9px 2px 12px;margin:5px 0 8px;white-space:nowrap;-webkit-overflow-scrolling:touch}#zurielReaderTranslations .zrt-tab{flex:0 0 auto;min-width:55px;min-height:42px;margin:0;padding:8px 12px;border:1px solid #b99b58;border-radius:22px;background:linear-gradient(145deg,#14294b,#203e68);color:#fff8e8;font:700 13px Arial,sans-serif}#zurielReaderTranslations .zrt-tab.is-active{background:linear-gradient(145deg,#f8d96b,#d9a92f);color:#10213d;border:2px solid #fff0b3;box-shadow:0 2px 8px #b99b5855}";
  document.head.appendChild(translationStyle);
  const readerHeading = root.querySelector("h2");
  if (readerHeading) readerHeading.insertAdjacentElement("afterend", translationBar);
  else root.insertBefore(translationBar, root.firstChild);
  function publishTranslationSelection(version, available) {
    window.dispatchEvent(new CustomEvent("zuriel:translation-changed", {
      detail: { version: version, available: Boolean(available) }
    }));
  }

  translationBar.addEventListener("click", async function(event) {
    const button = event.target.closest(".zrt-tab");
    if (!button) return;
    const version = button.dataset.version;
    translationBar.querySelectorAll(".zrt-tab").forEach(item => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    if (version === "KJV") {
      const onlinePanel = document.getElementById("zurielTranslationCompare");
      if (onlinePanel) onlinePanel.hidden = true;
      const message = document.getElementById("readerStatus");
      if (message) message.textContent = "King James Version selected. Your offline Bible is ready.";
      publishTranslationSelection("KJV", true);
      return;
    }
    if (window.ZurielTranslations && typeof window.ZurielTranslations.selectVersion === "function") {
      button.disabled = true;
      button.setAttribute("aria-busy", "true");
      let selected = false;
      try {
        selected = await window.ZurielTranslations.selectVersion(version);
      } catch (error) {
        const message = document.getElementById("readerStatus");
        if (message) message.textContent = error && error.message
          ? error.message + " The offline KJV remains available."
          : "That translation could not be opened. The offline KJV remains available.";
      } finally {
        button.disabled = false;
        button.removeAttribute("aria-busy");
      }
      if (!selected) {
        translationBar.querySelectorAll(".zrt-tab").forEach(item => {
          const active = item.dataset.version === "KJV";
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-pressed", String(active));
        });
        publishTranslationSelection("KJV", false);
      } else {
        publishTranslationSelection(version, true);
      }
    } else {
      const message = document.getElementById("readerStatus");
      if (message) message.textContent = "Online translation selection is loading. The offline KJV remains available.";
      translationBar.querySelectorAll(".zrt-tab").forEach(item => {
        const active = item.dataset.version === "KJV";
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      publishTranslationSelection("KJV", false);
    }
  });

  const launch = document.createElement("button");
  launch.type = "button";
  launch.id = "zurielGridLaunch";
  launch.textContent = "📖  Choose Passage  ·  KJV";
  launch.setAttribute("aria-label", "Choose a Bible book, chapter and verse. Current translation: King James Version.");
  if (translationBar && translationBar.parentNode === root) {
    translationBar.insertAdjacentElement("afterend", launch);
  } else {
    const readerHeading = root.querySelector("h2");
    if (readerHeading) readerHeading.insertAdjacentElement("afterend", launch);
    else root.insertBefore(launch, root.firstChild);
  }

  const modal = document.createElement("section");
  modal.id = "zurielGridNavigator";
  modal.hidden = true;
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-labelledby", "zgnTitle");
  modal.innerHTML = `
    <div class="zgn-header">
      <button class="zgn-icon" id="zgnClose" type="button" aria-label="Close navigation">×</button>
      <h2 class="zgn-title" id="zgnTitle">Bible Navigation</h2>
      <span></span>
    </div>
    <div class="zgn-reference">
      <input id="zgnReferenceInput" type="text" value="John 1" aria-label="Enter a Bible reference" placeholder="e.g. John 3:16">
      <button class="zgn-go" id="zgnGo" type="button">GO</button>
    </div>
    <div class="zgn-tabs" role="tablist" aria-label="Choose book, chapter or verse">
      <button class="zgn-tab" type="button" role="tab" data-tab="book" aria-selected="true">BOOK</button>
      <button class="zgn-tab" type="button" role="tab" data-tab="chapter" aria-selected="false" aria-label="Choose chapter">CHAP</button>
      <button class="zgn-tab" type="button" role="tab" data-tab="verse" aria-selected="false" aria-label="Choose verse">VER</button>
    </div>
    <div class="zgn-current" id="zgnCurrent">Choose a Bible book</div>
    <input class="zgn-search" id="zgnSearch" type="search" placeholder="Search all 66 Bible books…" aria-label="Search Bible books">
    <div class="zgn-grid" id="zgnGrid" role="group" aria-label="Bible selections"></div>
    <div class="zgn-footer" id="zgnStatus" aria-live="polite">66 books · 1,189 chapters · Scripture navigation</div>
  `;
  document.body.appendChild(modal);

  const grid = modal.querySelector("#zgnGrid");
  const current = modal.querySelector("#zgnCurrent");
  const status = modal.querySelector("#zgnStatus");
  const search = modal.querySelector("#zgnSearch");
  const referenceInput = modal.querySelector("#zgnReferenceInput");
  const tabs = Array.from(modal.querySelectorAll(".zgn-tab"));
  let selectedBook = "John";
  let selectedChapter = 1;
  let selectedVerse = 0;
  let activeTab = "book";
  let lastFocus = null;
  let verseCountToken = 0;

  function setTab(tab) {
    activeTab = tab;
    tabs.forEach(button => button.setAttribute("aria-selected", String(button.dataset.tab === tab)));
    search.hidden = tab !== "book";
    renderGrid();
  }

  function updateReference() {
    referenceInput.value = selectedBook
      ? selectedBook + (selectedChapter ? " " + selectedChapter : "") +
        (selectedVerse ? ":" + selectedVerse : "")
      : "";
  }

  function updateCurrent() {
    current.textContent = selectedBook
      ? selectedBook + (selectedChapter ? " " + selectedChapter : "") +
        (selectedVerse ? ":" + selectedVerse : "")
      : "Choose a Bible book";
  }

  function chooseBook(name) {
    selectedBook = name;
    selectedChapter = 0;
    selectedVerse = 0;
    updateCurrent();
    updateReference();
    status.textContent = name + " selected. Now choose a chapter.";
    setTab("chapter");
  }

  function chooseChapter(number) {
    selectedChapter = number;
    selectedVerse = 0;
    updateCurrent();
    updateReference();
    status.textContent = "Chapter " + number + " selected. You can open the chapter or choose a verse.";
    setTab("verse");
  }

  function buttonFor(label, value, selected, callback, className) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "zgn-choice" + (className ? " " + className : "");
    button.textContent = label;
    button.setAttribute("aria-pressed", String(selected));
    button.addEventListener("click", callback);
    return button;
  }

  function renderGrid() {
    grid.replaceChildren();
    if (activeTab === "book") {
      const q = search.value.trim().toLowerCase();
      const filtered = books.filter(book => !q || book.name.toLowerCase().includes(q));
      filtered.forEach((book, index) => {
        const originalIndex = books.findIndex(item => item.name === book.name);
        const groupLabel = originalIndex === 39 && !q ? "NEW TESTAMENT" : "";
        if (groupLabel) {
          const divider = document.createElement("div");
          divider.className = "zgn-empty";
          divider.textContent = "NEW TESTAMENT";
          grid.appendChild(divider);
        }
        const shortName = typeof window.ZurielBibleBookShortName === "function"
          ? window.ZurielBibleBookShortName(book.name)
          : book.name;
        const bookButton = buttonFor(shortName, book.name, selectedBook === book.name, () => chooseBook(book.name), "zgn-book");
        bookButton.setAttribute("aria-label", book.name);
        bookButton.title = book.name;
        grid.appendChild(bookButton);
      });
      if (!filtered.length) {
        const empty = document.createElement("div");
        empty.className = "zgn-empty";
        empty.textContent = "No matching Bible books found.";
        grid.appendChild(empty);
      }
    } else if (activeTab === "chapter") {
      const book = books.find(item => item.name === selectedBook);
      if (!book) {
        const empty = document.createElement("div");
        empty.className = "zgn-empty";
        empty.textContent = "Choose a Bible book first.";
        grid.appendChild(empty);
        return;
      }
      for (let n = 1; n <= book.chapters; n++) {
        grid.appendChild(buttonFor(String(n), n, selectedChapter === n, () => chooseChapter(n)));
      }
    } else if (activeTab === "verse") {
      if (!selectedBook || !selectedChapter) {
        const empty = document.createElement("div");
        empty.className = "zgn-empty";
        empty.textContent = "Choose a book and chapter first.";
        grid.appendChild(empty);
        return;
      }
      const token = ++verseCountToken;
      const loading = document.createElement("div");
      loading.className = "zgn-empty";
      loading.textContent = "Loading verse numbers…";
      grid.appendChild(loading);
      Promise.resolve(
        typeof window.getChapterVerseCount === "function"
          ? window.getChapterVerseCount(selectedBook, selectedChapter)
          : 0
      ).then(count => {
        if (token !== verseCountToken || activeTab !== "verse") return;
        grid.replaceChildren();
        if (!count) {
          const empty = document.createElement("div");
          empty.className = "zgn-empty";
          empty.textContent = "Open the chapter to load its verse numbers.";
          grid.appendChild(empty);
          return;
        }
        for (let n = 1; n <= count; n++) {
          grid.appendChild(buttonFor(String(n), n, selectedVerse === n, () => {
            selectedVerse = n;
            updateCurrent();
            updateReference();
            openPassage();
          }));
        }
        status.textContent = count + " verses in " + selectedBook + " " + selectedChapter + ". Tap a verse to open it.";
      }).catch(() => {
        if (token !== verseCountToken) return;
        grid.replaceChildren();
        const empty = document.createElement("div");
        empty.className = "zgn-empty";
        empty.textContent = "Verse numbers could not load. Open the chapter instead.";
        grid.appendChild(empty);
      });
    }
  }

  async function openPassage() {
    if (!selectedBook || !selectedChapter || typeof window.openChapter !== "function") {
      status.textContent = "Choose a valid Bible book and chapter.";
      return;
    }
    const go = modal.querySelector("#zgnGo");
    go.disabled = true;
    go.textContent = "…";
    status.textContent = "Opening " + selectedBook + " " + selectedChapter + (selectedVerse ? ":" + selectedVerse : "") + "…";
    try {
      await window.openChapter(selectedBook, selectedChapter);
      const readerHeading = document.querySelector("#message h2");
      const expectedHeading = selectedBook + " " + selectedChapter + " — King James Version";
      if (!readerHeading || readerHeading.textContent !== expectedHeading) {
        throw new Error("The selected chapter did not finish opening.");
      }
      if (selectedVerse) {
        const target = document.querySelector('#message .verse[data-verse-number="' + selectedVerse + '"]');
        if (!target) {
          throw new Error("Chapter opened, but verse " + selectedVerse + " is not present in the displayed chapter.");
        }
        if (typeof window.selectBibleVerse !== "function" ||
            !window.selectBibleVerse(selectedVerse)) {
          throw new Error("Chapter opened, but the selected verse could not be activated.");
        }
        document.querySelectorAll("#message .verse.zuriel-nav-highlight")
          .forEach(el => el.classList.remove("zuriel-nav-highlight"));
        target.classList.add("zuriel-nav-highlight");
      }
      closeModal();
      launch.textContent = "📖  " + selectedBook + " " + selectedChapter + (selectedVerse ? ":" + selectedVerse : "") + "  ·  KJV";
      launch.setAttribute("aria-label", "Current passage " + selectedBook + " " + selectedChapter + (selectedVerse ? ":" + selectedVerse : "") + ". King James Version. Tap to choose another passage.");
      status.textContent = "Opened " + selectedBook + " " + selectedChapter + (selectedVerse ? ":" + selectedVerse : "") + ".";
    } catch (error) {
      status.textContent = "Unable to open this passage. Please try again.";
      console.error("Zuriel grid navigator:", error);
    } finally {
      go.disabled = false;
      go.textContent = "GO";
    }
  }

  async function parseReference(raw) {
    const value = String(raw || "").trim();
    const match = value.match(/^(.+?)\s+(\d+)(?::(\d+))?$/);
    if (!match) {
      status.textContent = "Enter a reference such as John 3:16 or Psalm 23.";
      return;
    }
    const book = books.find(item => item.name.toLowerCase() === match[1].trim().toLowerCase());
    if (!book) {
      status.textContent = "Bible book not found. Check the book name.";
      return;
    }
    const chapter = Number(match[2]);
    const verse = Number(match[3] || 0);
    if (chapter < 1 || chapter > book.chapters || (match[3] && verse < 1)) {
      status.textContent = "That chapter or verse number is outside the selected book.";
      return;
    }
    if (verse) {
      status.textContent = "Checking " + book.name + " " + chapter + ":" + verse + "…";
      try {
        const count = await window.getChapterVerseCount(book.name, chapter);
        if (verse > count) {
          status.textContent = book.name + " " + chapter + " has only " + count + " verses.";
          return;
        }
      } catch (error) {
        status.textContent = "Verse data could not be checked. Please choose the chapter first.";
        return;
      }
    }
    selectedBook = book.name;
    selectedChapter = chapter;
    selectedVerse = verse;
    updateCurrent();
    updateReference();
    if (verse) setTab("verse");
    else setTab("chapter");
    await openPassage();
  }

  function openModal() {
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    search.value = "";
    selectedBook = selectedBook || "John";
    updateCurrent();
    updateReference();
    setTab("book");
    modal.querySelector("#zgnClose").focus();
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  // Shared entry points keep every reader return action on this one navigator.
  window.ZurielGridNavigator = {
    open: openModal,
    openBook: function (bookName) {
      const match = books.find(item => item.name === bookName);
      if (!match) return false;
      selectedBook = match.name;
      selectedChapter = 0;
      selectedVerse = 0;
      openModal();
      setTab("chapter");
      updateCurrent();
      updateReference();
      status.textContent = match.name + " selected. Choose a chapter.";
      return true;
    }
  };

  launch.addEventListener("click", openModal);
  modal.querySelector("#zgnClose").addEventListener("click", closeModal);
  modal.querySelector("#zgnGo").addEventListener("click", () => parseReference(referenceInput.value));
  referenceInput.addEventListener("keydown", event => {
    if (event.key === "Enter") parseReference(referenceInput.value);
  });
  search.addEventListener("input", renderGrid);
  tabs.forEach(button => button.addEventListener("click", () => {
    if (button.dataset.tab !== "book" && !selectedBook) {
      status.textContent = "Choose a Bible book first.";
      return;
    }
    if (button.dataset.tab === "verse" && !selectedChapter) {
      status.textContent = "Choose a chapter first.";
      return;
    }
    setTab(button.dataset.tab);
  }));
  modal.addEventListener("keydown", event => {
    if (event.key === "Escape") closeModal();
  });

  // The initial selection mirrors the reference image.
  updateCurrent();
  updateReference();
  renderGrid();
  console.log("Zuriel full-screen Bible grid navigator loaded.");
})();