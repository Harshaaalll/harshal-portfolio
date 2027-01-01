import Demo from './Demo.jsx'

const meta = {
  slug: 'cricket-ai',
  steps: [
    { title: 'Read the match', body: 'A real T20I stops at a fixed point. You see the score, not the date or the result.' },
    { title: 'Lock your guess', body: 'Set India’s win chance with the slider and lock it. It cannot be changed after that.' },
    { title: 'See the model', body: 'Only now does the model’s win chance appear, next to yours.' },
    { title: 'Compare at the end', body: 'After four stops you see the result and who was closer on average.' },
  ],
}

// Written from the project's own notes (docs/changelog.md and docs/decisions.md, 28 Dec 2026). The repo is not public yet.
// Its numbers are listed in src/data/readmeNumbers.js under projectNotes.
const design = {
  headline: 'A win-chance model that is only scored on matches it has never seen',
  intro:
    'Cricket AI gives a win chance after every ball of a T20I or one-day international, men’s and women’s. It is built by an AI engineer who has played cricket professionally, so the ideas it tests come from the game. The app uses play money only.',
  tldr: {
    problem:
      'It is easy to build a sports model that looks clever by accident. If one number from the future slips into the training data, **the score looks great and means nothing**.',
    approach:
      'Collect 9,243 matches, then **always train on earlier years and test on later ones**. Start with a simple model, then test cricket ideas such as form and the whole playing XI. An idea stays only if it helps on matches the model has not seen.',
    impact:
      'On **2,151 unseen matches** from 2025 and 2026, the error (log loss, lower is better) is **0.413**. Using only the scoreboard gives 0.499, and a coin toss 0.693. **For India’s 141 matches alone the gain is not proven yet.**',
  },
  flow: {
    title: 'Match files → checked features → simple model → whole-XI model → score on unseen years → blind replay',
    caption:
      'Public ball-by-ball files become tables. Ratings and player numbers use only what was known before the match; the live score comes from the balls bowled so far. A simple model comes first, player strength is added on top, and both are scored on years they never saw.',
    stages: [
      {
        steps: [
          { id: 'data', title: 'Match files', lines: ['9,243 T20Is and one-day games', 'Cricsheet, public data'] },
          { id: 'features', title: 'Features', core: true, lines: ['Live score, plus ratings', 'known before the match'], note: 'leak check' },
          { id: 'simple', title: 'Simple model', core: true, lines: ['Logistic regression', 'score, balls left, team rating'] },
          { id: 'xi', title: 'Whole-XI model', core: true, lines: ['Adds player strength,', 'form and past record'] },
        ],
      },
      {
        steps: [
          { id: 'baselines', title: 'Simple rivals', lines: ['Coin toss, team rating,', 'scoreboard only'], note: 'must be beaten' },
          { id: 'score', title: 'Honest score', core: true, lines: ['2,151 matches from', 'years it never saw'] },
          { id: 'replay', title: 'Blind replay', lines: ['You guess first,', 'then see the model'] },
        ],
      },
    ],
    footnote: 'A feature or a model stays only if it helps on matches it has not seen.',
  },
  workflow: [
    {
      title: 'Data',
      body: 'Ball-by-ball files for men’s and women’s T20Is and one-day internationals. 8,141 of the 9,243 are full-length games with a winner; rain-hit games are left out of training.',
      tech: ['Python', 'DuckDB'],
    },
    {
      title: 'No peeking',
      body: 'Ratings, form and venue numbers are “as of before the match”. A check scrambles every later result and stops the run if any earlier feature moves.',
      tech: ['leak check'],
    },
    {
      title: 'Models',
      body: 'Logistic regression on the runs still to come, the team ratings and recent momentum. Boosted trees were tried too and did worse, so the simple model stayed.',
      tech: ['NumPy', 'SciPy', 'LightGBM'],
    },
    {
      title: 'Testing cricket ideas',
      body: 'All 512 combinations of nine player ideas were compared on 2021 to 2024, then scored on later years. Whole XI, form, the day’s play and past record against that team stayed.',
      tech: ['walk-forward test'],
    },
  ],
  swimlanes: {
    lanes: ['Data', 'Model', 'Check', 'App'],
    nodes: [
      { id: 'files', lane: 'Data', title: 'Match files', sub: 'ball by ball, public' },
      { id: 'asof', lane: 'Data', title: 'Features', sub: 'no peeking at the future' },
      { id: 'leak', lane: 'Check', title: 'Leak check', sub: 'scramble the future' },
      { id: 'simple', lane: 'Model', title: 'Simple model', sub: 'score, balls left, rating' },
      { id: 'xi', lane: 'Model', title: 'Whole-XI model', sub: 'player strength and form' },
      { id: 'score', lane: 'Check', title: 'Score on unseen years', sub: 'against simple rivals' },
      { id: 'replay', lane: 'App', title: 'Blind replay', sub: 'guess first, then compare' },
    ],
    edges: [
      { from: 'files', to: 'asof' }, { from: 'asof', to: 'leak' }, { from: 'leak', to: 'simple', label: 'pass' },
      { from: 'simple', to: 'xi' }, { from: 'xi', to: 'score' }, { from: 'score', to: 'replay', label: 'win chances' },
    ],
  },
  sequence: [
    { from: 'Replay', to: 'You', label: 'score at a fixed stop' },
    { from: 'You', to: 'Replay', label: 'locked guess' },
    { from: 'Replay', to: 'Saved model output', label: 'win chance at this ball' },
    { from: 'Saved model output', to: 'You', label: 'the model’s number' },
    { from: 'Replay', to: 'You', label: 'result and both average misses' },
  ],
  dataModel: [
    { entity: 'Match', fields: ['teams', 'format', 'date', 'venue', 'toss', 'winner'] },
    { entity: 'Ball', fields: ['match', 'innings', 'runs', 'wicket', 'batter', 'bowler'] },
    { entity: 'PlayerAsOf', fields: ['player', 'match', 'batting strength', 'bowling strength', 'form', 'record against this team'] },
    { entity: 'WinChance', fields: ['match', 'ball', 'win chance', 'years trained on'] },
  ],
  decisions: [
    { title: 'Test on later years only', body: 'A random split lets a model see the same season it is tested on. Here the model that predicts a year has only seen the years before it.' },
    { title: 'Simple beats fancy', body: 'Boosted trees scored 0.443 against 0.430 for the simple model on the same unseen matches, so they were dropped.' },
    { title: 'Drop ideas that do not help', body: 'Batting hand against bowling type, pressure and stage of the innings sound important, but they added nothing to predicting the winner.' },
    { title: 'You guess first', body: 'Seeing the model’s number first would pull your guess towards it, so it stays hidden until you lock yours.' },
  ],
  info: [
    {
      title: 'Error on 2,151 unseen matches (log loss, lower is better)',
      items: [
        { lead: 'Coin toss', text: '0.693' },
        { lead: 'Team rating only', text: '0.593' },
        { lead: 'Scoreboard only', text: '0.499' },
        { lead: 'Simple model', text: '0.430' },
        { lead: 'Whole-XI model', text: '0.413' },
      ],
    },
    {
      title: 'Added since the first version',
      items: [
        { lead: 'Next-over model', text: 'predicts the next over for each bowler. On 30,230 overs from 871 unseen women’s T20Is, its error for a big over (eight runs or more) was 0.5673, against 0.6160 for an average-ball guess, and for a wicket 0.5911 against 0.6039 (log loss). It still expects too few big overs' },
        { lead: 'Match simulator', text: 'plays a women’s T20I out ball by ball. On 803 unseen matches its first-innings total was off by 17.53 runs on average, against 18.95 for a simple guess. It did not beat the whole-XI model on win chance, so that model keeps that job' },
        { lead: 'Interviewer agent', text: 'plain code picks the big moments of a match, an AI model writes one multiple-choice question, and code checks it. In a live match the cricket model’s number stays hidden until the person has answered. So far it has run on one replay only' },
        { lead: 'Idea tester', text: 'a cricket idea in plain words becomes a test card, the card is locked, and matches from 2025 and 2026 decide once. Failed ideas stay in the log' },
        { lead: 'Ideas tested so far', text: 'one held: a bowler who has bowled well today went for 0.30 fewer runs an over, on 947 men’s T20Is. Two ideas about slow days did not have enough data' },
        { lead: 'First live match', text: 'one women’s T20I was followed live at saved moments, with scores read by hand. One match proves nothing, so no score is claimed from it' },
      ],
    },
    {
      title: 'Limits',
      items: [
        { lead: 'India alone', text: 'the error fell from 0.474 to 0.457 on 141 matches, too few to be sure' },
        { lead: 'Not tested against real odds', text: 'nothing here says the model beats a betting market' },
        { lead: 'Left out', text: 'Test matches, rain-hit games and the type of each ball, which no open data has' },
        { lead: 'Code', text: 'not public yet' },
      ],
    },
  ],
  insights: [
    {
      label: 'Key insight',
      text: '**Who is in the team mattered more than who is batting now.** Adding the strength of the whole XI gave the biggest gain. The batter and bowler on at that moment added nothing extra.',
    },
  ],
  demoDiffers:
    'This page replays the model’s saved win chances for three real matches; no model runs in the browser. Your guess, the scoring and the comparison are live. The full app covers 858 India matches and has a play-money mode, which is left out here.',
}

export default { meta, Demo, design }
