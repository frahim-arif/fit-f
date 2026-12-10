// Use: node apply-theme.cjs <path/page.js> <path/Navbar.js>
const fs = require("fs");

const GRADIENT = "linear-gradient(135deg, #3D0A52 0%, #6E1179 55%, #B8127F 100%)";

// Order matters: specific replacements first, generic ones after.
const RULES = [
  // Home wallet card: gradient goes inside CARD_PATTERN (inline style)
  ["transparent 1px 12px)\",", `transparent 1px 12px), ${GRADIENT}",`],
  // Navbar mobile wallet card
  ["rounded-3xl bg-[#0B1437]", "rounded-3xl bg-gradient-to-br from-[#3D0A52] to-[#B8127F]"],

  ["text-[#0B1437]", "text-[#35084A]"],       // main text: deep plum
  ["#0B1437", "#55105F"],                     // buttons, tab bar: purple
  ["rgba(11,20,55", "rgba(85,16,95"],         // shadows
  ["#16225A", "#7A1883"],                     // button hover
  ["#C6F432", "#FFB35C"],                     // lime -> orange
  ["#3A4BD1", "#B8127F"],                     // blue -> magenta
  ["#F3F5FA", "#F7F2FA"],                     // page background: lavender white
  ["#E3E7F1", "#EBDDF1"],                     // borders
  ["#D5DAE8", "#DEC9E7"],
  ["#C6CCE0", "#CBABD9"],
  ["#EEF1FB", "#FBE8F4"],                     // icon background: light pink
  ["#EEF0F6", "#F3E9F6"],                     // dividers
];

const files = process.argv.slice(2);
if (!files.length) {
  console.log("Use: node apply-theme.cjs <page.js> <Navbar.js>");
  process.exit(1);
}

for (const file of files) {
  let code = fs.readFileSync(file, "utf8");
  fs.writeFileSync(file + ".bak", code, { flag: "wx" }); // backup, never overwritten

  for (const [from, to] of RULES) code = code.split(from).join(to);

  fs.writeFileSync(file, code);
  console.log("Updated:", file, "(backup:", file + ".bak)");
}