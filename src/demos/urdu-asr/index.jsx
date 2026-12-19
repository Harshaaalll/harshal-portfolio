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
  headline: 'Whisper hears, IndicBERT reads: a two-pass Urdu transcriber',
  intro:
    'A BITS Pilani Hyderabad project on speech recognition for Urdu, a low-resource language without enough labelled audio to train a model from scratch. Whisper was used zero-shot for the acoustic pass, and a masked language model trained on Indian languages corrected the words that did not fit their context.',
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
    { title: 'Two specialist models', body: 'Rather than fine-tune one model on scarce Urdu data, Whisper handles the audio and IndicBERT handles the language; their mistakes are different, so the second catches the first.' },
    { title: 'Condition the audio first', body: 'Mono conversion, loudness normalisation, silence trimming and resampling to Whisper\'s training rate remove variation that inflates errors before the model sees the audio.' },
    { title: 'Masked-LM as a spell-checker', body: 'Whisper\'s errors are usually phonetically plausible but wrong in context, which is exactly what a masked language model can score.' },
    { title: 'Swappable corrector', body: 'The correction stage only needs a masked language model, so the design carries over to other low-resource languages.' },
  ],
  demoDiffers:
    'The browser demo does not run Whisper or IndicBERT. Raw transcripts are prepared to mimic typical Whisper errors, and the correction step is a dictionary and rule stand-in for the IndicBERT masked-LM step; normalisation, the diff and the WER are computed live.',
}

export default { meta, Demo: UrduDemo, design }
