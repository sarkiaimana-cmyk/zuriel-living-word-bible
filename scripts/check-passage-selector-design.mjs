import fs from "node:fs";
const selector=fs.readFileSync("zuriel-grid-navigation.js","utf8");
function requireMatch(pattern,message){if(!pattern.test(selector))throw new Error(message);}
requireMatch(/ZurielBibleBookShortName\(book\.name\)/,"Book grid must obtain the established abbreviations.");
requireMatch(/buttonFor\(shortName,\s*book\.name,\s*selectedBook === book\.name/,"Book tiles must display the abbreviation, not the full book name.");
requireMatch(/bookButton\.setAttribute\("aria-label",\s*book\.name\)/,"Book tiles must retain full-name accessibility labels.");
requireMatch(/#zurielGridNavigator \.zgn-choice\.zgn-book[\s\S]*?min-height:\s*54px/,"Abbreviated book tiles need phone-friendly touch targets.");
requireMatch(/@media\(max-width:420px\)[\s\S]*?grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/,"Narrow screens must use a four-column abbreviated book grid.");
requireMatch(/#zurielGridNavigator[\s\S]*?background:#f4f7fb;color:#162b47/,"Selector must retain its bright, readable design.");
console.log("Passage selector checks passed: abbreviated book labels, full-name accessibility, touch targets and narrow-phone grid.");
