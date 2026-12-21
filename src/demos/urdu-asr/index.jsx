import UrduDemo from './UrduDemo.jsx'

const meta = {
  slug: 'urdu-asr',
  steps: [
    { title: 'Pick a clip', body: 'Choose one of three fictional Urdu sentences. Each comes with a prepared raw ASR transcript.' },
    { title: 'Raw transcript', body: 'Read the raw output: Arabic letter forms, missing hamza, sound-alike letters and split words.' },
    { title: 'Correct', body: 'Watch normalisation, character fixes and dictionary correction run in order. Switch stages off to compare.' },
    { title: 'Measure WER', body: 'See the word-level diff against the reference and the word error rate before and after, computed live.' },
  ],
}

const design = {
  headline: 'Acoustic + linguistic two-pass: Whisper hears, IndicBERT reads',
  intro:
    'A BITS Pilani Hyderabad project on automatic speech recognition for Urdu, a low-resource language without enough labelled audio to train a model from scratch. Whisper transcribes zero-shot, and a two-stage post-processing pipeline, ending in IndicBERT masked-language-model correction, fixes the words that do not fit their context.',
  tldr: {
    problem:
      'Speech recognition for English is excellent. For low-resource languages like **Urdu** it is poor, and there is not enough labelled data to train a new model from scratch. We needed a working Urdu transcriber without millions of labelled hours.',
    approach:
      "Use Whisper **zero-shot** for the acoustic part, then fix its mistakes with a **second model that understands the Urdu language**. IndicBERT acts as a spell-checker over the transcript, replacing sound-alike words that do not fit the context.",
    impact:
      "**14% word error rate** on zero-shot Urdu, with IndicBERT correcting Whisper's output. The pipeline works on noisy real-world recordings thanks to the audio clean-up stage. The design carries over: swap IndicBERT for any masked language model and it works for other languages.",
  },
  flow: {
    title: 'Specialist-models architecture: Whisper hears, IndicBERT reads',
    caption:
      'Instead of one giant model trying to do everything, two specialists each do what they are best at: Whisper handles audio, IndicBERT handles language. Together they beat either one alone.',
    stages: [
      {
        label: 'Phase 1 · Audio conditioning',
        steps: [
          { id: 'raw', title: 'Raw Audio', lines: ['Variable format / quality'] },
          { id: 'pydub', title: 'pydub Pipeline', core: true, lines: ['Mono · -20dBFS norm', 'silence trim · 16kHz'] },
          { id: 'denoise', title: 'Denoise', lines: ['Spectral subtraction', '~ -10dB noise floor'] },
        ],
      },
      {
        label: 'Phase 2 · Acoustic model (hear)',
        steps: [
          { id: 'whisper', title: 'Whisper (small)', core: true, lines: ['Zero-shot Urdu', 'Language biasing token'] },
          { id: 'rawtx', title: 'Raw Transcript', lines: ['Has phonetic substitutions'], note: 'e.g. a similar-sounding wrong word' },
        ],
      },
      {
        label: 'Phase 3 · Linguistic correction (read)',
        steps: [
          { id: 'each', title: 'For each token...', lines: ['Mask the word', 'Show context to IndicBERT', 'Get probability of word'], note: '"Is this word likely here?"' },
          { id: 'mlm', title: 'IndicBERT MLM', core: true, lines: ['Pre-trained on Indian languages', 'Predicts P(word | context)', 'Threshold: 0.4'], note: 'below → suggest replacement' },
          { id: 'check', title: 'P < 0.4 ?', lines: ['replace token'] },
          { id: 'final', title: 'Final Transcription', core: true, lines: ['WER tracked vs reference', 'WER 14%'] },
        ],
      },
    ],
    links: [{ from: 'check', to: 'each', label: 'iterate over every token in the transcript' }],
  },
  workflow: [
    {
      title: 'Standardise the audio',
      body: "Convert to mono (Whisper expects mono), normalise to -20dBFS so loudness is the same across recordings, trim leading and trailing silence, and resample to 16kHz, Whisper's training rate.",
      tech: ['pydub', 'ffmpeg backend'],
    },
    {
      title: 'Subtract background noise',
      body: 'noisereduce estimates the noise floor from silent parts and subtracts it from the speech spectrum: about -10dB of noise removed without distorting the voice.',
      tech: ['librosa', 'noisereduce'],
    },
    {
      title: 'Transcribe with Whisper',
      body: 'Whisper (small) runs zero-shot with a language token that forces Urdu output. The result has the right number of words but plausible-sounding errors: close in sound, wrong in meaning.',
      tech: ['openai/whisper-small'],
    },
    {
      title: 'Mask each token',
      body: 'Each word in the transcript is hidden (replaced with [MASK]) and IndicBERT scores how likely the original word is, given the words around it.',
      tech: ['HuggingFace fill-mask'],
    },
    {
      title: 'Threshold & replace',
      body: "If IndicBERT's probability for the original word is below 0.4, the word probably does not fit, so it is replaced with IndicBERT's most likely alternative.",
      tech: ['argmax over vocab'],
    },
    {
      title: 'Measure WER',
      body: 'Word error rate is computed against gold-standard transcripts. The two-stage pipeline reaches a 14% word error rate, a usable level for a low-resource language.',
      tech: ['jiwer', 'WER metric'],
    },
  ],
  swimlanes: {
    lanes: ['Audio conditioning', 'Acoustic model', 'Linguistic correction', 'Evaluation'],
    nodes: [
      { id: 'raw', lane: 'Audio conditioning', title: 'Raw audio', sub: 'Mixed formats and quality' },
      { id: 'pydub', lane: 'Audio conditioning', title: 'pydub pipeline', sub: 'Mono, loudness normalisation, silence trim, resample' },
      { id: 'denoise', lane: 'Audio conditioning', title: 'Denoise', sub: 'Spectral subtraction (noisereduce)' },
      { id: 'whisper', lane: 'Acoustic model', title: 'Whisper (small)', sub: 'Zero-shot, Urdu language token' },
      { id: 'rawtx', lane: 'Acoustic model', title: 'Raw transcript', sub: 'Phonetically close, sometimes wrong' },
      { id: 'mask', lane: 'Linguistic correction', title: 'Mask each token', sub: 'Hide one word at a time' },
      { id: 'mlm', lane: 'Linguistic correction', title: 'IndicBERT MLM', sub: 'P(word | context)' },
      { id: 'replace', lane: 'Linguistic correction', title: 'Threshold and replace', sub: 'Low-probability word → best alternative' },
      { id: 'wer', lane: 'Evaluation', title: 'WER vs reference', sub: 'jiwer' },
    ],
    edges: [
      { from: 'raw', to: 'pydub' },
      { from: 'pydub', to: 'denoise' },
      { from: 'denoise', to: 'whisper', label: 'clean mono audio' },
      { from: 'whisper', to: 'rawtx' },
      { from: 'rawtx', to: 'mask', label: 'tokens' },
      { from: 'mask', to: 'mlm' },
      { from: 'mlm', to: 'replace', label: 'probabilities' },
      { from: 'replace', to: 'wer', label: 'final transcript' },
    ],
  },
  sequence: [
    { from: 'Pipeline', to: 'pydub', label: 'standardise audio' },
    { from: 'pydub', to: 'Pipeline', label: 'mono, normalised, trimmed' },
    { from: 'Pipeline', to: 'Whisper', label: 'transcribe (language = Urdu)' },
    { from: 'Whisper', to: 'Pipeline', label: 'raw transcript' },
    { from: 'Pipeline', to: 'IndicBERT', label: 'sentence with one word masked' },
    { from: 'IndicBERT', to: 'Pipeline', label: 'probability of the original word + alternatives' },
    { from: 'Pipeline', to: 'Pipeline', label: 'replace if below threshold, repeat per token' },
    { from: 'Pipeline', to: 'jiwer', label: 'final vs gold transcript' },
    { from: 'jiwer', to: 'Pipeline', label: 'WER' },
  ],
  dataModel: [
    { entity: 'Clip', fields: ['audio file', 'gold transcript'] },
    { entity: 'ConditionedAudio', fields: ['mono waveform', 'sample rate', 'noise profile'] },
    { entity: 'Transcript', fields: ['raw text', 'tokens', 'per-token MLM probability', 'corrected text'] },
    { entity: 'Evaluation', fields: ['substitutions', 'deletions', 'insertions', 'WER'] },
  ],
  decisions: [
    {
      title: 'Two specialist models',
      body: 'Rather than fine-tune one model on scarce Urdu data, Whisper handles the audio and IndicBERT handles the language. Their mistakes are different, so the second catches the first.',
    },
    { title: 'Swappable corrector', body: 'The correction stage only needs a masked language model, so the design carries over to other low-resource languages.' },
  ],
  info: [
    {
      title: 'Audio preprocessing rationale',
      items: [
        { lead: 'Mono conversion', text: 'Whisper expects mono. Stereo creates phase issues that confuse the model.' },
        { lead: '-20dBFS normalisation', text: 'Makes loudness the same across microphones and rooms.' },
        { lead: 'Silence trimming', text: 'Removes leading and trailing silence that adds nothing but inflates the error rate.' },
        { lead: '16kHz resampling', text: 'Whisper was trained on 16kHz audio. A different sample rate degrades quality.' },
        { lead: 'Spectral subtraction', text: 'Estimates the noise floor in silence and subtracts it from speech: about -10dB.' },
      ],
    },
    {
      title: 'Why IndicBERT as the corrector?',
      items: [
        { text: 'Whisper makes phonetically plausible errors, such as writing a similar-sounding word.' },
        { lead: 'MLM (Masked Language Model)', text: 'IndicBERT is pre-trained to predict hidden (masked) tokens from their context.' },
        { text: 'For each transcribed word it checks: given the words around it, is this the most likely word?' },
        { text: 'If confidence in the transcribed word is below 0.4, it is replaced with the most likely alternative.' },
        { text: 'IndicBERT is trained on Indian languages, so it understands Urdu context better than generic models.' },
      ],
    },
  ],
  insights: [
    {
      label: 'Key learning',
      text: 'The two-stage design, ASR first and then masked-LM correction, is stronger than trying to build a perfect ASR model. **Whisper handles the acoustic modelling, IndicBERT handles linguistic correction.** Each model does what it is best at: Whisper turns audio into text, and IndicBERT decides whether a word makes sense in context. Combining specialist models often beats one general model trying to do everything.',
    },
  ],
  demoDiffers:
    'The browser demo does not run Whisper or IndicBERT. Raw transcripts are prepared to mimic typical Whisper errors, and the correction step is a dictionary and rule stand-in for the IndicBERT masked-LM step; normalisation, the diff and the WER are computed live.',
}

export default { meta, Demo: UrduDemo, design }
