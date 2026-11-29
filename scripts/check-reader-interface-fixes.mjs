import fs from "node:fs";
const css=fs.readFileSync("zuriel-interface-corrections.js","utf8");
const translations=fs.readFileSync("zuriel-translations.js","utf8");
const required=[
["#zurielVerseActions","selected verse sheet CSS"],
["max-height:min(44vh,360px)","compact reader action panel height"],
["bottom:calc(8px + env(safe-area-inset-bottom))","safe-area bottom placement"],
["#zurielPersonalSpace :is(h1,h2,h3,h4,p,li,label,summary,span,strong)","Study Space readable text override"],
["grid-template-columns:repeat(4,minmax(0,1fr)) !important","4-column phone selector override"]
];
for(const [text,label] of required)if(!css.includes(text))throw new Error("Missing "+label);
if(!translations.includes("does not yet support downloading an entire 66-book edition"))throw new Error("Whole-Bible offline-download limitation must be clearly disclosed.");
if(!translations.includes("current save action is chapter-only and only for the API.Bible provider"))throw new Error("API.Bible chapter-only storage limitation must be disclosed.");
console.log("Interface corrections verified: compact bottom-sheet verse actions, safe-area handling, selector layout and readable Study Space text; offline download limitations disclosed.");
