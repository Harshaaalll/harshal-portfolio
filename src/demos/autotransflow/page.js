// A fictional one-page bank notice, as positioned blocks on a page of PAGE.w x PAGE.h units.
// Box positions are the "detected layout" for this demo. Hindi, Tamil and Bengali texts are
// prepared translations written for this demo.

export const PAGE = { w: 600, h: 800 }

export const LANGS = [
  { id: 'en', label: 'English', note: 'Source' },
  { id: 'hi', label: 'Hindi', note: 'हिन्दी' },
  { id: 'ta', label: 'Tamil', note: 'தமிழ்' },
  { id: 'bn', label: 'Bengali', note: 'বাংলা' },
]

const T = (en, hi, ta, bn) => ({ en, hi, ta, bn })
const NO_MIN = T('No minimum balance', 'कोई न्यूनतम शेष राशि नहीं', 'குறைந்தபட்ச இருப்பு தேவையில்லை', 'ন্যূনতম ব্যালান্সের প্রয়োজন নেই')
const AVG = T('Average monthly balance required', 'औसत मासिक शेष राशि आवश्यक', 'சராசரி மாதாந்திர இருப்பு தேவை', 'গড় মাসিক ব্যালান্স প্রয়োজন')

const cell = (id, row, col, text, header = false) => {
  const xs = [40, 210, 385]
  const ws = [170, 175, 175]
  const ys = [452, 482, 526, 570]
  const hs = [30, 44, 44, 44]
  return { id, type: header ? 'table-header' : 'table-cell', x: xs[col], y: ys[row], w: ws[col], h: hs[row], size: header ? 12 : 11.5, weight: header ? 700 : 400, text }
}

export const BLOCKS = [
  { id: 'bank', type: 'heading', x: 40, y: 32, w: 520, h: 46, size: 24, weight: 750, text: T('Saarthi Co-operative Bank', 'सारथी सहकारी बैंक', 'சாரதி கூட்டுறவு வங்கி', 'সারথি সমবায় ব্যাংক') },
  { id: 'title', type: 'heading', x: 40, y: 84, w: 520, h: 36, size: 17, weight: 700, text: T('Notice of changes to savings account terms', 'बचत खाते की शर्तों में बदलाव की सूचना', 'சேமிப்புக் கணக்கு விதிமுறைகளில் மாற்றங்கள் குறித்த அறிவிப்பு', 'সঞ্চয় অ্যাকাউন্টের শর্তাবলিতে পরিবর্তনের বিজ্ঞপ্তি') },
  { id: 'ref', type: 'meta', x: 40, y: 124, w: 520, h: 26, size: 11, weight: 400, text: T('Effective from next month · For all savings account holders', 'अगले महीने से लागू · सभी बचत खाताधारकों के लिए', 'அடுத்த மாதம் முதல் அமலுக்கு வரும் · அனைத்து சேமிப்புக் கணக்கு வைத்திருப்பவர்களுக்கும்', 'আগামী মাস থেকে কার্যকর · সকল সঞ্চয় অ্যাকাউন্টধারীদের জন্য') },
  { id: 'p1', type: 'paragraph', x: 40, y: 166, w: 250, h: 132, size: 12, weight: 400, text: T(
    'Dear customer, from next month the minimum balance rule for savings accounts will change. The table below shows how it affects each account type.',
    'प्रिय ग्राहक, अगले महीने से बचत खातों के लिए न्यूनतम शेष राशि का नियम बदल जाएगा। नीचे दी गई तालिका बताती है कि इसका हर खाते के प्रकार पर क्या असर होगा।',
    'அன்புள்ள வாடிக்கையாளரே, அடுத்த மாதம் முதல் சேமிப்புக் கணக்குகளுக்கான குறைந்தபட்ச இருப்பு விதி மாறும். ஒவ்வொரு கணக்கு வகையையும் இது எவ்வாறு பாதிக்கிறது என்பதைக் கீழே உள்ள அட்டவணை காட்டுகிறது.',
    'প্রিয় গ্রাহক, আগামী মাস থেকে সঞ্চয় অ্যাকাউন্টের ন্যূনতম ব্যালান্সের নিয়ম বদলে যাবে। প্রতিটি অ্যাকাউন্টের ধরনে এর কী প্রভাব পড়বে, তা নিচের সারণিতে দেখানো হয়েছে।') },
  { id: 'p2', type: 'paragraph', x: 40, y: 312, w: 250, h: 62, size: 12, weight: 400, text: T(
    'No action is needed if your balance already meets the new rule.',
    'यदि आपकी शेष राशि पहले से नए नियम के अनुसार है, तो आपको कुछ करने की आवश्यकता नहीं है।',
    'உங்கள் இருப்பு ஏற்கனவே புதிய விதிக்கு ஏற்ப இருந்தால், நீங்கள் எதுவும் செய்ய வேண்டியதில்லை.',
    'আপনার ব্যালান্স যদি আগে থেকেই নতুন নিয়ম মেনে চলে, তাহলে আপনাকে কিছু করতে হবে না।') },
  { id: 'p3', type: 'paragraph', x: 310, y: 166, w: 250, h: 208, size: 12, weight: 400, text: T(
    'If you do not agree with the new terms, you may close your account without any closure charge. Please visit your home branch or call our customer helpline, and keep your account number ready.',
    'यदि आप नई शर्तों से सहमत नहीं हैं, तो आप बिना किसी शुल्क के अपना खाता बंद कर सकते हैं। कृपया अपनी मूल शाखा में आएँ या हमारी ग्राहक हेल्पलाइन पर कॉल करें, और अपना खाता नंबर तैयार रखें।',
    'புதிய விதிமுறைகளை நீங்கள் ஏற்கவில்லை என்றால், எந்தக் கட்டணமும் இல்லாமல் உங்கள் கணக்கை மூடலாம். உங்கள் தாய்க் கிளைக்கு வரவும் அல்லது எங்கள் வாடிக்கையாளர் உதவி எண்ணை அழைக்கவும்; உங்கள் கணக்கு எண்ணைத் தயாராக வைத்திருக்கவும்.',
    'আপনি নতুন শর্তাবলিতে সম্মত না হলে কোনো চার্জ ছাড়াই আপনার অ্যাকাউন্ট বন্ধ করতে পারেন। অনুগ্রহ করে আপনার হোম শাখায় আসুন অথবা আমাদের গ্রাহক হেল্পলাইনে ফোন করুন, এবং আপনার অ্যাকাউন্ট নম্বর হাতের কাছে রাখুন।') },
  { id: 'th', type: 'heading', x: 40, y: 412, w: 520, h: 32, size: 14, weight: 700, text: T('What changes', 'क्या बदल रहा है', 'என்ன மாறுகிறது', 'কী বদলাচ্ছে') },
  cell('c00', 0, 0, T('Account type', 'खाते का प्रकार', 'கணக்கு வகை', 'অ্যাকাউন্টের ধরন'), true),
  cell('c01', 0, 1, T('Current rule', 'मौजूदा नियम', 'தற்போதைய விதி', 'বর্তমান নিয়ম'), true),
  cell('c02', 0, 2, T('New rule', 'नया नियम', 'புதிய விதி', 'নতুন নিয়ম'), true),
  cell('c10', 1, 0, T('Basic savings', 'बेसिक बचत', 'அடிப்படை சேமிப்பு', 'বেসিক সঞ্চয়')),
  cell('c11', 1, 1, NO_MIN),
  cell('c12', 1, 2, NO_MIN),
  cell('c20', 2, 0, T('Regular savings', 'नियमित बचत', 'வழக்கமான சேமிப்பு', 'নিয়মিত সঞ্চয়')),
  cell('c21', 2, 1, AVG),
  cell('c22', 2, 2, T('Lower average balance required', 'कम औसत शेष राशि आवश्यक', 'குறைந்த சராசரி இருப்பு போதுமானது', 'কম গড় ব্যালান্স প্রয়োজন')),
  cell('c30', 3, 0, T('Senior citizen savings', 'वरिष्ठ नागरिक बचत', 'மூத்த குடிமக்கள் சேமிப்பு', 'প্রবীণ নাগরিক সঞ্চয়')),
  cell('c31', 3, 1, AVG),
  cell('c32', 3, 2, NO_MIN),
  { id: 'sign', type: 'signature', x: 360, y: 660, w: 200, h: 64, size: 12, weight: 600, text: T(
    'Branch Manager\nAuthorised signatory', 'शाखा प्रबंधक\nअधिकृत हस्ताक्षरकर्ता', 'கிளை மேலாளர்\nஅங்கீகரிக்கப்பட்ட கையொப்பமிடுபவர்', 'শাখা ব্যবস্থাপক\nঅনুমোদিত স্বাক্ষরকারী') },
  { id: 'foot', type: 'footer', x: 40, y: 758, w: 520, h: 26, size: 10, weight: 400, text: T(
    'A fictional document created for a portfolio demo.', 'पोर्टफोलियो डेमो के लिए बनाया गया एक काल्पनिक दस्तावेज़।', 'போர்ட்ஃபோலியோ டெமோவுக்காக உருவாக்கப்பட்ட ஒரு கற்பனை ஆவணம்.', 'পোর্টফোলিও ডেমোর জন্য তৈরি একটি কাল্পনিক নথি।') },
]

export const TYPE_LABEL = { heading: 'Heading', meta: 'Meta line', paragraph: 'Paragraph', 'table-header': 'Table header', 'table-cell': 'Table cell', signature: 'Signature box', footer: 'Footer' }
