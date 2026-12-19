// One-click questions. `query` is what the requirement builder is set to; `transcripts` are the
// recorded Claude Desktop answers for that question (customer and, where recorded, Sales).

export const QUESTIONS = [
  {
    id: 'q3',
    label: 'Fanless edge system, -20 °C, PoE, 5G',
    text: 'I need a fanless edge system that runs at -20 °C, with PoE and 5G.',
    query: {
      productType: 'Edge System',
      requirements: [
        { field: 'cooling', op: 'eq', value: 'Fanless' },
        { field: 'op_temp_min_c', op: 'lte', value: -20 },
        { field: 'poe', op: 'eq', value: 'Yes' },
        { field: 'cellular', op: 'eq', value: '5G' },
      ],
    },
    transcripts: ['Q3', 'Q3_sales'],
  },
  {
    id: 'q4',
    label: 'Most AI compute within 75 W',
    text: "We're building a humanoid robot and want the most on-device AI compute within a 75 W power budget.",
    query: { requirements: [{ field: 'power_max_w', op: 'lte', value: 75 }], sortBy: 'ai_perf_tops' },
    transcripts: ['Q4'],
  },
  {
    id: 'mem',
    label: 'Modules with 32 GB or more',
    text: 'Which system-on-modules have at least 32 GB of memory, ranked by AI performance?',
    query: { productType: 'System-on-Module', requirements: [{ field: 'memory_gb', op: 'gte', value: 32 }], sortBy: 'ai_perf_tops' },
    transcripts: [],
  },
  {
    id: 'wifi',
    label: 'Edge system with Wi-Fi',
    text: 'Which edge systems have Wi-Fi?',
    query: { productType: 'Edge System', requirements: [{ field: 'wifi_bluetooth', op: 'eq', value: 'Yes' }] },
    transcripts: ['Q7'],
  },
]

export const OTHER_TRANSCRIPTS = ['Q1', 'Q2', 'Q5', 'Q6']
