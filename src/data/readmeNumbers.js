// Numbers read from the projects' own GitHub READMEs on 28 Dec 2026, approved by Harshal as a source (tag: 'README').
// Each README prints only numbers a committed report produced. When a README changes, change this first.
// `node scripts/check-readmes.mjs` compares this list with the live READMEs.
export const readmeNumbers = {
  // github.com/Harshaaalll/regrag (public name: CiteClause), "Results" and "What is here"
  regrag: [
    '53', '58', '4', '62', '14', '1,466', '2,630', '1,212', '282', '809', '620', '189', '31', '5', '1',
    '307', '404', '442', '482', '511', '269', '148', '109', '44', '42', '38', '37',
  ],
  // github.com/Harshaaalll/sanwaad, "Results" and "Run it"
  sanwaad: ['490', '0.93', '0.79', '29'],
  // github.com/Harshaaalll/Voice_Agent_Audit. It publishes no bot quality scores yet.
  'voice-agent-audit': ['17', '13', '717', '330'],
}

// Old write-up numbers the owner has replaced. They may not appear on the site again.
// (Projects in REWRITTEN, systemDesign.test.jsx, drop their whole old write-up.)
export const withdrawnNumbers = {
  sanwaad: ['1.00', '472', '0.89', '19'],
}
