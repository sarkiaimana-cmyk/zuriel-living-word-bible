(function () {
  "use strict";
  if (window.ZurielInterfaceCorrections) return;

  const css = document.createElement("style");
  css.id = "zurielInterfaceCorrections";
  css.textContent = `
    /* Reading is a page, not a decorative dashboard. */
    #bibleReader {
      background:#fff !important; color:#172b43 !important;
      border:0 !important; border-radius:0 !important; box-shadow:none !important;
      padding:12px 14px !important; margin:0 auto !important;
    }
    #bibleReader h1,#bibleReader h2,#bibleReader h3,
    #bibleReader label,#bibleReader p,#bibleReader li,
    #bibleReader .study-hint { color:#172b43 !important; }
    #message { background:#fff !important; color:#172b43 !important; }
    #message .verse { color:#172b43 !important; background:#fff !important; }
    #message .verse strong { color:#172b43 !important; }
    #readerStatus { color:#34465a !important; }
    #zurielReadingProgress { background:#f1f3f5 !important; }
    #zurielReadingProgress p { color:#34465a !important; }

    /* Book introduction remains available but never occupies the reading page. */
    #zurielIntroduction {
      margin:8px 0 12px !important; padding:10px 12px !important;
      border:1px solid #d8dee7 !important; border-radius:9px !important;
      background:#f7f8fa !important; color:#172b43 !important;
      box-shadow:none !important; line-height:1.5 !important;
    }
    #zurielIntroduction h3,#zurielIntroduction h4,
    #zurielIntroduction p,#zurielIntroduction li,
    #zurielIntroduction summary { color:#172b43 !important; }
    #zurielIntroduction h3 { font-size:16px !important; margin:2px 0 5px !important; }
    #zurielIntroduction .intro-subtitle { display:none !important; }
    #zurielIntroduction > label { display:none !important; }
    #zurielIntroduction select {
      width:auto !important; max-width:100% !important; min-height:36px !important;
      margin:4px 8px 4px 0 !important; padding:6px 9px !important;
      font-size:14px !important;
    }
    #zurielIntroduction > p:not(.intro-subtitle) {
      display:inline-block !important; margin:4px 8px 4px 0 !important;
      font-size:13px !important; line-height:1.35 !important;
    }
    #zurielIntroduction .intro-button {
      display:inline-block !important; width:auto !important;
      min-height:36px !important; margin:4px 0 !important;
      padding:7px 10px !important; font-size:13px !important;
    }
    #zurielIntroduction .intro-subtitle { color:#526174 !important; }
    #zurielIntroduction .intro-button {
      width:auto !important; max-width:100% !important; min-height:40px !important;
      margin:6px 0 0 !important; padding:8px 12px !important;
      border:1px solid #c5ced8 !important; border-radius:8px !important;
      background:#fff !important; color:#172b43 !important;
    }
    #zurielIntroduction .intro-figure { display:none !important; }
    #zurielIntroduction details { border-color:#d8dee7 !important; }
    #zurielIntroduction summary { color:#172b43 !important; }

    /* Study is a focused study workspace; Library is a resource catalogue. */
    #zurielStudyPanel {
      /* A calm blue-ivory workspace keeps Study visibly distinct from the
         intentionally plain white Scripture-reading page. */
      background:#eef2f7 !important; color:#172b43 !important;
      border:1px solid #b99b58 !important; border-radius:16px !important;
      box-shadow:0 6px 20px rgba(16,33,61,.09) !important; padding:14px !important;
    }
    #zurielStudyPanel > p:first-of-type {
      margin:0 0 14px !important;
      color:#526174 !important;
      font-weight:600;
    }
    #zurielStudyPanel h1,#zurielStudyPanel h2,#zurielStudyPanel h3,
    #zurielStudyPanel h4,#zurielStudyPanel p,#zurielStudyPanel li,
    #zurielStudyPanel label,#zurielStudyPanel summary,
    #zurielStudyPanel span { color:#172b43 !important; }
    #zurielStudyPanel > h2 {
      margin:-14px -14px 12px !important;
      padding:15px 14px !important;
      background:#10213d !important;
      color:#f0d99f !important;
      border-bottom:3px solid #b99b58 !important;
      border-radius:14px 14px 0 0 !important;
    }
    #zurielStudyPanel .study-verse,
    #zurielStudyPanel .highlight-tools,
    #zurielStudyPanel #zurielStudySections > details,
    #zurielStudyPanel .study-body,
    #zurielStudyPanel #zurielGenesisStudy {
      background:#f7f8fa !important; color:#172b43 !important;
      border:1px solid #dce2e8 !important; box-shadow:none !important;
    }
    #zurielStudyPanel .study-verse h3,
    #zurielStudyPanel .study-verse p,
    #zurielStudyPanel .highlight-tools h3,
    #zurielStudyPanel .highlight-tools p,
    #zurielStudyPanel .study-body p,
    #zurielStudyPanel .study-body li,
    #zurielStudyPanel #zurielStudySections summary {
      color:#172b43 !important;
    }
    #zurielStudyPanel .study-small { color:#526174 !important; }
    #zurielStudyPanel #zurielStudyLibraryDrawer { background:#f7f8fa !important; border-color:#dce2e8 !important; box-shadow:none !important; }
    #zurielStudyPanel #zurielStudyLibraryDrawer > summary { color:#172b43 !important; }
    #zurielStudyPanel input,
    #zurielStudyPanel textarea,
    #zurielStudyPanel select {
      background:#fff !important; color:#172b43 !important;
      border:1px solid #cbd3dc !important;
    }
    #zurielStudyPanel details,#zurielStudyPanel article,
    #zurielStudyPanel .study-card,#zurielStudyPanel .study-section {
      background:#f7f8fa !important; color:#172b43 !important;
      border:1px solid #dce2e8 !important; box-shadow:none !important;
    }
    #zurielLibrary {
      background:#f7f8fa !important; color:#172b43 !important;
      border:1px solid #dce2e8 !important; border-radius:10px !important;
      box-shadow:none !important; padding:14px !important;
    }
    #zurielLibrary h1,#zurielLibrary h2,#zurielLibrary h3,
    #zurielLibrary h4,#zurielLibrary p,#zurielLibrary li,
    #zurielLibrary label,#zurielLibrary summary { color:#172b43 !important; }
    #zurielLibrary .zrl-intro {
      background:#fff !important; color:#172b43 !important;
      border:1px solid #dce2e8 !important;
    }
    #zurielLibrary .zrl-intro p { color:#34465a !important; }
    #zurielLibrary .library-entry,#zurielLibrary .zlib-study-topic {
      background:#fff !important; color:#172b43 !important;
      border:1px solid #dce2e8 !important; box-shadow:none !important;
    }
    #zurielLibrary .card,
    #zurielLibrary article,
    #zurielLibrary .library-card {
      background:#fff !important; color:#172b43 !important;
      border:1px solid #dce2e8 !important; border-radius:10px !important;
      box-shadow:none !important;
    }
    #zurielLibrary .card h2,#zurielLibrary .card h3,
    #zurielLibrary .card h4,#zurielLibrary .card p,
    #zurielLibrary article p,#zurielLibrary article li {
      color:#172b43 !important;
    }
    #zurielLibrary button {
      color:#172b43;
      border-color:#cbd3dc;
    }

    /* Simple, bright book → chapter → verse picker. */
    #zurielGridNavigator {
      background:#fff !important; color:#172b43 !important;
      padding:calc(8px + env(safe-area-inset-top)) 12px calc(10px + env(safe-area-inset-bottom)) !important;
    }
    #zurielGridNavigator .zgn-title,
    #zurielGridNavigator .zgn-current,
    #zurielGridNavigator .zgn-footer { color:#172b43 !important; }
    #zurielGridNavigator .zgn-header { border-bottom:1px solid #e1e5ea !important; }
    #zurielGridNavigator .zgn-icon {
      color:#172b43 !important; background:#f1f3f5 !important;
      border:1px solid #d8dee7 !important;
    }
    #zurielGridNavigator .zgn-reference {
      background:#fff !important; border:1px solid #cbd3dc !important;
    }
    #zurielGridNavigator .zgn-reference input { color:#172b43 !important; }
    #zurielGridNavigator .zgn-go {
      background:#19324f !important; color:#fff !important;
    }
    #zurielGridNavigator .zgn-tabs { border-color:#dce2e8 !important; }
    #zurielGridNavigator .zgn-tab { color:#526174 !important; }
    #zurielGridNavigator .zgn-tab[aria-selected="true"] {
      color:#172b43 !important; border-bottom-color:#19324f !important;
    }
    #zurielGridNavigator .zgn-search {
      background:#fff !important; color:#172b43 !important;
      border:1px solid #cbd3dc !important;
    }
    #zurielGridNavigator .zgn-grid {
      display:grid !important; grid-template-columns:repeat(5,minmax(0,1fr)) !important;
      gap:8px !important; align-content:start !important; overflow:auto !important;
    }
    #zurielGridNavigator .zgn-choice {
      min-width:0 !important; min-height:48px !important; margin:0 !important;
      padding:8px 4px !important; border:1px solid #d8dee7 !important;
      border-radius:8px !important; background:#f7f8fa !important;
      color:#172b43 !important; font:600 15px Arial,sans-serif !important;
      box-shadow:none !important;
    }
    #zurielGridNavigator .zgn-choice[aria-pressed="true"] {
      background:#e8eef5 !important; border:2px solid #19324f !important;
      color:#10213d !important;
    }
    #zurielGridNavigator .zgn-empty { color:#526174 !important; }
    #zurielGridNavigator .zgn-footer { border-top:1px solid #e1e5ea !important; }

    /* Translation compare and download controls belong in the Reader, visible. */
    #zurielTranslationCompare {
      margin:12px 0 !important; padding:12px !important;
      border:1px solid #d8dee7 !important; border-radius:9px !important;
      background:#f7f8fa !important; color:#172b43 !important;
    }
    #zurielTranslationCompare summary {
      color:#172b43 !important; font-weight:700 !important;
    }
    #zurielTranslationCompare .ztc-note,
    #zurielTranslationCompare .ztc-status,
    #zurielTranslationCompare .ztc-attribution { color:#34465a !important; }
    #zurielTranslationCompare select {
      background:#fff !important; color:#172b43 !important;
      border:1px solid #cbd3dc !important;
    }
    #zurielTranslationCompare button {
      background:#19324f !important; color:#fff !important;
    }
    @media(max-width:480px) {
      #bibleReader { padding:8px 10px !important; }
      #zurielStudyPanel,#zurielLibrary { padding:10px !important; }
      #zurielGridNavigator .zgn-grid { grid-template-columns:repeat(5,minmax(0,1fr)) !important; }
    }

    /* FINAL LIGHT THEME OVERRIDES: eliminate repeated dark surfaces. */
    body, main, #zurielHomeDashboard, #zurielHomeDashboard .home-hero,
    #zurielHomeDashboard .home-card, #zurielHomeDashboard .home-translations-card,
    #zurielHomeDashboard .home-greeting-card, #zurielTopReturnBar,
    #zurielBottomNavigation, #zurielBottomNav, #zurielNavigation,
    #zurielStudyPanel, #zurielVerseActions, #zurielIntroduction,
    #zurielLibrary, #zurielTopicalIndex, #zurielPersonalSpace,
    #zurielSettingsPanel, #zurielReadingPlans, #zurielKingdomLife,
    #zurielDevotional, #zurielGrowthPathways {
      background:#fff !important; background-image:none !important;
      color:#202a35 !important; border-color:#e2e6eb !important;
      box-shadow:none !important;
    }
    #zurielHomeDashboard :is(h1,h2,h3,h4,p,span,strong,em,label,small),
    #zurielTopReturnBar :is(h1,h2,h3,p,span),
    #zurielIntroduction :is(h1,h2,h3,h4,p,li,summary,span),
    #zurielStudyPanel :is(h1,h2,h3,h4,p,li,summary,label,span,strong),
    #zurielLibrary :is(h1,h2,h3,h4,p,li,summary,label,span,strong),
    #zurielPersonalSpace :is(h1,h2,h3,h4,p,li,summary,label,span),
    #zurielSettingsPanel :is(h1,h2,h3,h4,p,li,summary,label,span) {
      color:#202a35 !important; text-shadow:none !important;
    }
    #zurielHomeDashboard .home-brand,#zurielHomeDashboard .home-tagline,
    #zurielHomeDashboard .home-subtitle,#zurielHomeDashboard .home-verse,
    #zurielHomeDashboard .home-reference,#zurielHomeDashboard h2,#zurielTopSection {
      color:#202a35 !important;
    }
    #zurielTopBack,#zurielHomeDashboard .home-button,
    #zurielTranslationCompare button,#zurielStudyPanel button,
    #zurielLibrary button,#zurielBottomNavigation button,#zurielBottomNav button {
      background:#24634a !important; background-image:none !important;
      color:#fff !important; border:1px solid #24634a !important; box-shadow:none !important;
    }
    #zurielVerseActions { background:#fff !important; border:1px solid #dfe4e9 !important; color:#202a35 !important; }
    #zurielVerseActions :is(p,summary,.zuriel-verse-action) { color:#202a35 !important; }
    #zurielVerseActions .zuriel-verse-action { background:#f7f9fa !important; border:1px solid #dfe4e9 !important; }
    #zurielStudyPanel > h2 {
      margin:0 0 12px !important; padding:0 0 10px !important;
      background:#fff !important; color:#202a35 !important;
      border:0 !important; border-bottom:1px solid #e2e6eb !important; border-radius:0 !important;
    }
    #zurielIntroduction { padding:14px !important; background:#fff !important; border:1px solid #e2e6eb !important; border-radius:10px !important; }
    #zurielIntroduction :is(p,li) { color:#263442 !important; font-size:16px !important; line-height:1.75 !important; }
    #zurielIntroduction details { background:#fff !important; border:0 !important; border-bottom:1px solid #e5e9ed !important; border-radius:0 !important; padding:10px 0 !important; }
    #zurielIntroduction summary { color:#202a35 !important; font-weight:700 !important; }

    /* Keep Study visibly distinct from the plain-white Scripture reader
       without returning to the former dark navy panel. */
    #zurielStudyPanel {
      background:#f3f7f3 !important;
      color:#202a35 !important;
      border:1px solid #d6e3d8 !important;
      border-radius:14px !important;
    }
    #zurielStudyPanel > h2 {
      background:#e8f1e9 !important;
      color:#214b36 !important;
      border:0 !important;
      border-bottom:2px solid #c5d9c9 !important;
      border-radius:10px 10px 0 0 !important;
      padding:12px 14px !important;
    }
    #zurielStudyPanel .study-verse,
    #zurielStudyPanel .study-body,
    #zurielStudyPanel .highlight-tools,
    #zurielStudyPanel #zurielStudySections > details {
      background:#fff !important;
      color:#202a35 !important;
      border-color:#dce7de !important;
    }

    /* The home Open Book card keeps a simple two-page reading layout,
       but removes the photographic overlays, navy fills, metallic effects
       and text shadows that made its Scripture hard to read. */
    #zurielHomeDashboard #zurielOpenBookFaithCard {
      background:#fff !important;
      color:#202a35 !important;
      border:1px solid #dfe4e9 !important;
      border-radius:12px !important;
      box-shadow:none !important;
      padding:12px !important;
    }
    #zurielHomeDashboard .zob-landscape {
      min-height:0 !important;
      padding:0 !important;
      border:0 !important;
      border-radius:0 !important;
      background:#fff !important;
      background-image:none !important;
      box-shadow:none !important;
    }
    #zurielHomeDashboard .zob-brandline {
      background:#fff !important;
      color:#24634a !important;
      border:0 !important;
      border-radius:0 !important;
      box-shadow:none !important;
      text-shadow:none !important;
      padding:8px 4px !important;
    }
    #zurielHomeDashboard .zob-brandline:after { content:none !important; }
    #zurielHomeDashboard .zob-brandline em { color:#24634a !important; }
    #zurielHomeDashboard .zob-book {
      min-height:0 !important;
      border:1px solid #dfe4e9 !important;
      border-radius:10px !important;
      background:#fff !important;
      box-shadow:none !important;
      transform:none !important;
    }
    #zurielHomeDashboard .zob-book:before,
    #zurielHomeDashboard .zob-book:after { content:none !important; display:none !important; }
    #zurielHomeDashboard .zob-page {
      min-height:0 !important;
      padding:16px 12px !important;
      background:#fff !important;
      color:#202a35 !important;
      box-shadow:none !important;
    }
    #zurielHomeDashboard .zob-page p,
    #zurielHomeDashboard .zob-scripture-copy,
    #zurielHomeDashboard .zob-declaration-copy,
    #zurielHomeDashboard .zob-affirmation-copy {
      color:#202a35 !important;
      text-shadow:none !important;
      opacity:1 !important;
      line-height:1.6 !important;
    }
    #zurielHomeDashboard .zob-ribbon,
    #zurielHomeDashboard .zob-affirmation-label {
      background:#f1f6f2 !important;
      color:#24634a !important;
      border:1px solid #dfe9e1 !important;
      border-radius:6px !important;
      box-shadow:none !important;
      text-shadow:none !important;
    }
    #zurielHomeDashboard .zob-declaration-ribbon {
      background:#f1f6f2 !important;
      color:#24634a !important;
    }
    #zurielHomeDashboard .zob-footer {
      background:#fff !important;
      color:#24634a !important;
      border:1px solid #dfe4e9 !important;
      border-radius:8px !important;
      box-shadow:none !important;
      text-shadow:none !important;
    }
    #zurielHomeDashboard .zob-footer-tagline,
    #zurielHomeDashboard .zob-footer-flame,
    #zurielHomeDashboard .zob-footer strong { color:#24634a !important; }
    @media(max-width:420px) {
      #zurielHomeDashboard .zob-book { min-height:0 !important; }
      #zurielHomeDashboard .zob-page { min-height:0 !important; padding:13px 8px !important; }
    }

    /* Keep the original photographic wallpaper and selected open-book finish.
       The facing pages are light paper, so use readable ink without flattening
       the card background or removing its page shadows and finish colours. */
    #zurielGloryPreview { color:#263442 !important; border:1px solid #dfe4e9 !important; }
    #zurielGloryPreview :is(.zgs-page-title,.zgs-active-copy,.zgs-left-page p,.zgs-right-page p,.zgs-ref,.zgs-ribbon) {
      color:#263442 !important; text-shadow:none !important; opacity:1 !important; filter:none !important;
    }
    #zurielGloryPreview .zgs-active-copy { font-weight:600 !important; line-height:1.55 !important; overflow-wrap:anywhere !important; word-break:normal !important; }
    #zurielGloryPreview :is(.zgs-page-title,.zgs-ribbon) { color:#24634a !important; letter-spacing:.04em !important; }
    #zurielGloryPreview :is(p,div,span) { max-width:100%; overflow-wrap:anywhere; }
    #zurielGloryPreview [class*="page"] { min-width:0 !important; }
    @media(max-width:480px) {
      #zurielGloryPreview { font-size:14px !important; }
      #zurielGloryPreview .zgs-active-copy { font-size:clamp(14px,3.8vw,18px) !important; }
    }

    /* Final focused workspace treatment: distinguish Study without restoring
       the removed dark/navy visual system. */
    #zurielStudyPanel {
      background:#f3f7f3 !important;
      color:#202a35 !important;
      border:1px solid #dce8de !important;
      border-radius:12px !important;
      box-shadow:none !important;
    }
    #zurielStudyPanel > h2 {
      background:#f3f7f3 !important;
      color:#245b43 !important;
      border-bottom:1px solid #dce8de !important;
    }
    #zurielStudyPanel :is(details,article,.study-card,.study-section,.study-verse,.study-body) {
      background:#fff !important;
      color:#202a35 !important;
      border-color:#e0e7e1 !important;
      box-shadow:none !important;
    }
    #zurielStudyPanel :is(h1,h2,h3,h4,p,li,label,summary,span,strong) {
      color:#202a35 !important;
      text-shadow:none !important;
    }
    #zurielStudyPanel button {
      background:#24634a !important;
      color:#fff !important;
      border-color:#24634a !important;
      box-shadow:none !important;
    }
    #zurielHomeDashboard #zurielOpenBookFaithCard,
    #zurielHomeDashboard .zob-landscape,
    #zurielHomeDashboard .zob-brandline,
    #zurielHomeDashboard .zob-book,
    #zurielHomeDashboard .zob-page,
    #zurielHomeDashboard .zob-footer {
      background:#fff !important;
      background-image:none !important;
      color:#202a35 !important;
      box-shadow:none !important;
      text-shadow:none !important;
    }
    #zurielHomeDashboard .zob-page :is(p,span,strong,em) {
      color:#202a35 !important;
      opacity:1 !important;
      text-shadow:none !important;
      overflow-wrap:anywhere !important;
    }
    #zurielHomeDashboard .zob-book {
      display:grid !important;
      grid-template-columns:minmax(0,1fr) minmax(0,1fr) !important;
      column-gap:1px !important;
      background:#e2e6eb !important;
      border:1px solid #dfe4e9 !important;
    }
    #zurielHomeDashboard .zob-page {
      min-width:0 !important;
      border:0 !important;
      border-radius:0 !important;
    }


    /* Restore the rotating photographic home treatments without changing the
       plain-white Scripture reader or the clean, high-contrast book text. */
    #zurielHomeDashboard .home-identity-hero,
    #zurielHomeDashboard .home-hero {
      background-color:#10213d !important;
      background-image:linear-gradient(100deg,rgba(5,17,35,.82),rgba(8,29,49,.38)),var(--zuriel-home-wallpaper) !important;
      background-size:cover !important;
      background-position:center !important;
      color:#fff9eb !important;
    }
    #zurielHomeDashboard .home-identity-hero :is(h1,h2,h3,p,.identity-title,.identity-verse),
    #zurielHomeDashboard .home-hero :is(h1,h2,h3,p) {
      color:#fff9eb !important;
      text-shadow:0 2px 10px rgba(0,0,0,.32) !important;
    }
    #zurielHomeDashboard .home-growth-highlight,
    #zurielHomeDashboard .home-scripture-card {
      background-color:#18334d !important;
      background-image:linear-gradient(145deg,rgba(8,24,43,.74),rgba(8,38,48,.48)),var(--zuriel-home-wallpaper) !important;
      background-size:cover !important;
      background-position:center !important;
      color:#fff !important;
    }
    #zurielHomeDashboard .home-growth-highlight :is(h2,h3,p,span,strong),
    #zurielHomeDashboard .home-scripture-card :is(h2,h3,p,span,strong) {
      color:#fff !important;
      text-shadow:0 1px 5px rgba(0,0,0,.28) !important;
    }
    /* The open-book keeps its two-page layout, with wallpaper around it and
       softly coloured paper rather than a flattened all-white card. */
    #zurielHomeDashboard .zob-landscape {
      background-color:#24384a !important;
      background-image:linear-gradient(145deg,rgba(7,22,39,.28),rgba(7,22,39,.12)),var(--zuriel-home-wallpaper) !important;
      background-size:cover !important;
      background-position:center !important;
      padding:12px !important;
      border:1px solid rgba(255,255,255,.34) !important;
      border-radius:12px !important;
    }
    #zurielHomeDashboard .zob-book {
      background:#d9d0bc !important;
      border:1px solid rgba(93,76,49,.36) !important;
      border-radius:9px !important;
      overflow:hidden !important;
    }
    #zurielHomeDashboard .zob-page {
      background:linear-gradient(145deg,#fffdf5,#f3ead8) !important;
      color:#263442 !important;
    }
    #zurielHomeDashboard .zob-page:nth-child(2) {
      background:linear-gradient(145deg,#f7f4e9,#e9f0e8) !important;
    }
    #zurielHomeDashboard .zob-page :is(p,span,strong,em) {
      color:#263442 !important;
      text-shadow:none !important;
    }
    #zurielHomeDashboard .zob-brandline,
    #zurielHomeDashboard .zob-footer {
      background:rgba(255,253,245,.94) !important;
      color:#245b43 !important;
    }
    /* Restore each user's selected highlight colour. The earlier white-reader
       reset had greater selector weight and masked these preference styles. */
    #bibleReader #message .verse.zuriel-nav-highlight,
    #bibleReader #message .verse.zuriel-selected-verse,
    #bibleReader #message .verse.zuriel-search-highlight,
    #bibleReader #message .verse.zuriel-highlighted {
      background:color-mix(in srgb,var(--zuriel-highlight,#f2c14e) 30%,#ffffff) !important;
      border-left:4px solid var(--zuriel-highlight,#f2c14e) !important;
      color:inherit !important;
    }


    /* Phone-first book selector: counter earlier legacy !important rules. */
    #zurielGridNavigator .zgn-grid { grid-template-columns:repeat(4,minmax(0,1fr)) !important;gap:7px !important; }
    #zurielGridNavigator .zgn-choice.zgn-book { min-height:53px !important;font-size:13px !important; }
    #zurielGridNavigator .zgn-choice[aria-pressed="true"] { background:#0875ed !important;color:#fff !important;border:2px solid #005ec9 !important; }
    #zurielGridNavigator .zgn-tab[aria-selected="true"] { background:#0875ed !important;color:#fff !important;border:0 !important; }
    /* Selected-verse panel becomes a compact bottom sheet instead of blocking the page. */
    #zurielVerseActions {
      left:8px !important;right:8px !important;bottom:calc(8px + env(safe-area-inset-bottom)) !important;
      top:auto !important;width:auto !important;max-width:none !important;max-height:min(44vh,360px) !important;
      padding:10px !important;gap:6px !important;border-radius:14px !important;
      background:#f8fafc !important;color:#172b43 !important;box-shadow:0 8px 30px #172b4333 !important;
      overflow-y:auto !important;overscroll-behavior:contain !important;
    }
    #zurielVerseActions p { color:#34465a !important;font-size:12px !important; }
    #zurielVerseActions button { width:auto !important;flex:1 1 calc(50% - 6px) !important;min-height:42px !important;padding:8px !important;background:#173d70 !important;color:#fff !important;border:1px solid #173d70 !important; }
    #zurielVerseActions .zuriel-action-group summary { color:#173d70 !important; }
    #zurielVerseActions .zuriel-action-group { background:#fff !important;color:#172b43 !important;border:1px solid #d7e0ec !important;border-radius:10px !important;padding:6px !important; }
    #zurielVerseActions .zuriel-action-group button { flex-basis:calc(50% - 6px) !important; }
    /* Study Space cards must never use dark ink on a dark surface. */
    #zurielPersonalSpace,#zurielPersonalSpace * { text-shadow:none !important; }
    #zurielPersonalSpace :is(h1,h2,h3,h4,p,li,label,summary,span,strong) { color:#172b43 !important; }
    #zurielPersonalSpace :is(article,section,.card,.study-card,.study-section) { background:#fff !important;color:#172b43 !important;border-color:#d9e2ec !important; }
    @media(max-width:420px) { #zurielGridNavigator .zgn-grid { grid-template-columns:repeat(4,minmax(0,1fr)) !important; } }


    /* Mobile search layout: prevent long queries/results from widening the reader. */
    #bibleReader :is(input[type="search"],input[type="text"],textarea,select),
    #zurielStudyPanel :is(input[type="search"],input[type="text"],textarea,select),
    #zurielLibrary :is(input[type="search"],input[type="text"],textarea,select),
    #zurielPersonalSpace :is(input[type="search"],input[type="text"],textarea,select) {
      box-sizing:border-box !important; width:100% !important; max-width:100% !important;
      min-width:0 !important; overflow-wrap:anywhere !important;
    }
    #bibleReader :is(.search-results,.search-result,.result-item,[class*="search-result"]),
    #zurielStudyPanel :is(.search-results,.search-result,.result-item,[class*="search-result"]),
    #zurielLibrary :is(.search-results,.search-result,.result-item,[class*="search-result"]) {
      box-sizing:border-box !important; width:100% !important; max-width:100% !important;
      min-width:0 !important; overflow-wrap:anywhere !important; word-break:normal !important;
    }
    #bibleReader :is(p,li,pre,span),#zurielStudyPanel :is(p,li,pre,span),
    #zurielLibrary :is(p,li,pre,span) { max-width:100%; overflow-wrap:anywhere; }
    @media(max-width:480px) {
      #bibleReader,#zurielStudyPanel,#zurielLibrary { overflow-x:hidden !important; }
      #bibleReader :is(input,textarea,select) { font-size:16px !important; }
    }
  `;
  document.head.appendChild(css);

  function placeTranslationPanel() {
    const reader = document.getElementById("bibleReader");
    const panel = document.getElementById("zurielTranslationCompare");
    if (!reader || !panel) return;
    const launch = document.getElementById("zurielGridLaunch");
    if (launch && launch.parentNode === reader) {
      if (launch.nextElementSibling !== panel) launch.insertAdjacentElement("afterend", panel);
    } else if (panel.parentNode !== reader) {
      reader.insertBefore(panel, reader.firstChild);
    }
    if (!panel.dataset.zurielPanelInitialized) {
      // Keep Scripture visible when a book or chapter opens. Readers can
      // expand translations deliberately without the panel pushing verses
      // below the first screen on a phone.
      panel.open = false;
      panel.dataset.zurielPanelInitialized = "1";
    }
    const summary = panel.querySelector("summary");
    if (summary && summary.textContent !== "Bible translations • Compare • Offline downloads") summary.textContent = "Bible translations • Compare • Offline downloads";
  }

  function compactIntroduction() {
    const panel = document.getElementById("zurielIntroduction");
    if (!panel) return;
    const content = panel.querySelector("div");
    if (!panel.dataset.zurielCompactApplied) {
      if (content) content.hidden = true;
      panel.dataset.zurielCompactApplied = "1";
    }
    const button = panel.querySelector("button.intro-button");
    if (button && !button.dataset.zurielCompactBound) {
      button.dataset.zurielCompactBound = "1";
      button.setAttribute("aria-expanded", "false");
      button.dataset.zurielOriginalLabel = button.textContent.trim();
      button.addEventListener("click", function () {
        const details = panel.querySelector("div");
        if (!details) return;
        details.hidden = !details.hidden;
        const expanded = !details.hidden;
        button.setAttribute("aria-expanded", String(expanded));
        button.textContent = expanded
          ? "Hide Book Introduction"
          : button.dataset.zurielOriginalLabel;
      });
    }
  }

  function apply() {
    placeTranslationPanel();
    compactIntroduction();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", apply, { once:true });
  } else apply();
  const observer = new MutationObserver(apply);
  observer.observe(document.body, { childList:true, subtree:true });
  window.ZurielInterfaceCorrections = Object.freeze({ version:"1.0.0", apply:apply });
})();