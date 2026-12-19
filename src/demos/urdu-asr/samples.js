// Fictional Urdu sample sentences written for this demo, with English glosses.
// `raw` is a PREPARED raw ASR output: hand-written to mimic typical Whisper errors (Arabic letter forms,
// missing hamza, sound-alike letters, split words, a dropped plural). No audio is processed in the browser.
export const CLIPS = [
  {
    id: 'weather',
    title: 'Weather plans',
    gloss: 'Today the weather is very nice. We will go to the park in the evening.',
    ref: 'آج موسم بہت اچھا ہے۔ ہم شام کو پارک جائیں گے۔',
    raw: 'آج م\u064Eوسم بہت اچ\u0647ا ہے ہم شام کو پارک جا\u064Aنگے',
  },
  {
    id: 'market',
    title: 'Trip to the market',
    gloss: 'My brother bought fresh vegetables from the market. Mother made dinner.',
    ref: 'میرے بھائی نے بازار سے تازہ سبزیاں خریدیں۔ امی نے رات کا کھانا بنایا۔',
    raw: 'م\u064Aرے بھای نے بازار سے تازا سبزیاں خریدی امی نے رات کا ک\u0647انا بنایا',
  },
  {
    id: 'school',
    title: 'Morning at school',
    gloss: 'Children go to school early in the morning. The teacher tells them stories.',
    ref: 'بچے صبح سویرے اسکول جاتے ہیں۔ استاد انہیں کہانیاں سناتے ہیں۔',
    raw: 'بچے صبح سوہرے سکول جاتے ہے استاد انھیں کہانی سناتے ہیں',
  },
]
