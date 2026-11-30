/* Secure, optional YouVersion translation comparison. KJV remains the offline source. */
(function () {
  "use strict";

  let API_BASE = String(window.ZURIEL_TRANSLATION_API_BASE || "").trim().replace(/\/+$/, "");
  let apiBasePromise = null;
  const reader = document.getElementById("bibleReader");

  function validWorkerEndpoint(value) {
    try {
      const parsed = new URL(String(value || "").trim());
      return parsed.protocol === "https:" &&
        parsed.hostname.startsWith("zuriel-bible-translations.") &&
        parsed.hostname.endsWith(".workers.dev") &&
        parsed.pathname === "/" &&
        !parsed.search && !parsed.hash;
    } catch (_) {
      return false;
    }
  }

  async function resolveApiBase() {
    if (validWorkerEndpoint(API_BASE)) return API_BASE;
    if (apiBasePromise) return apiBasePromise;
    apiBasePromise = (async function () {
      try {
        const response = await fetch(
          "./version.json",
          {
            method: "GET",
            cache: "no-cache",
            credentials: "omit",
            referrerPolicy: "no-referrer",
            headers: { "Accept": "application/json" }
          }
        );
        if (!response.ok) return "";
        const metadata = await response.json();
        const candidate = String(metadata && metadata.translationApiBase || "").trim().replace(/\/+$/, "");
        if (!validWorkerEndpoint(candidate)) return "";
        API_BASE = candidate;
        return API_BASE;
      } catch (_) {
        return "";
      }
    })();
    const resolved = await apiBasePromise;
    if (!resolved) apiBasePromise = null;
    return resolved;
  }
  if (!reader || document.getElementById("zurielTranslationCompare")) return;

  let currentChapter = null;
  let versionsLoaded = false;
  let loadedProvider = "";
  let versionsLoading = false;
  let catalogueSequence = 0;
  let selectedProvider = "youversion";
  let selectedVersionId = "";
  let requestSequence = 0;
  let activeController = null;

  function node(tag, className, value) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (value !== undefined) element.textContent = value;
    return element;
  }

  function status(message) {
    statusNode.textContent = message;
  }

  // Keep one active reading text in the reader. The offline KJV remains the
  // fallback until a different authorised translation has actually loaded.
  function setAlternateReaderActive(active) {
    const kjvReader = document.getElementById("message");
    if (kjvReader) kjvReader.hidden = Boolean(active);
    panel.dataset.activeTranslation = active ? selectedVersionLabel || selectedProvider : "KJV";
  }

  const style = node("style");
  style.textContent =
    "#zurielTranslationCompare{margin:16px 0;padding:13px;border:1px solid #cbd8d0;border-radius:13px;background:#f7faf7;color:#203a31}" +
    "#zurielTranslationCompare summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:700;color:#193e32}" +
    "#zurielTranslationCompare .ztc-note{font:13px/1.55 Arial,sans-serif;color:#596b62;margin:8px 0}" +
    "#zurielTranslationCompare select,#zurielTranslationCompare button{width:100%;min-height:46px;margin:7px 0;padding:10px;border:1px solid #aabbb0;border-radius:9px;background:#fff;color:#193e32;font-size:15px}" +
    "#zurielTranslationCompare button{background:#193e32;color:#fff;font-weight:700}" +
    "#zurielTranslationCompare button:disabled{opacity:.5}" +
    "#zurielTranslationCompare .ztc-status{min-height:22px;font:600 13px/1.5 Arial,sans-serif;color:#315b48}" +
    "#zurielTranslationCompare .ztc-import-rights{display:flex;gap:9px;align-items:flex-start;margin:9px 2px;padding:11px;border:1px solid #d8e4da;border-radius:10px;background:#f4faf5;color:#243d2d;font:12px/1.5 Arial,sans-serif}" +
    "#zurielTranslationCompare .ztc-import-rights input{width:20px;height:20px;flex:0 0 20px;margin:0;accent-color:#176b4b}" +
    "#zurielTranslationCompare .ztc-import-edition,#zurielTranslationCompare .ztc-load-local-edition{background:#176b4b;color:#fff}" +
    "#zurielTranslationCompare .ztc-load-local-edition{background:#315e91}" +
    "#zurielTranslationCompare .ztc-parallel-output,#zurielTranslationCompare .ztc-cross-search-output{margin:10px 0;padding:10px;border:1px solid #dce6de;border-radius:12px;background:#f8fbf8;color:#203a31}" +
    "#zurielTranslationCompare .ztc-parallel-heading{margin:4px 0 10px;color:#176b4b;font:800 15px/1.4 Arial,sans-serif}" +
    "#zurielTranslationCompare .ztc-parallel-verse,#zurielTranslationCompare .ztc-search-result{margin:8px 0;padding:11px;border:1px solid #e1e9e2;border-radius:10px;background:#fff}" +
    "#zurielTranslationCompare .ztc-parallel-number{display:block;color:#176b4b;font:800 13px Arial,sans-serif}" +
    "#zurielTranslationCompare .ztc-parallel-line,#zurielTranslationCompare .ztc-search-line{margin:7px 0;color:#24352a;font:14px/1.6 Georgia,serif;overflow-wrap:anywhere}" +
    "#zurielTranslationCompare .ztc-parallel-label,#zurielTranslationCompare .ztc-search-reference{color:#315e91;font:800 11px/1.4 Arial,sans-serif}" +
    "#zurielTranslationCompare .ztc-search-summary{color:#526158;font:700 12px/1.5 Arial,sans-serif}" +
    "#zurielTranslationCompare .ztc-parallel-choices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:8px 0}" +
    "#zurielTranslationCompare .ztc-parallel-choice{display:flex;align-items:center;gap:7px;min-width:0;min-height:42px;padding:8px;border:1px solid #dce6de;border-radius:9px;background:#fff;color:#203a31;font:700 12px/1.4 Arial,sans-serif;overflow-wrap:anywhere}" +
    "#zurielTranslationCompare .ztc-parallel-choice input{width:19px;height:19px;flex:0 0 19px;margin:0;accent-color:#176b4b}" +

    "#zurielTranslationCompare input[type=file]{max-width:100%}" +

    "#zurielTranslationCompare .ztc-passage{white-space:pre-wrap;overflow-wrap:anywhere;padding:12px;margin:10px 0;background:#fff;border:1px solid #d9e1dc;border-radius:9px;font:16px/1.75 Georgia,serif;color:#203a31}" +
    "#zurielTranslationCompare .ztc-attribution{font:12px/1.55 Arial,sans-serif;color:#58675f;border-top:1px solid #d8e1da;padding-top:9px}" +
    "#zurielTranslationCompare .ztc-comparison{margin-top:14px;padding-top:12px;border-top:1px solid #d8e1dc}" +
    "#zurielTranslationCompare .ztc-compare-button{min-height:42px;padding:9px 13px;border-radius:8px;background:#19324f;color:#fff;font-weight:700}" +
    "#zurielTranslationCompare .ztc-compare-columns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:10px}" +
    "#zurielTranslationCompare .ztc-compare-column{min-width:0;padding:10px;border:1px solid #d8e1dc;border-radius:8px;background:#fff}" +
    "#zurielTranslationCompare .ztc-compare-column h4{margin:0 0 8px;color:#203a31;font:700 14px Arial,sans-serif}" +
    "#zurielTranslationCompare .ztc-compare-text{white-space:pre-wrap;overflow-wrap:anywhere;margin:0;color:#203a31;font:15px/1.65 Georgia,serif}" +
    "@media(max-width:560px){#zurielTranslationCompare .ztc-compare-columns{grid-template-columns:1fr}}";
  document.head.appendChild(style);

  const panel = node("details");
  panel.id = "zurielTranslationCompare";
  const summary = node("summary", "", "🌐 Compare another Bible translation (online)");
  const note = node("p", "ztc-note",
    "Offline availability: the complete KJV is built in. You can also install a complete 66-book edition from a licensed Zuriel JSON edition file. Online provider passages remain subject to their individual publisher permissions; a catalogue listing does not grant offline storage rights.");
  const controls = node("div");
  const providerSelect = node("select");
  providerSelect.setAttribute("aria-label", "Choose online Bible translation provider");
  [
    ["youversion", "YouVersion Platform"],
    ["api-bible", "API.Bible"],
    ["net-bible", "NET Bible (Bible.org)"],
    ["esv", "ESV (Crossway)"]
  ].forEach(([value, label]) => {
    const option = node("option", "", label);
    option.value = value;
    providerSelect.appendChild(option);
  });
  const statusNode = node("p", "ztc-status", "");
  statusNode.setAttribute("role", "status");
  statusNode.setAttribute("aria-live", "polite");
  const output = node("div");
  const select = node("select");
  select.setAttribute("aria-label", "Choose an authorised English Bible translation");
  const offlineSelect = node("select");
  offlineSelect.setAttribute("aria-label", "Choose a translation saved on this device");
  offlineSelect.hidden = true;
  const offlinePlaceholder = node("option", "", "Translations saved on this device");
  offlinePlaceholder.value = "";
  offlineSelect.appendChild(offlinePlaceholder);
  let selectedVersionLabel = "";
  const loadButton = node("button", "", "Load this chapter");
  loadButton.type = "button";
  loadButton.disabled = true;
  const downloadButton = node("button", "", "Save current chapter offline");
  downloadButton.type = "button";
  downloadButton.disabled = true;
  const editionFile = node("input");
  editionFile.type = "file";
  editionFile.accept = ".json,application/json";
  editionFile.hidden = true;
  editionFile.setAttribute("aria-label", "Select a complete licensed Bible edition JSON file");
  const editionRights = node("input");
  editionRights.type = "checkbox";
  editionRights.id = "zurielEditionRightsConfirmed";
  const rightsLabel = node("label", "ztc-import-rights", "I have permission to store this entire edition offline and have checked its licence.");
  rightsLabel.prepend(editionRights);
  const importEditionButton = node("button", "ztc-import-edition", "Install a complete Bible edition");
  importEditionButton.type = "button";
  const importProgress = node("p", "ztc-status", "");
  importProgress.setAttribute("role", "status");
  importProgress.setAttribute("aria-live", "polite");
  const localEditionSelect = node("select");
  localEditionSelect.setAttribute("aria-label", "Choose a complete Bible edition installed offline");
  localEditionSelect.hidden = true;
  const localEditionPlaceholder = node("option", "", "Complete editions installed on this device");
  localEditionPlaceholder.value = "";
  localEditionSelect.appendChild(localEditionPlaceholder);
  const readLocalEditionButton = node("button", "ztc-load-local-edition", "Read installed edition");
  readLocalEditionButton.type = "button";
  readLocalEditionButton.disabled = true;
  const parallelVersionSelect = node("div","ztc-parallel-choices","");
  parallelVersionSelect.setAttribute("role","group");
  parallelVersionSelect.setAttribute("aria-label","Choose installed editions for parallel comparison");
  const parallelButton = node("button","ztc-parallel-button","Compare this chapter across installed editions");
  parallelButton.type = "button";
  const parallelOutput = node("div","ztc-parallel-output","");
  const crossSearchInput = node("input");
  crossSearchInput.type = "search";
  crossSearchInput.placeholder = "Search a word or phrase in installed editions";
  crossSearchInput.setAttribute("aria-label","Search across installed Bible editions");
  const crossSearchButton = node("button","ztc-cross-search","Search all installed editions");
  crossSearchButton.type = "button";
  const crossSearchOutput = node("div","ztc-cross-search-output","");

  const downloadProgress = node("p", "ztc-status", "");
  downloadProgress.setAttribute("role", "status");
  downloadProgress.setAttribute("aria-live", "polite");
  const passageHeading = node("h3", "", "");
  const passage = node("pre", "ztc-passage", "");
  passage.hidden = true;
  const attribution = node("p", "ztc-attribution", "");
  attribution.hidden = true;
  const comparison = node("section", "ztc-comparison", "");
  comparison.hidden = true;
  const comparisonInitialColumnsHidden = true;
  comparison.hidden = true;
  const compareButton = node("button", "ztc-compare-button", "Compare side-by-side with KJV");
  compareButton.type = "button";
  const compareColumns = node("div", "ztc-compare-columns", "");
  const kjvColumn = node("section", "ztc-compare-column", "");
  const kjvHeading = node("h4", "", "King James Version (KJV)");
  const kjvText = node("pre", "ztc-compare-text", "");
  kjvColumn.append(kjvHeading, kjvText);
  const selectedColumn = node("section", "ztc-compare-column", "");
  const selectedHeading = node("h4", "", "Selected translation");
  const selectedText = node("pre", "ztc-compare-text", "");
  selectedColumn.append(selectedHeading, selectedText);
  compareColumns.append(kjvColumn, selectedColumn);
  compareColumns.hidden = comparisonInitialColumnsHidden;
  comparison.append(compareButton, compareColumns);
  compareButton.addEventListener("click", function () {
    compareColumns.hidden = !compareColumns.hidden;
    compareButton.textContent = compareColumns.hidden
      ? "Compare with KJV"
      : "Hide comparison";
  });

  controls.append(providerSelect, offlineSelect, select, loadButton, downloadButton, downloadProgress, editionFile, rightsLabel, importEditionButton, importProgress, localEditionSelect, readLocalEditionButton, parallelVersionSelect, parallelButton, parallelOutput, crossSearchInput, crossSearchButton, crossSearchOutput, statusNode);
  output.append(passageHeading, passage, attribution, comparison);
  // Controls may collapse; the selected translation text remains in the reader.
  panel.append(summary, note, controls);
  const homeTranslationSlot = document.getElementById("zurielHomeTranslations");
  if (homeTranslationSlot) {
    summary.textContent = "Choose a translation, compare versions or manage offline downloads";
    panel.open = false;
    homeTranslationSlot.appendChild(panel);
    homeTranslationSlot.appendChild(output);
  } else {
    reader.appendChild(panel);
    /* The home dashboard is mounted on DOMContentLoaded by zuriel-home.js. */
    document.addEventListener("DOMContentLoaded", function () {
      const readyHomeSlot = document.getElementById("zurielHomeTranslations");
      if (readyHomeSlot && panel.parentNode !== readyHomeSlot) {
        summary.textContent = "Choose a translation, compare versions or manage offline downloads";
        panel.open = false;
        readyHomeSlot.appendChild(panel);
        readyHomeSlot.appendChild(output);
      }
    }, { once: true });
  }

  function apiUrl(path) {
    return API_BASE + path;
  }

  async function requestJson(path, controller) {
    const response = await fetch(apiUrl(path), {
      method: "GET",
      cache: "no-store",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      headers: { "Accept": "application/json" },
      signal: controller ? controller.signal : undefined
    });
    let payload;
    try {
      payload = await response.json();
    } catch (error) {
      throw new Error("The translation service returned an unreadable response.");
    }
    if (!response.ok) {
      throw new Error(payload && typeof payload.error === "string"
        ? payload.error
        : "The selected translation is not available right now.");
    }
    return payload;
  }

  async function loadVersions() {
    if (versionsLoaded && loadedProvider === selectedProvider) return;
    if (versionsLoading) return;
    versionsLoading = true;
    const catalogueRequestId = ++catalogueSequence;
    const providerAtRequest = selectedProvider;
    if (!await resolveApiBase()) {
      if (catalogueRequestId === catalogueSequence) {
        const offline = await refreshOfflineDownloadOptions();
        select.hidden = true;
        downloadButton.hidden = true;
        loadButton.hidden = offline.length === 0;
        loadButton.disabled = !selectedVersionId || !currentChapter;
        status(offline.length
          ? "Internet translation access is unavailable. Choose a translation already saved on this device to read it offline."
          : "Secure online translation access has not been connected yet. Your offline KJV is unchanged.");
        versionsLoading = false;
      }
      return;
    }
    select.hidden = false;
    loadButton.hidden = false;
    downloadButton.hidden = !canStoreOffline(providerAtRequest);
    select.disabled = true;
    loadButton.disabled = true;
    status("Checking the English Bible versions authorised for " +
      providerDisplayName(providerAtRequest) + "…");
    try {
      let available = [];
      let nextPageToken = "";
      if (providerAtRequest === "youversion") {
        const catalogue = [];
        const seenTokens = new Set();
        let pageCount = 0;
        do {
          const pagePath = "/api/youversion/bibles" +
            (nextPageToken ? "?next_page_token=" + encodeURIComponent(nextPageToken) : "");
          const payload = await requestJson(pagePath);
          if (!payload || !Array.isArray(payload.data)) {
            throw new Error("The YouVersion authorised Bible version list could not be verified.");
          }
          catalogue.push(...payload.data);
          const token = typeof payload.next_page_token === "string"
            ? payload.next_page_token.trim()
            : "";
          if (!token) {
            nextPageToken = "";
            break;
          }
          if (seenTokens.has(token)) {
            throw new Error("YouVersion repeated a catalogue page token. Please retry the version list.");
          }
          seenTokens.add(token);
          nextPageToken = token;
          pageCount++;
        } while (nextPageToken && pageCount < 10);

        const uniqueVersions = new Map();
        catalogue.forEach(item => {
          if (!item || !Number.isInteger(Number(item.id)) ||
              typeof item.title !== "string" ||
              typeof item.abbreviation !== "string" ||
              (item.language && item.language.iso_639_1 && item.language.iso_639_1 !== "en")) return;
          uniqueVersions.set(String(item.id), item);
        });
        available = Array.from(uniqueVersions.values());
      } else if (providerAtRequest === "api-bible") {
        const payload = await requestJson("/api/api-bible/bibles");
        if (!payload || !Array.isArray(payload.data)) {
          throw new Error("The API.Bible authorised Bible version list could not be verified.");
        }
        const uniqueVersions = new Map();
        payload.data.forEach(item => {
          if (!item || typeof item.id !== "string" ||
              !/^[a-f0-9]{16}-\d{2}$/i.test(item.id) ||
              typeof item.title !== "string" ||
              typeof item.abbreviation !== "string") return;
          uniqueVersions.set(item.id, item);
        });
        available = Array.from(uniqueVersions.values());
      } else if (providerAtRequest === "net-bible") {
        const payload = await requestJson("/api/net-bible/bibles");
        available = Array.isArray(payload && payload.data)
          ? payload.data.filter(item => item && item.id === "net" &&
              item.abbreviation === "NET" && typeof item.title === "string" &&
              typeof item.copyright === "string" && /Biblical Studies Press/.test(item.copyright))
          : [];
      } else {
        const payload = await requestJson("/api/esv/bibles");
        available = Array.isArray(payload && payload.data) ? payload.data.filter(item => item && item.id === "esv" && item.abbreviation === "ESV") : [];
      }

      if (catalogueRequestId !== catalogueSequence) return;
      select.replaceChildren(node("option", "", "Choose an available translation"));
      available.forEach(item => {
        const option = node("option", "", item.abbreviation + " — " + item.title);
        option.value = String(item.id);
        select.appendChild(option);
      });
      selectedVersionId = "";
      selectedVersionLabel = "";
      versionsLoaded = true;
      loadedProvider = providerAtRequest;
      select.disabled = false;
      loadButton.disabled = true;
      const providerName = providerDisplayName(providerAtRequest);
      status(available.length
        ? available.length + " English version(s) are available from " + providerName + ". " +
          (nextPageToken ? "The catalogue is large; the first 990 results are shown. " : "") +
          "Choose one to compare."
        : "No English Bible versions are currently available from " + providerName + ". The offline KJV remains available.");
    } catch (error) {
      if (catalogueRequestId === catalogueSequence) {
        select.disabled = true;
        loadButton.disabled = true;
        const offline = await refreshOfflineDownloadOptions();
        if (offline.length) {
          select.hidden = true;
          loadButton.hidden = false;
          loadButton.disabled = !selectedVersionId || !currentChapter;
          downloadButton.hidden = true;
        }
        status(error.message || (offline.length
          ? "Online translation access is unavailable. You can still open a saved offline translation."
          : "Online translation access is temporarily unavailable."));
      }
    } finally {
      if (catalogueRequestId === catalogueSequence) versionsLoading = false;
    }
  }

  function editionBookId(name) {
    return String(name || "").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  }

  async function refreshInstalledEditions() {
    if (!window.ZurielStudyDatabase) return [];
    const previousCode = localEditionSelect.value;
    try {
      const versions = await window.ZurielStudyDatabase.listVersions();
      const installed = versions.filter(function (v) {
        return v && v.offlineComplete === true && Number(v.verseCount)>0 && (v.rightsVerified === true || v.rightsConfirmedByUser === true) && v.versionCode !== "KJV";
      });
      localEditionSelect.replaceChildren();
      const placeholder = node("option","","Choose an installed complete edition");
      placeholder.value = "";
      localEditionSelect.appendChild(placeholder);
      installed.forEach(function (v) {
        const option = node("option","",String(v.versionCode) + " — " + String(v.versionName || v.versionCode) + " · " + Number(v.verseCount || 0).toLocaleString() + " verses");
        option.value = v.versionCode;
        localEditionSelect.appendChild(option);
      });
      localEditionSelect.hidden = installed.length === 0;
      localEditionSelect.value = previousCode;
      readLocalEditionButton.disabled = !localEditionSelect.value || !currentChapter;
      return installed;
    } catch (error) {
      importProgress.textContent = "Installed editions could not be listed: " + error.message;
      return [];
    }
  }

  async function installedVersionOptions() {
    if (!window.ZurielStudyDatabase) return [];
    const versions = await window.ZurielStudyDatabase.listVersions();
    return versions.filter(function(v){return v && v.offlineComplete === true && Number(v.verseCount)>0 && (v.rightsVerified === true || v.rightsConfirmedByUser === true);});
  }

  async function refreshParallelVersions() {
    const previousCodes = new Set(selectedParallelCodes());
    const installed = await installedVersionOptions();
    parallelVersionSelect.replaceChildren();
    installed.forEach(function(v){
      const label=node("label","ztc-parallel-choice","");
      const checkbox=node("input");
      checkbox.type="checkbox";
      checkbox.value=v.versionCode;
      checkbox.checked=previousCodes.size ? previousCodes.has(v.versionCode) : v.versionCode==="KJV";
      label.append(checkbox,document.createTextNode(" "+String(v.versionCode)+" — "+String(v.versionName||v.versionCode)));
      parallelVersionSelect.appendChild(label);
    });
    parallelVersionSelect.hidden = installed.length < 2;
    parallelButton.hidden = installed.length < 2;
    crossSearchInput.hidden = installed.length === 0;
    crossSearchButton.hidden = installed.length === 0;
    return installed;
  }

  function selectedParallelCodes() {
    return Array.from(parallelVersionSelect.querySelectorAll("input[type=checkbox]:checked")).map(function(o){return o.value;});
  }

  async function compareInstalledChapter() {
    if(!currentChapter || !window.ZurielStudyDatabase) return;
    const codes=selectedParallelCodes();
    if(codes.length<2){parallelOutput.textContent="Select at least two complete editions, including KJV, for a parallel comparison.";return;}
    parallelButton.disabled=true;
    parallelOutput.textContent="Loading parallel Scripture text…";
    try {
      const rows=await window.ZurielStudyDatabase.getChapterTexts(editionBookId(currentChapter.book),currentChapter.chapter,codes);
      if(!rows.length) throw new Error("No complete installed edition contains this chapter.");
      const grouped=new Map();
      rows.forEach(function(row){
        if(!grouped.has(row.verseNumber))grouped.set(row.verseNumber,[]);
        grouped.get(row.verseNumber).push(row);
      });
      parallelOutput.replaceChildren();
      const heading=node("h4","ztc-parallel-heading",currentChapter.book+" "+currentChapter.chapter+" · "+codes.join(" / "));
      parallelOutput.appendChild(heading);
      Array.from(grouped.keys()).sort(function(a,b){return a-b;}).forEach(function(verseNo){
        const article=node("article","ztc-parallel-verse","");
        const number=node("strong","ztc-parallel-number",String(verseNo));
        article.appendChild(number);
        grouped.get(verseNo).sort(function(a,b){return codes.indexOf(a.versionCode)-codes.indexOf(b.versionCode);}).forEach(function(row){
          const line=node("p","ztc-parallel-line","");
          const label=node("strong","ztc-parallel-label",row.versionCode+" ");
          line.append(label,document.createTextNode(row.text));
          article.appendChild(line);
        });
        parallelOutput.appendChild(article);
      });
    } catch(error) { parallelOutput.textContent=error.message||"Parallel comparison could not be loaded."; }
    finally { parallelButton.disabled=false; }
  }

  async function searchInstalledEditions() {
    const term=String(crossSearchInput.value||"").trim();
    if(term.length<3){crossSearchOutput.textContent="Enter at least three characters to search installed editions.";return;}
    if(!window.ZurielStudyDatabase)return;
    const codes=selectedParallelCodes();
    crossSearchButton.disabled=true;
    crossSearchOutput.textContent="Searching installed Bible editions…";
    try {
      const matches=await window.ZurielStudyDatabase.searchParallelVerseTexts(term,codes);
      const books=await window.ZurielStudyDatabase.listBooks();
      const names=new Map(books.map(function(b){return [b.bookId,b.bookName];}));
      crossSearchOutput.replaceChildren();
      if(!matches.length){crossSearchOutput.textContent="No matches found in the selected offline editions.";return;}
      const summary=node("p","ztc-search-summary",matches.length+" matching verses across the selected editions");
      crossSearchOutput.appendChild(summary);
      matches.slice(0,100).forEach(function(match){
        const article=node("article","ztc-search-result","");
        const title=node("strong","ztc-search-reference",(names.get(match.bookId)||match.bookId)+" "+match.chapter+":"+match.verseNumber);
        article.appendChild(title);
        Object.keys(match.versions).sort().forEach(function(code){
          const line=node("p","ztc-search-line","");
          const label=node("strong","",code+" ");
          line.append(label,document.createTextNode(match.versions[code]));
          article.appendChild(line);
        });
        crossSearchOutput.appendChild(article);
      });
      if(matches.length>100)crossSearchOutput.appendChild(node("p","ztc-search-summary","Showing the first 100 results. Refine your search to narrow the list."));
    } catch(error){crossSearchOutput.textContent=error.message||"Offline translation search failed.";}
    finally{crossSearchButton.disabled=false;}
  }

  async function installSelectedEditionFile(file) {
    if (!file) return;
    if (!editionRights.checked) {
      importProgress.textContent = "Please confirm that the licence permits a complete offline copy before installation.";
      return;
    }
    if (!window.ZurielStudyDatabase || typeof window.ZurielStudyDatabase.importBibleEdition !== "function") {
      importProgress.textContent = "The offline edition installer is unavailable. Update Zuriel and try again.";
      return;
    }
    importEditionButton.disabled = true;
    importProgress.textContent = "Checking the edition file and all 66 books…";
    try {
      const edition = JSON.parse(await file.text());
      edition.rightsConfirmed = true;
      const result = await window.ZurielStudyDatabase.importBibleEdition(edition,function(done,total) {
        // The importer reports progress before its promise resolves. Do not
        // read `result` inside this callback: it is still in its temporal
        // dead zone until importBibleEdition finishes.
        importProgress.textContent = "Installing " + resultLabel(edition) + ": " + Number(done || 0).toLocaleString() + " of " + Number(total || 0).toLocaleString() + " verses indexed…";
      });
      const installedName = result.versionName || resultLabel(edition);
      importProgress.textContent = installedName + " is installed for offline reading: all 66 books and " + Number(result.verseCount || 0).toLocaleString() + " verses verified.";
      await refreshInstalledEditions();
      await refreshParallelVersions();
      localEditionSelect.value = result.versionCode;
      readLocalEditionButton.disabled = !currentChapter;
    } catch (error) {
      importProgress.textContent = error.message || "The Bible edition could not be installed.";
    } finally {
      importEditionButton.disabled = false;
      editionFile.value = "";
    }
  }

  function resultLabel(edition) {
    return String(edition && (edition.versionName || edition.versionCode) || "Bible edition");
  }

  async function readInstalledEdition() {
    const code = String(localEditionSelect.value || "").toUpperCase();
    if (code) { selectedVersionId = ""; selectedVersionLabel = ""; select.value = ""; loadButton.disabled = true; downloadButton.hidden = true; }
    if (!code || !currentChapter || !window.ZurielStudyDatabase) {
      importProgress.textContent = "Choose an installed edition and open a Bible chapter first.";
      return;
    }
    readLocalEditionButton.disabled = true;
    try {
      const rows = await window.ZurielStudyDatabase.getOfflineEditionChapter(
        editionBookId(currentChapter.book),currentChapter.chapter,code
      );
      if (!rows.length) throw new Error("This edition does not contain the selected chapter. No incomplete chapter has been shown.");
      const versions = await window.ZurielStudyDatabase.listVersions();
      const edition = versions.find(function(v){return v.versionCode===code;});
      selectedVersionLabel = edition && edition.versionName || code;
      selectedProvider = "local-edition";
      const text = rows.map(function(row){return row.verseNumber + ". " + row.text;}).join("\\n");
      passageHeading.textContent = currentChapter.book + " " + currentChapter.chapter + " — " + (edition && edition.versionName || code) + " (offline)";
      passage.textContent = text;
      passage.hidden = false;
      const kjvReader = document.getElementById("message");
      kjvText.textContent = kjvReader ? String(kjvReader.innerText || kjvReader.textContent || "").trim() : "Open the same chapter in the KJV Reader to display its text here.";
      selectedHeading.textContent = currentChapter.book + " " + currentChapter.chapter + " — " + (edition && edition.versionName || code);
      selectedText.textContent = text;
      comparison.hidden = false;
      compareColumns.hidden = true;
      compareButton.textContent = "Compare with KJV";
      attribution.textContent = [edition && edition.copyright,edition && edition.source,"Complete edition installed on this device."].filter(Boolean).join(" ");
      attribution.hidden = false;
      setAlternateReaderActive(true);
      importProgress.textContent = "Reading " + code + " offline. " + rows.length + " verses loaded.";
    } catch (error) {
      importProgress.textContent = error.message || "The installed edition could not be opened.";
    } finally {
      readLocalEditionButton.disabled = !localEditionSelect.value || !currentChapter;
    }
  }

  parallelButton.addEventListener("click",compareInstalledChapter);
  crossSearchButton.addEventListener("click",searchInstalledEditions);
  importEditionButton.addEventListener("click",function(){editionFile.click();});
  editionFile.addEventListener("change",function(){installSelectedEditionFile(editionFile.files && editionFile.files[0]);});
  localEditionSelect.addEventListener("change",function(){readLocalEditionButton.disabled=!localEditionSelect.value||!currentChapter;});
  readLocalEditionButton.addEventListener("click",readInstalledEdition);
  window.addEventListener("zuriel:study-database-ready",function(){refreshInstalledEditions();refreshParallelVersions();});
  window.addEventListener("zuriel:study-database-updated",function(){refreshInstalledEditions();refreshParallelVersions();});
  refreshInstalledEditions();
  refreshParallelVersions();

  function updateChapter(detail) {
    if (!detail || typeof detail.book !== "string" ||
        !Number.isInteger(Number(detail.chapter)) || Number(detail.chapter) < 1) return;
    currentChapter = { book: detail.book, chapter: Number(detail.chapter), lastVerse: Array.isArray(detail.verses) ? detail.verses.length : 0 };
    requestSequence++;
    if (activeController) activeController.abort();
    passage.hidden = true;
    attribution.hidden = true;
    passage.textContent = "";
    passageHeading.textContent = "";
    comparison.hidden = true;
    compareColumns.hidden = true;
    readLocalEditionButton.disabled = !localEditionSelect.value;
    if (selectedVersionId) {
      loadButton.disabled = false;
      loadPassage();
    } else if (localEditionSelect.value) {
      readInstalledEdition();
    } else {
      setAlternateReaderActive(false);
      if (panel.open) status("Ready to read " + currentChapter.book + " " + currentChapter.chapter +
        " in the offline KJV. Choose another version when you want to switch.");
    }
  }

  const TRANSLATION_CACHE_DB = "zuriel-translation-cache-v1";
  const API_BIBLE_CACHE_MAX_AGE = 14 * 24 * 60 * 60 * 1000;

  let translationDb = null;
  let translationDbPromise = null;

  function openTranslationCache() {
    if (translationDb) return Promise.resolve(translationDb);
    if (translationDbPromise) return translationDbPromise;
    const pending = new Promise(resolve => {
      if (!("indexedDB" in window)) { resolve(null); return; }
      let request;
      let settled = false;
      try { request = window.indexedDB.open(TRANSLATION_CACHE_DB, 2); }
      catch (_) { resolve(null); return; }
      request.onupgradeneeded = function () {
        const db = request.result;
        if (!db.objectStoreNames.contains("chapters")) {
          db.createObjectStore("chapters", { keyPath: "key" });
        }
        if (!db.objectStoreNames.contains("downloads")) {
          db.createObjectStore("downloads", { keyPath: "key" });
        }
      };
      request.onsuccess = function () {
        if (settled) { request.result.close(); return; }
        settled = true;
        resolve(request.result);
      };
      request.onerror = function () {
        if (settled) return;
        settled = true;
        resolve(null);
      };
      request.onblocked = function () {
        if (settled) return;
        settled = true;
        resolve(null);
      };
    });
    translationDbPromise = pending;
    pending.then(db => {
      translationDbPromise = null;
      if (db) {
        translationDb = db;
        db.onversionchange = function () {
          db.close();
          if (translationDb === db) translationDb = null;
        };
      }
    });
    return pending;
  }

  function providerDisplayName(provider) {
    if (provider === "youversion") return "YouVersion";
    if (provider === "api-bible") return "API.Bible";
    if (provider === "net-bible") return "NET Bible";
    if (provider === "esv") return "ESV (Crossway)";
    return "the selected Bible provider";
  }

  function canStoreOffline(provider) {
    // YouVersion publisher permissions are version-specific and are not
    // verified by this client. Keep its passages online-only by default.
    return provider === "api-bible";
  }

  function translationCacheKey(provider, versionId, reference) {
    return [provider, String(versionId), String(reference)].join("|");
  }

  async function saveDownloadRecord(provider, versionId, label, totalChapters, completedChapters) {
    const db = await openTranslationCache();
    if (!db) return false;
    return new Promise(resolve => {
      try {
        const tx = db.transaction("downloads", "readwrite");
        tx.objectStore("downloads").put({
          key: provider + "|" + String(versionId), provider, versionId: String(versionId),
          label: String(label || "Downloaded Bible translation"),
          totalChapters: Number(totalChapters) || 0,
          completedChapters: Number(completedChapters) || 0,
          updatedAt: Date.now()
        });
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { resolve(false); };
        tx.onabort = function () { resolve(false); };
      } catch (_) { resolve(false); }
    });
  }

  async function refreshOfflineDownloadOptions() {
    await pruneCachedTranslationChapters();
    const db = await openTranslationCache();
    if (!db) return [];
    const records = await new Promise(resolve => {
      try {
        const request = db.transaction("downloads", "readonly").objectStore("downloads").getAll();
        request.onsuccess = function () { resolve(Array.isArray(request.result) ? request.result : []); };
        request.onerror = function () { resolve([]); };
      } catch (_) { resolve([]); }
    });
    offlineSelect.replaceChildren();
    const placeholder = node("option", "", "Choose a translation saved on this device");
    placeholder.value = "";
    offlineSelect.appendChild(placeholder);
    const legacyYouVersionRecords = records.filter(record => record && record.provider === "youversion");
    if (legacyYouVersionRecords.length) {
      try {
        const tx = db.transaction("downloads", "readwrite");
        const store = tx.objectStore("downloads");
        legacyYouVersionRecords.forEach(record => store.delete(record.key || ("youversion|" + record.versionId)));
      } catch (_) { /* Legacy YouVersion manifests are ignored if cleanup is unavailable. */ }
    }
    const valid = records.filter(record => record &&
      record.provider === "api-bible" &&
      typeof record.versionId === "string" && record.versionId &&
      typeof record.label === "string" && record.label);
    valid.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    valid.forEach(record => {
      const providerName = record.provider === "youversion" ? "YouVersion" : "API.Bible";
      const option = node("option", "", record.label + " · " + providerName + " · last viewed chapter saved");
      option.value = record.key;
      option.dataset.provider = record.provider;
      option.dataset.versionId = record.versionId;
      option.dataset.label = record.label;
      offlineSelect.appendChild(option);
    });
    offlineSelect.hidden = valid.length === 0;
    return valid;
  }

  async function readCachedChapter(provider, versionId, reference) {
    if (!canStoreOffline(provider)) return null;
    const db = await openTranslationCache();
    if (!db) return null;
    return new Promise(resolve => {
      try {
        const request = db.transaction("chapters", "readonly").objectStore("chapters")
          .get(translationCacheKey(provider, versionId, reference));
        request.onsuccess = function () {
          const saved = request.result;
          const expired = provider === "api-bible" &&
            (!saved || !Number.isFinite(saved.savedAt) || Date.now() - saved.savedAt > API_BIBLE_CACHE_MAX_AGE);
          if (!saved || expired || !saved.payload || !saved.payload.passage ||
              typeof saved.payload.passage.content !== "string" || !saved.payload.passage.content.trim() ||
              ((typeof saved.payload.passage.copyright !== "string" || !saved.payload.passage.copyright.trim()) &&
               (typeof saved.payload.passage.promotional_content !== "string" || !saved.payload.passage.promotional_content.trim()))) {
            resolve(null); return;
          }
          resolve(saved.payload);
        };
        request.onerror = function () { resolve(null); };
      } catch (_) { resolve(null); }
    });
  }

  async function saveCachedChapter(provider, versionId, reference, payload) {
    if (!canStoreOffline(provider)) return false;
    if (!payload || !payload.passage || typeof payload.passage.content !== "string" ||
        !payload.passage.content.trim() || (typeof payload.passage.copyright !== "string" || !payload.passage.copyright.trim()) &&
        (typeof payload.passage.promotional_content !== "string" || !payload.passage.promotional_content.trim())) return false;
    const db = await openTranslationCache();
    if (!db) return false;
    return new Promise(resolve => {
      try {
        const tx = db.transaction("chapters", "readwrite");
        const store = tx.objectStore("chapters");
        const key = translationCacheKey(provider, versionId, reference);
        const prefix = provider + "|" + String(versionId) + "|";
        const keys = store.getAllKeys();
        keys.onsuccess = function () {
          // API.Bible asks apps to keep cached text below 500 consecutive
          // verses. Keep only the most recently viewed chapter per version.
          (Array.isArray(keys.result) ? keys.result : []).forEach(savedKey => {
            if (typeof savedKey === "string" && savedKey.startsWith(prefix) && savedKey !== key) {
              store.delete(savedKey);
            }
          });
          store.put({ key, savedAt: Date.now(), payload });
        };
        keys.onerror = function () { try { tx.abort(); } catch (_) {} };
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { resolve(false); };
        tx.onabort = function () { resolve(false); };
      } catch (_) { resolve(false); }
    });
  }

  async function pruneCachedTranslationChapters() {
    const db = await openTranslationCache();
    if (!db) return;
    const records = await new Promise(resolve => {
      try {
        const request = db.transaction("chapters", "readonly").objectStore("chapters").getAll();
        request.onsuccess = function () { resolve(Array.isArray(request.result) ? request.result : []); };
        request.onerror = function () { resolve([]); };
      } catch (_) { resolve([]); }
    });
    const newestByVersion = new Map();
    records.forEach(record => {
      if (!record || typeof record.key !== "string" || !record.key.startsWith("api-bible|") ||
          !Number.isFinite(record.savedAt) || Date.now() - record.savedAt > API_BIBLE_CACHE_MAX_AGE) return;
      const versionId = record.key.split("|")[1] || "";
      if (!versionId) return;
      const previous = newestByVersion.get(versionId);
      if (!previous || record.savedAt > previous.savedAt) newestByVersion.set(versionId, record);
    });
    await new Promise(resolve => {
      try {
        const tx = db.transaction("chapters", "readwrite");
        const store = tx.objectStore("chapters");
        records.forEach(record => {
          if (!record || typeof record.key !== "string") return;
          if (record.key.startsWith("youversion|")) {
            // Remove legacy YouVersion text cached before publisher permissions
            // were verified; the current reader never stores these passages.
            store.delete(record.key);
            return;
          }
          if (!record.key.startsWith("api-bible|")) return;
          const versionId = record.key.split("|")[1] || "";
          if (!versionId || newestByVersion.get(versionId) !== record) store.delete(record.key);
        });
        tx.oncomplete = function () { resolve(); };
        tx.onerror = function () { resolve(); };
        tx.onabort = function () { resolve(); };
      } catch (_) { resolve(); }
    });
  }

  async function readCachedApiBibleChapter(versionId, reference) {
    return readCachedChapter("api-bible", versionId, reference);
  }

  async function saveApiBibleChapter(versionId, reference, payload) {
    return saveCachedChapter("api-bible", versionId, reference, payload);
  }

  async function hasFreshCachedChapter(provider, versionId, reference) {
    return Boolean(await readCachedChapter(provider, versionId, reference));
  }

  let downloadRunning = false;
  async function downloadSelectedTranslation() {
    if (!canStoreOffline(selectedProvider)) {
      downloadProgress.textContent = "This YouVersion passage is online-only unless its publisher explicitly permits offline storage. No local copy was created.";
      return;
    }
    if (downloadRunning) return;
    if (!selectedVersionId || !currentChapter || !await resolveApiBase()) {
      status("Connect to the secure translation service, open a chapter and select an authorised translation first.");
      return;
    }
    const bookCode = typeof window.ZurielBibleBookCode === "function"
      ? window.ZurielBibleBookCode(currentChapter.book) : null;
    if (!bookCode) {
      status("The selected Bible book could not be mapped to the API.Bible chapter index.");
      return;
    }
    const provider = selectedProvider;
    const versionId = selectedVersionId;
    const reference = bookCode + "." + currentChapter.chapter;
    const cached = await readCachedChapter(provider, versionId, reference);
    if (cached) {
      downloadProgress.textContent = "The current chapter is already saved for offline reading. To stay within API.Bible's cache guidance, Zuriel keeps only the most recently viewed chapter for this translation.";
      return;
    }
    downloadRunning = true;
    downloadButton.disabled = true;
    downloadButton.textContent = "Saving current chapter…";
    downloadProgress.textContent = "Saving " + currentChapter.book + " " + currentChapter.chapter + " for offline reading…";
    try {
      await loadPassage();
      const saved = await readCachedChapter(provider, versionId, reference);
      if (saved) {
        downloadProgress.textContent = "Saved " + currentChapter.book + " " + currentChapter.chapter +
          " for offline reading. Only this most recently viewed chapter is retained for this API.Bible translation.";
      } else {
        downloadProgress.textContent = "The current chapter could not be saved. Check the publisher attribution and connection, then try again.";
      }
    } finally {
      downloadRunning = false;
      downloadButton.disabled = !selectedVersionId || !currentChapter;
      downloadButton.textContent = "Save current chapter offline";
    }
  }

  function renderPassage(payload, offline) {
    const item = payload && payload.passage;
    if (!item || typeof item.content !== "string" || !item.content.trim()) {
      throw new Error("No passage text was returned for this chapter.");
    }
    const copyright = typeof item.copyright === "string" ? item.copyright.trim() : "";
    const promotional = typeof item.promotional_content === "string" ? item.promotional_content.trim() : "";
    if (!copyright && !promotional) {
      throw new Error("Publisher attribution was not supplied. Zuriel has withheld this passage until its attribution can be verified.");
    }
    if (selectedProvider === "api-bible" && !offline) {
      const fumsToken = payload && payload.meta && typeof payload.meta.fumsToken === "string"
        ? payload.meta.fumsToken.trim() : "";
      if (!fumsToken || typeof window.fums !== "function") {
        throw new Error("API.Bible Fair Use reporting is not ready. Zuriel has withheld this chapter until reporting can be completed.");
      }
      window.fums("trackView", fumsToken);
    }
    const providerName = selectedProvider === "youversion" ? "YouVersion" : selectedProvider === "net-bible" ? "NET Bible" : selectedProvider === "esv" ? "ESV" : "API.Bible";
    const selectedLabel = select.options[select.selectedIndex]
      ? String(select.options[select.selectedIndex].textContent || "").split("—").slice(1).join("—").trim()
      : "";
    passageHeading.textContent = (item.reference || (currentChapter.book + " " + currentChapter.chapter)) +
      " — " + ((payload.version && (payload.version.abbreviation || payload.version.title)) || selectedVersionLabel || selectedLabel || "Selected translation") +
      " (" + providerName + ")";
    passage.textContent = selectedProvider === "net-bible" ? item.content + "\n\n(NET)" : item.content;
    passage.hidden = false;
    const kjvReader = document.getElementById("message");
    const kjvChapterText = kjvReader ? String(kjvReader.innerText || kjvReader.textContent || "").trim() : "";
    kjvText.textContent = kjvChapterText || "Open the same chapter in the KJV Reader to display its text here.";
    selectedHeading.textContent = (item.reference || (currentChapter.book + " " + currentChapter.chapter)) +
      " — " + ((payload.version && (payload.version.abbreviation || payload.version.title)) || selectedVersionLabel || "Selected translation");
    selectedText.textContent = selectedProvider === "net-bible" ? item.content + "\n\n(NET)" : item.content;
    comparison.hidden = false;
    compareColumns.hidden = true;
    compareButton.textContent = "Compare with KJV";
    setAlternateReaderActive(true);
    if (selectedProvider === "net-bible" || selectedProvider === "esv") {
      attribution.replaceChildren();
      attribution.appendChild(document.createTextNode(copyright + " "));
      const link = document.createElement("a");
      link.href = selectedProvider === "net-bible" ? "https://netbible.org" : "https://www.esv.org";
      link.textContent = selectedProvider === "net-bible" ? "NET Bible" : "ESV Bible";
      link.rel = "noopener noreferrer";
      attribution.appendChild(link);
      attribution.appendChild(document.createTextNode(". This passage is online-only and has not been saved for offline reading."));
    } else {
      attribution.textContent = [
        copyright,
        promotional,
        offline
          ? "Offline copy saved on this device. API.Bible content must be refreshed online within 14 days."
          : (selectedProvider === "api-bible"
            ? "This chapter is saved on this device for offline reading; it must be refreshed online within 14 days."
            : "YouVersion publisher text is displayed online only; no offline copy has been saved.")
      ].filter(Boolean).join(" ");
    }
    attribution.hidden = false;
    status(offline
      ? "Showing a saved " + providerName + " chapter offline."
      : (canStoreOffline(selectedProvider)
        ? "Online passage loaded successfully and saved under the API.Bible refresh limit."
        : (selectedProvider === "net-bible" || selectedProvider === "esv")
          ? providerName + " passage loaded successfully. This provider is online-only; no offline copy has been stored."
          : "Online passage loaded successfully. YouVersion text has not been stored offline."));
  }

  async function loadPassage() {
    const apiReady = await resolveApiBase();
    if (!currentChapter) {
      status("Open a Bible chapter first, then choose an online translation.");
      return false;
    }
    const bookCode = typeof window.ZurielBibleBookCode === "function"
      ? window.ZurielBibleBookCode(currentChapter.book)
      : null;
    const validVersionId = selectedProvider === "youversion"
      ? /^\d+$/.test(selectedVersionId)
      : selectedProvider === "net-bible"
        ? selectedVersionId === "net"
        : selectedProvider === "esv"
          ? selectedVersionId === "esv"
          : /^[a-f0-9]{16}-\d{2}$/i.test(selectedVersionId);
    if (!bookCode || !validVersionId) {
      status("Choose a valid authorised translation.");
      return false;
    }
    if ((selectedProvider === "net-bible" || selectedProvider === "esv") && (!Number.isInteger(currentChapter.lastVerse) || currentChapter.lastVerse < 1)) {
      status("Open the full chapter in the Reader first so the selected provider can request its complete verse range.");
      return false;
    }

    const reference = bookCode + "." + currentChapter.chapter;
    if (!apiReady) {
      const saved = await readCachedChapter(selectedProvider, selectedVersionId, reference);
      if (saved) {
        try { renderPassage(saved, true); return true; }
        catch (_) {}
      }
      status("Secure online translation access is not connected. No permitted saved copy is available; your offline KJV remains unchanged.");
      return false;
    }

    const requestId = ++requestSequence;
    if (activeController) activeController.abort();
    activeController = new AbortController();
    loadButton.disabled = true;
    downloadButton.disabled = true;
    passage.hidden = true;
    attribution.hidden = true;
    status("Loading the selected online translation…");

    try {
      const path = selectedProvider === "youversion"
        ? "/api/youversion/bibles/" + encodeURIComponent(selectedVersionId) +
          "/passages/" + reference + "?format=text"
        : selectedProvider === "net-bible"
          ? "/api/net-bible/chapters/" + encodeURIComponent(currentChapter.book) + "/" + currentChapter.chapter + "?lastVerse=" + currentChapter.lastVerse
          : selectedProvider === "esv"
            ? "/api/esv/chapters/" + encodeURIComponent(currentChapter.book) + "/" + currentChapter.chapter + "?lastVerse=" + currentChapter.lastVerse
            : "/api/api-bible/bibles/" + encodeURIComponent(selectedVersionId) +
            "/chapters/" + encodeURIComponent(reference);
      const payload = await requestJson(path, activeController);
      if (requestId !== requestSequence) return false;
      renderPassage(payload, false);
      if (canStoreOffline(selectedProvider)) {
        const saved = await saveCachedChapter(selectedProvider, selectedVersionId, reference, payload);
        if (saved) {
          const versionLabel = select.options[select.selectedIndex]
            ? select.options[select.selectedIndex].textContent
            : (selectedVersionLabel || "API.Bible translation");
          await saveDownloadRecord(selectedProvider, selectedVersionId, versionLabel, 1, 1);
          await refreshOfflineDownloadOptions();
        }
      }
      return true;
    } catch (error) {
      if (error && error.name === "AbortError") return false;
      if (requestId === requestSequence) {
        const saved = await readCachedChapter(selectedProvider, selectedVersionId, reference);
        if (saved) {
          try { renderPassage(saved, true); return true; }
          catch (_) { status(error.message || "The online passage could not be loaded."); }
        } else {
          status(error.message || "The online passage could not be loaded. Your offline KJV is unchanged.");
        }
        // A catalogue entry is not proof of passage permission. Remove the
        // selected version after a failed live passage/attribution check.
        const failedOption = Array.from(select.options).find(option =>
          option.value === selectedVersionId);
        if (failedOption && failedOption.value) failedOption.remove();
        selectedVersionId = "";
        selectedVersionLabel = "";
        loadButton.disabled = true;
        downloadButton.disabled = true;
        status((error.message || "Passage access could not be verified.") +
          " This version has been removed from the available list. Choose another version; the offline KJV remains available.");
      }
      return false;
    } finally {
      if (requestId === requestSequence) {
        loadButton.disabled = !selectedVersionId || !currentChapter;
        downloadButton.hidden = !canStoreOffline(selectedProvider);
        downloadButton.disabled = !selectedVersionId || !canStoreOffline(selectedProvider);
        activeController = null;
      }
    }
  }

  providerSelect.addEventListener("change", function () {
    localEditionSelect.value = "";
    requestSequence++;
    if (activeController) activeController.abort();
    activeController = null;
    const requestedProvider = providerSelect.value;
    selectedProvider = ["youversion", "api-bible", "net-bible", "esv"].includes(requestedProvider)
      ? requestedProvider : "youversion";
    catalogueSequence++;
    versionsLoading = false;
    versionsLoaded = false;
    loadedProvider = "";
    selectedVersionId = "";
    selectedVersionLabel = "";
    select.replaceChildren(node("option", "", "Choose an available translation"));
    select.disabled = true;
    loadButton.disabled = true;
    downloadButton.disabled = true;
    downloadButton.hidden = !canStoreOffline(selectedProvider);
    passage.hidden = true;
    attribution.hidden = true;
    passage.textContent = "";
    comparison.hidden = true;
    compareColumns.hidden = true;
    setAlternateReaderActive(false);
    status("Checking " + (selectedProvider === "youversion" ? "YouVersion" : "API.Bible") +
      " when you open the comparison list. The offline KJV remains available.");
    if (panel.open) loadVersions();
  });

  select.addEventListener("change", function () {
    localEditionSelect.value = "";
    requestSequence++;
    if (activeController) activeController.abort();
    activeController = null;
    selectedVersionId = select.value;
    loadButton.disabled = !selectedVersionId || !currentChapter;
    downloadButton.hidden = !canStoreOffline(selectedProvider);
    downloadButton.disabled = !selectedVersionId || !API_BASE || !canStoreOffline(selectedProvider);
    passage.hidden = true;
    attribution.hidden = true;
    passage.textContent = "";
    comparison.hidden = true;
    compareColumns.hidden = true;
    setAlternateReaderActive(false);
    status(selectedVersionId
      ? "Selected version. Choose Load this chapter when you are ready."
      : "Choose an authorised English Bible version.");
  });

  offlineSelect.addEventListener("change", function () {
    const option = offlineSelect.options[offlineSelect.selectedIndex];
    if (!option || !option.value) return;
    selectedProvider = option.dataset.provider === "api-bible" ? "api-bible" : "youversion";
    providerSelect.value = selectedProvider;
    selectedVersionId = option.dataset.versionId || "";
    selectedVersionLabel = option.dataset.label || option.textContent.split(" · ")[0];
    versionsLoaded = false;
    loadedProvider = "";
    select.hidden = true;
    loadButton.hidden = false;
    downloadButton.hidden = true;
    loadButton.disabled = !selectedVersionId || !currentChapter;
    passage.hidden = true;
    attribution.hidden = true;
    comparison.hidden = true;
    compareColumns.hidden = true;
    setAlternateReaderActive(false);
    status("Offline translation selected. Open a chapter and tap Load this chapter to read the saved copy.");
  });

  loadButton.addEventListener("click", loadPassage);
  downloadButton.addEventListener("click", downloadSelectedTranslation);
  panel.addEventListener("toggle", function () {
    if (!panel.open && activeController) {
      requestSequence++;
      activeController.abort();
      activeController = null;
      return;
    }
    if (panel.open) {
      loadVersions();
      if (currentChapter && versionsLoaded && loadedProvider === selectedProvider) {
        loadButton.disabled = !selectedVersionId;
        downloadButton.hidden = !canStoreOffline(selectedProvider);
        downloadButton.disabled = !selectedVersionId || !canStoreOffline(selectedProvider);
        status("Ready to compare " + currentChapter.book + " " + currentChapter.chapter + ".");
      }
    }
  });

  window.addEventListener("zuriel:chapter-opened", function (event) {
    updateChapter(event.detail);
  });

  window.addEventListener("zuriel:compare-verse", function (event) {
    const detail = event && event.detail ? event.detail : {};
    if (!detail.reference) return;
    panel.open = true;
    const shownInVerseOverlay = window.ZurielVerseOverlay &&
      typeof window.ZurielVerseOverlay.openExternal === "function" &&
      window.ZurielVerseOverlay.openExternal(panel);
    if (!shownInVerseOverlay) panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    status("Checking whether online translation comparison is connected. Your offline KJV remains available.");
    loadVersions().then(function () {
      if (versionsLoaded) {
        status("Choose an authorised translation below. The comparison panel is ready for " +
          detail.reference + ". Load the chapter to compare its wording.");
      }
    });
  });

  window.ZurielTranslations = {
    get configured() { return Boolean(API_BASE); },
    selectVersion: async function (abbreviation) {
      const requested = String(abbreviation || "").trim().toUpperCase();
      const aliases = {
        "GNT": /\b(GNT|GNB|GOOD NEWS TRANSLATION|GOOD NEWS BIBLE)\b/,
        "AMP": /\b(AMP|AMPLIFIED BIBLE)\b/,
        "LB/LT": /\b(LB|LT|TLB|LIVING BIBLE)\b|(?<!NEW )\bLIVING TRANSLATION\b/,
        "TPT": /\b(TPT|PASSION TRANSLATION)\b/,
        "NLT": /\b(NLT|NEW LIVING TRANSLATION)\b/,
        "NET": /\b(NET|NEW ENGLISH TRANSLATION)\b/,
        "NIV": /\b(NIV|NEW INTERNATIONAL VERSION)\b/,
        "ESV": /\b(ESV|ENGLISH STANDARD VERSION)\b/,
        "NASB": /\b(NASB|NEW AMERICAN STANDARD BIBLE)\b/,
        "CSB": /\b(CSB|CHRISTIAN STANDARD BIBLE|HCSB)\b/,
        "NKJV": /\b(NKJV|NEW KING JAMES VERSION)\b/
      };
      panel.hidden = false;
      panel.open = true;
      if (!await resolveApiBase()) {
        status(requested + " cannot load yet because the secure translation service is not connected. No Scripture text has been substituted; the offline KJV remains available.");
        panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
        return false;
      }

      const providers = ["youversion", "api-bible", "net-bible", "esv"];
      const providerFailures = [];
      const passageFailures = [];
      for (const provider of providers) {
        selectedProvider = provider;
        providerSelect.value = provider;
        versionsLoaded = false;
        loadedProvider = "";
        selectedVersionId = "";
        selectedVersionLabel = "";
        select.hidden = false;
        loadButton.hidden = false;
        downloadButton.hidden = false;
        select.disabled = true;
        loadButton.disabled = true;
        downloadButton.disabled = true;

        await loadVersions();
        // The comparison panel's open event may already be loading the same
        // catalogue. Wait for that request instead of treating it as a miss.
        let waitCount = 0;
        while (versionsLoading && waitCount < 100) {
          await new Promise(resolve => setTimeout(resolve, 50));
          waitCount++;
        }
        if (!versionsLoaded || loadedProvider !== provider) {
          providerFailures.push(statusNode.textContent || (provider + " catalogue unavailable"));
          continue;
        }

        const options = Array.from(select.options).filter(option => option.value);
        const exact = options.find(option =>
          String(option.textContent || "").split("—")[0].trim().toUpperCase() === requested
        );
        const alias = aliases[requested];
        const match = exact || (alias
          ? options.find(option => alias.test(String(option.textContent || "").toUpperCase()))
          : null);
        if (!match) {
          providerFailures.push(provider === "youversion"
            ? "YouVersion did not return " + requested + "."
            : provider === "net-bible"
              ? "NET Bible did not return " + requested + "."
              : "API.Bible did not return " + requested + ".");
          continue;
        }

        selectedVersionId = match.value;
        selectedVersionLabel = match.textContent;
        select.value = match.value;
        loadButton.disabled = !currentChapter;
        // Keep publisher-restricted YouVersion passages online-only in every
        // selection path, including the home-screen translation shortcuts.
        downloadButton.hidden = !canStoreOffline(provider);
        downloadButton.disabled = !canStoreOffline(provider);
        status(requested + " is available through " +
          (provider === "youversion" ? "YouVersion" : provider === "net-bible" ? "NET Bible" : provider === "esv" ? "ESV" : "API.Bible") +
          ". " + (currentChapter ? "Loading this chapter…" : "Open a Bible chapter to display it."));
        if (currentChapter && !await loadPassage()) {
          passageFailures.push(provider === "youversion"
            ? "YouVersion listed " + requested + " but could not return a usable passage."
            : provider === "net-bible"
              ? "NET Bible listed " + requested + " but could not return a usable attributed passage."
              : "API.Bible listed " + requested + " but could not return a usable passage with publisher attribution and FUMS.");
          continue;
        }
        panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
        return true;
      }

      status(requested + " was not found in any connected provider's currently available English catalogue. " +
        providerFailures.join(" ") + " " + passageFailures.join(" ") + " The offline KJV remains available.");
      panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
      return false;
    },
    refreshVersions: function () { versionsLoaded = false; loadedProvider = ""; selectedVersionId = ""; apiBasePromise = null; return loadVersions(); }
  };

  if (!API_BASE) {
    select.hidden = true;
    loadButton.hidden = true;
    downloadButton.hidden = true;
    status("Secure online translation access has not been connected yet. Your offline KJV is unchanged.");
  }
  // Migrate older caches to the current publisher limit even before another chapter is opened.
  refreshOfflineDownloadOptions();
})();
