// Numbers read from the projects' own GitHub READMEs on 28 Dec 2026 (Voice Agent Audit: 1 Jan 2027), approved by Harshal as a source (tag: 'README').
// Each README prints only numbers a committed report produced. When a README changes, change this first.
// `node scripts/check-readmes.mjs` compares this list with the live READMEs.
export const readmeNumbers = {
  // github.com/Harshaaalll/regrag (public name: CiteClause), "Results" and "What is here"
  regrag: [
    '53', '58', '4', '62', '14', '1,466', '2,630', '1,212', '282', '809', '620', '189', '31', '5', '1',
    '307', '404', '442', '482', '511', '269', '148', '109', '44', '42', '38', '37',
  ],
  // github.com/Harshaaalll/sanwaad: README "Results", and the detail in its GUIDE.md
  sanwaad: ['1,200', '1,440', '1,080', '45%', '92%', '13%', '55%', '50%', '0.93', '0.79', '29', '23'],
  // github.com/Harshaaalll/Voice_Agent_Audit, "What it found in a real AI bot", "How it is tested", "Limits"
  'voice-agent-audit': ['17', '13', '6', '10', '11', '12', '22', '40', '8.2', '100', '23', '39', '3.5', '1,057', '1,490', '20', '18', '9', '5', '8', '0', '1,008', '895', '817', '51', '16', '80'],
}

// Numbers from a project repo that is not public yet, read from its own notes (tag: 'PROJECT-NOTES').
// check-readmes.mjs cannot check these. Once the repo is public, move them to readmeNumbers.
export const projectNotes = {
  // cricket-edge, docs/changelog.md and docs/decisions.md, 28 Dec 2026 (commit 547a448)
  'cricket-ai': [
    '9,243', '8,141', '2,151', '141', '512', '858', '2021', '2024', '2025', '2026',
    '0.693', '0.593', '0.499', '0.443', '0.430', '0.413', '0.474', '0.457',
    // docs/changelog.md, versions 4 to 9, 31 Dec 2026 (commit 67b70a4)
    '30,230', '871', '0.6160', '0.5673', '0.6039', '0.5911', '803', '17.53', '18.95', '0.30', '947',
  ],
}

// The last commit of each project that this site was brought in line with.
// check-readmes.mjs lists everything newer. Move a value forward only after the site has been updated.
export const readmeSynced = {
  regrag: 'ad7c786',
  sanwaad: '9851c23',
  'voice-agent-audit': '95f569a',
}

// Old write-up numbers the owner has replaced. They may not appear on the site again.
// (Projects in REWRITTEN, systemDesign.test.jsx, drop their whole old write-up.)
export const withdrawnNumbers = {
  sanwaad: ['1.00', '472', '490', '0.89', '19'],
}
