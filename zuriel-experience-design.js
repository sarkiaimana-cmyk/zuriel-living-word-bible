/* Zuriel Experience Design — distinct Home, Reader and Study identities.
   The Scripture reader remains a quiet white page; Home and Study use a brighter,
   editorial card language with clear contrast and restrained colour accents. */
(function () {
  "use strict";
  if (document.getElementById("zurielExperienceDesign")) return;
  const style = document.createElement("style");
  style.id = "zurielExperienceDesign";
  style.textContent = `
    :root {
      --z-ex-ink:#17231d;
      --z-ex-muted:#526158;
      --z-ex-line:#e1e8e2;
      --z-ex-green:#176b4b;
      --z-ex-green-soft:#e5f2e9;
      --z-ex-amber:#b56b28;
      --z-ex-amber-soft:#fff1df;
      --z-ex-blue:#315e91;
      --z-ex-blue-soft:#eaf1fa;
    }

    /* Compact top navigation — light, readable and touch-friendly. */
    #zurielTopReturnBar {
      position:sticky !important; top:0 !important; z-index:10000 !important;
      display:flex !important; align-items:center !important; gap:9px !important;
      padding:8px 10px !important; margin:0 0 12px !important;
      background:#fff !important; color:#172b1e !important;
      border:1px solid #e0e8e1 !important; border-bottom:2px solid #176b4b !important;
      box-shadow:0 3px 12px #172b1e10 !important;
    }
    #zurielTopReturnBar #zurielTopBack {
      min-height:42px !important; padding:8px 12px !important;
      border:1px solid #176b4b !important; border-radius:10px !important;
      background:#176b4b !important; color:#fff !important;
    }
    #zurielTopReturnBar #zurielTopSection {
      color:#172b1e !important; font-weight:800 !important;
    }
    #zurielHomeDashboard .home-greeting-card {
      padding:15px 16px !important; border:1px solid #e1e8e2 !important;
      border-radius:15px !important; background:#fff !important;
      color:#17231d !important;
    }
    #zurielHomeDashboard .home-greeting-card h2 { color:#172b1e !important; }
    #zurielHomeDashboard .home-greeting-card p { color:#526158 !important; }

    /* HOME — an uplifting editorial dashboard, visually distinct from reading. */
    #zurielHomeDashboard {
      max-width:980px !important;
      margin:0 auto !important;
      padding:12px 12px 28px !important;
      background:#f5f8f5 !important;
      color:var(--z-ex-ink) !important;
      border-radius:22px 22px 0 0;
    }
    #zurielHomeDashboard .home-greeting-card {
      padding:17px 18px !important;
      margin:0 0 12px !important;
      border:1px solid #e4eae4 !important;
      border-radius:17px !important;
      background:#fff !important;
      color:var(--z-ex-ink) !important;
    }
    #zurielHomeDashboard .home-greeting-card h2 {
      margin:0 0 5px !important;
      color:var(--z-ex-ink) !important;
      font:800 21px/1.2 Arial,sans-serif !important;
      letter-spacing:-.5px;
    }
    #zurielHomeDashboard .home-greeting-card p { color:var(--z-ex-muted) !important; }
    #zurielHomeDashboard .home-identity-hero {
      position:relative;
      overflow:hidden;
      padding:23px 20px !important;
      border:1px solid #d5e6d9 !important;
      border-radius:21px !important;
      background:linear-gradient(128deg,#e4f3e8 0%,#f7f5e9 62%,#fff0df 100%) !important;
      color:var(--z-ex-ink) !important;
      box-shadow:0 8px 24px #1b513018 !important;
    }
    #zurielHomeDashboard .home-identity-hero::after {
      content:"✦";
      position:absolute;
      top:9px;right:17px;
      color:#c18a43;
      font:400 62px/1 Georgia,serif;
      opacity:.2;
      pointer-events:none;
    }
    #zurielHomeDashboard .home-identity-hero .home-eyebrow,
    #zurielHomeDashboard .home-identity-hero .identity-kicker {
      color:#286447 !important;
      font:800 11px/1.4 Arial,sans-serif !important;
      letter-spacing:1.5px;
    }
    #zurielHomeDashboard .home-identity-hero .identity-title {
      max-width:100%;
      color:#14271c !important;
      font:800 clamp(29px,7vw,42px)/1.08 Georgia,serif !important;
      letter-spacing:-1px;
      overflow-wrap:anywhere;
    }
    #zurielHomeDashboard .home-identity-hero .identity-verse {
      max-width:740px;
      color:#263a2d !important;
      font:17px/1.7 Georgia,serif !important;
    }
    #zurielHomeDashboard .home-identity-hero .identity-reference,
    #zurielHomeDashboard .home-identity-hero .home-tagline {
      color:#315d43 !important;
      font-weight:800 !important;
    }
    #zurielHomeDashboard .home-card,
    #zurielHomeDashboard .home-translations-card,
    #zurielHomeDashboard .home-continue-card,
    #zurielHomeDashboard .home-daily-scriptures {
      margin:12px 0 !important;
      padding:16px !important;
      border:1px solid var(--z-ex-line) !important;
      border-radius:17px !important;
      background:#fff !important;
      color:var(--z-ex-ink) !important;
      box-shadow:0 5px 18px #203d2910 !important;
    }
    #zurielHomeDashboard .home-card h2,
    #zurielHomeDashboard .home-translations-card h2,
    #zurielHomeDashboard .home-daily-scriptures h2 {
      color:var(--z-ex-ink) !important;
      font:800 18px/1.3 Arial,sans-serif !important;
      letter-spacing:-.3px;
    }
    #zurielHomeDashboard .home-section-note,
    #zurielHomeDashboard .home-subtitle { color:var(--z-ex-muted) !important; }
    #zurielHomeDashboard .home-button {
      min-height:43px !important;
      border:1px solid var(--z-ex-green) !important;
      border-radius:11px !important;
      background:var(--z-ex-green) !important;
      color:#fff !important;
      font:700 13px/1.3 Arial,sans-serif !important;
      box-shadow:none !important;
    }
    #zurielHomeDashboard .home-button.home-secondary,
    #zurielHomeDashboard .identity-next {
      background:#fff !important;
      color:var(--z-ex-green) !important;
      border-color:#b9d2c1 !important;
    }
    #zurielHomeDashboard .home-scripture-card {
      background:linear-gradient(140deg,#f0f5fc,#fff) !important;
      border-color:#dce6f2 !important;
      color:var(--z-ex-ink) !important;
    }
    #zurielHomeDashboard .home-scripture-card h2,
    #zurielHomeDashboard .home-scripture-card .home-reference { color:#244e7b !important; }
    #zurielHomeDashboard .home-scripture-card .home-verse {
      color:#1d2e40 !important;
      font:18px/1.7 Georgia,serif !important;
    }
    #zurielHomeDashboard .home-daily-scripture {
      margin:9px 0 !important;
      padding:12px !important;
      border:1px solid #e5eae6 !important;
      border-radius:13px !important;
      background:#fbfdfb !important;
    }
    #zurielHomeDashboard .home-daily-scripture-text { color:#25372b !important; font:15px/1.65 Georgia,serif !important; }
    #zurielHomeDashboard .home-daily-scripture-reference { color:var(--z-ex-green) !important; font-weight:800 !important; }

    /* STUDY — a tactile research workspace, not another Scripture reading page. */
    #zurielPersonalSpace {
      max-width:960px !important;
      margin:0 auto !important;
      padding:12px 10px 30px !important;
      border-radius:20px 20px 0 0;
      background:#f4f7f4 !important;
      color:var(--z-ex-ink) !important;
      font-family:Arial,sans-serif !important;
    }
    #zurielPersonalSpace .zps-hero {
      padding:22px 18px !important;
      border:1px solid #d6e6da !important;
      border-radius:19px !important;
      background:linear-gradient(125deg,#e1f1e6,#f5f2e6 70%,#ffefdf) !important;
      color:var(--z-ex-ink) !important;
      box-shadow:0 7px 22px #21432c12 !important;
    }
    #zurielPersonalSpace .zps-hero h1 {
      color:#172b1e !important;
      font:800 26px/1.15 Georgia,serif !important;
      letter-spacing:-.5px;
    }
    #zurielPersonalSpace .zps-hero p { color:#43594a !important; }
    #zurielPersonalSpace .zps-tabs {
      grid-template-columns:repeat(3,minmax(0,1fr)) !important;
      gap:8px !important;
      margin:13px 0 !important;
    }
    #zurielPersonalSpace .zps-tab {
      min-height:47px !important;
      border:1px solid #dce5dd !important;
      border-radius:12px !important;
      background:#fff !important;
      color:#31483a !important;
      font-weight:700 !important;
    }
    #zurielPersonalSpace .zps-tab[aria-pressed="true"] {
      background:#176b4b !important;
      border-color:#176b4b !important;
      color:#fff !important;
      box-shadow:0 4px 12px #176b4b22 !important;
    }
    #zurielPersonalSpace .zps-panel {
      padding:17px !important;
      border:1px solid #e0e7e1 !important;
      border-radius:17px !important;
      background:#fff !important;
      box-shadow:0 6px 20px #203d290c !important;
    }
    #zurielPersonalSpace .zps-heading,
    #zurielPersonalSpace .zps-subheading { color:#172b1e !important; }
    #zurielPersonalSpace .zps-copy,
    #zurielPersonalSpace .zps-empty,
    #zurielPersonalSpace .zps-footnote { color:#526158 !important; }
    #zurielPersonalSpace .zps-form input,
    #zurielPersonalSpace .zps-form textarea {
      border:1px solid #d5dfd7 !important;
      border-radius:11px !important;
      background:#fbfdfb !important;
      color:#17231d !important;
      padding:13px !important;
    }
    #zurielPersonalSpace .zps-save {
      border:1px solid #176b4b !important;
      border-radius:11px !important;
      background:#176b4b !important;
      color:#fff !important;
    }
    #zurielPersonalSpace .zps-entry {
      padding:13px !important;
      margin:9px 0 !important;
      border:1px solid #e5ebe5 !important;
      border-radius:13px !important;
      background:#fbfdfb !important;
    }
    #zurielPersonalSpace .zps-entry h3 { color:#1c3525 !important; }
    #zurielPersonalSpace .zps-stat {
      background:#f0f6f1 !important;
      border:1px solid #dce8de !important;
      border-radius:13px !important;
    }
    #zurielPersonalSpace .zps-stat strong { color:#176b4b !important; }
    #zurielPersonalSpace .zps-current {
      background:#fff4e6 !important;
      color:#573b1f !important;
      border:1px solid #f0dfc9;
    }

    /* Reader remains deliberately plain and uninterrupted. Study panels become
       structured light cards, with dark text and no navy-on-navy overlays. */
    #zurielStudyPanel, #zurielStudyCentre, #zurielStudyCenter {
      background:#f7faf7 !important;
      color:#17231d !important;
      border:1px solid #e0e8e1 !important;
      border-radius:16px !important;
      box-shadow:none !important;
    }
    #zurielStudyPanel h2, #zurielStudyPanel h3,
    #zurielStudyCentre h2, #zurielStudyCentre h3,
    #zurielStudyCenter h2, #zurielStudyCenter h3 {
      color:#172b1e !important;
    }
    #zurielStudyPanel p, #zurielStudyCentre p, #zurielStudyCenter p,
    #zurielStudyPanel li, #zurielStudyCentre li, #zurielStudyCenter li {
      color:#34463a !important;
    }
    #zurielSettingsPanel {
      background:#f7faf7 !important;
      color:#17231d !important;
      border:1px solid #e0e8e1 !important;
      border-radius:18px !important;
      box-shadow:none !important;
    }
    #zurielSettingsPanel h2, #zurielSettingsPanel h3,
    #zurielSettingsPanel label, #zurielSettingsPanel p { color:#17231d !important; }
    #zurielSettingsPanel .settings-group {
      background:#fff !important;
      border:1px solid #e2e8e2 !important;
    }
    #zurielSettingsPanel .settings-intro,
    #zurielSettingsPanel .settings-footnote { color:#526158 !important; }
    #zurielSettingsPanel button,
    #zurielSettingsPanel select {
      border:1px solid #d5dfd7 !important;
      background:#fff !important;
      color:#17231d !important;
      box-shadow:none !important;
    }
    #zurielSettingsPanel button[aria-pressed="true"] {
      background:#e5f2e9 !important;
      border:2px solid #176b4b !important;
      color:#164a34 !important;
    }
    @media(max-width:420px) {
      #zurielPersonalSpace .zps-tabs { grid-template-columns:repeat(2,minmax(0,1fr)) !important; }
      #zurielHomeDashboard { padding-left:8px !important; padding-right:8px !important; }
      #zurielHomeDashboard .home-identity-hero { padding:19px 14px !important; }
    }
  `;
  document.head.appendChild(style);
  document.documentElement.dataset.zurielExperience = "modern-light-study";
})();
