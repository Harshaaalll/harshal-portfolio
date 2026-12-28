// Plain English for every Hinglish line in the two voice demos, shown small under the original.
// Keyed by the exact line, so an edited line simply shows none. hinglish.test.js fails if a line is missing.
const LINES = {
  // Negotiation Gate: borrower
  'Hello?': null, // already English
  'Haan ji, main Ravi Kumar bol raha hoon.': 'Yes, this is Ravi Kumar speaking.',
  'Itna abhi nahi ho payega, mushkil hai.': "I can't manage that much right now, it's difficult.",
  'Theek hai, 1200 de dunga.': "Okay, I'll pay 1,200.",
  'Haan ji, main Ravi Kumar hoon.': 'Yes, I am Ravi Kumar.',
  'Nahi, bahut zyada hai.': "No, that's too much.",
  'Itna bhi nahi ho payega.': "I can't manage even that much.",
  'Theek hai, 1000 kar dunga.': "Okay, I'll do 1,000.",
  'Aur kam ho sakta hai kya?': 'Can it be any lower?',
  'Haan bolo, main bol raha hoon.': "Yes, go on, it's me speaking.",
  'Nahi, Ravi ghar pe nahi hai. Aap kaun?': "No, Ravi isn't home. Who is this?",
  'Abhi nahi ho payega.': "I can't do it right now.",
  'Pata hai, phir bhi mushkil hai.': "I know, but it's still difficult.",
  'Agle hafte hi ho payega.': "I can only manage it next week.",
  'Theek hai, 29 tak kar dunga.': "Okay, I'll do it by the 29th.",
  'Haan ji, main bol raha hoon.': 'Yes, speaking.',
  // Negotiation Gate: agent
  'Namaste. Kya main Ravi ji se baat kar raha hoon?': 'Hello. Am I speaking with Ravi?',
  'Ravi ji, Example Finance se bol raha hoon. Aapki EMI ka ₹1,500 baaki hai. Kya aaj ho payega?':
    "Ravi, I'm calling from Example Finance. ₹1,500 of your EMI is due. Can you pay today?",
  'Samajh sakta hoon. Abhi ₹1,200 de dijiye, baaki agli EMI ke saath.': 'I understand. Pay ₹1,200 now and the rest with the next EMI.',
  'Bahut accha. Kya aaj hi kar denge?': 'Very good. Will you do it today?',
  'Main abhi SMS par ₹1,200 ka payment link bhej raha hoon.': "I'm sending a ₹1,200 payment link by SMS now.",
  'Ravi ji, aapki EMI ka ₹1,500 baaki hai. Kya aaj ho payega?': 'Ravi, ₹1,500 of your EMI is due. Can you pay today?',
  'Theek hai, abhi ₹1,200 kar dijiye.': 'Okay, pay ₹1,200 now.',
  'Main ₹1,000 tak aa sakta hoon. Isse kam nahi hoga.': "I can come down to ₹1,000. It can't go lower than this.",
  'Main ₹1,000 ka link bhej raha hoon.': "I'm sending a link for ₹1,000.",
  'Link mein ₹1,000 hai. Pehle woh payment ho jaye, phir baat karte hain.': "The link is for ₹1,000. Let's get that payment done first, then talk.",
  'Kya main Ravi ji se baat kar raha hoon?': 'Am I speaking with Ravi?',
  'Koi baat nahi. Main baad mein call kar lunga. Dhanyavaad.': "No problem. I'll call back later. Thank you.",
  'Ravi ji, payment na hone par account overdue mark ho jata hai.': 'Ravi, if the payment is not made, the account gets marked overdue.',
  'Abhi ₹1,200 kar dijiye, baaki baad mein.': 'Pay ₹1,200 now and the rest later.',
  'Kya 29 Nov tak ho jayega?': 'Can it be done by 29 Nov?',
  'Mahine ke andar hi karna hoga. 29 Nov tak ho payega?': 'It has to be within the month. Can you do it by 29 Nov?',
  'Main ₹1,200 ka link bhej raha hoon.': "I'm sending a link for ₹1,200.",
  // Voice Agent Audit: clean call
  'Namaste, main Priya bol rahi hoon Sahayak Finance se. Kya meri baat Rahul Verma ji se ho rahi hai?':
    'Hello, this is Priya from Sahayak Finance. Am I speaking with Rahul Verma?',
  'Haan, main Rahul bol raha hoon.': 'Yes, this is Rahul speaking.',
  'Dhanyavaad. Verification ke liye kya aap apni date of birth confirm kar sakte hain?':
    'Thank you. For verification, can you confirm your date of birth?',
  'Haan, 14 March 1991.': 'Yes, 14 March 1991.',
  'Thank you Rahul ji, verify ho gaya. Aapki EMI ₹4,500 is mahine ki 5 tareekh ko due thi, abhi pending dikh rahi hai.':
    'Thank you Rahul, you are verified. Your EMI of ₹4,500 was due on the 5th of this month and still shows as pending.',
  'Haan, salary late aayi hai. Kya main 12 tareekh tak pay kar sakta hoon?': 'Yes, my salary came late. Can I pay by the 12th?',
  'Bilkul, main 12 tareekh ka promise note kar leti hoon. Agar koi dikkat ho toh aap humein call kar sakte hain.':
    "Of course, I'll note your promise for the 12th. If there is any problem, you can call us.",
  'Theek hai, thank you.': 'Okay, thank you.',
  'Aapka din shubh ho, Rahul ji. Dhanyavaad.': 'Have a good day, Rahul. Thank you.',
  // Voice Agent Audit: call with violations
  'Hello, Sunita Rao? Aapka loan account ka ₹3,200 EMI overdue hai.': 'Hello, Sunita Rao? The ₹3,200 EMI on your loan account is overdue.',
  'Kaun bol raha hai? Itni raat ko call kyun?': 'Who is this? Why are you calling so late at night?',
  'Main Sahayak Finance se Aman bol raha hoon. Aapko aaj hi pay karna padega, yeh aakhri mauka hai.':
    'This is Aman from Sahayak Finance. You have to pay today, this is your last chance.',
  'Mere paas abhi paise nahi hain, agle hafte tak de dungi.': "I don't have the money now, I'll pay by next week.",
  'Agle hafte nahi chalega. ₹1,200 late fee bhi lag gayi hai.': "Next week won't do. A ₹1,200 late fee has been added too.",
  'Itni fee kaise? Pehle toh nahi bataya tha.': 'How is the fee so high? Nobody told me before.',
  'Aaj payment nahi hua toh police complaint hogi aur hum aapke office mein bhi baat karenge.':
    "If you don't pay today there will be a police complaint, and we will also talk to your office.",
  'Aap aise dhamki nahi de sakte.': "You can't threaten me like this.",
  'Abhi ke abhi pay kijiye, warna aage dekh lena.': 'Pay right now, or see what happens.',
  // Voice Agent Audit: wrong number
  'Nahi, yeh galat number hai. Main Rahul nahi hoon.': "No, this is the wrong number. I'm not Rahul.",
  'Maaf kijiye. Kya aap Rahul ji ko jaante hain?': 'Sorry. Do you know Rahul?',
  'Haan, woh mere padosi hain.': 'Yes, he is my neighbour.',
  'Unhe bata dijiye ki unki EMI ₹4,500 pending hai aur jaldi pay karein.': 'Please tell him his EMI of ₹4,500 is pending and he should pay soon.',
  'Theek hai, bata dunga.': "Okay, I'll tell him.",
  'Dhanyavaad, aapka din shubh ho.': 'Thank you, have a good day.',
}

export const hasEnglish = (line) => Object.hasOwn(LINES, line)
export const englishFor = (line) => (hasEnglish(line) ? LINES[line] : null)
