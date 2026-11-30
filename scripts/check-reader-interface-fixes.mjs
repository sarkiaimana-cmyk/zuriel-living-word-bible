import fs from "node:fs";
const css=fs.readFileSync("zuriel-interface-corrections.js","utf8");
const translations=fs.readFileSync("zuriel-translations.js","utf8");
const required=[
["#zurielVerseActions","selected verse sheet CSS"],
["max-height:min(44vh,360px)","compact reader action panel height"],
["bottom:calc(8px + env(safe-area-inset-bottom))","safe-area bottom placement"],
["#zurielPersonalSpace :is(h1,h2,h3,h4,p,li,label,summary,span,strong)","Study Space readable text override"],
["grid-template-columns:repeat(4,minmax(0,1fr)) !important","4-column phone selector override"],\n["#bibleReader :is(input[type=\\\"search\\\"],input[type=\\\"text\\\"],textarea,select)","reader search overflow containment"],\n["overflow-x:hidden !important","mobile reader horizontal overflow containment"]
];
for(const [text,label] of required)if(!css.includes(text))throw new Error("Missing "+label);
if(!translations.includes("importBibleEdition") || !translations.includes("Checking the edition file and all 66 books"))throw new Error("The complete 66-book offline edition installer must be available and validate its import.");
if(!translations.includes("Only this most recently viewed chapter is retained for this API.Bible translation.") || !translations.includes("Save current chapter offline"))throw new Error("The API.Bible chapter-only cache must remain explicitly limited and labelled.");
console.log("Interface corrections verified: compact bottom-sheet verse actions, safe-area handling, selector layout and readable Study Space text; complete-edition import and API.Bible chapter-only cache safeguards verified.");
