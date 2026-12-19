// Fictional Hinglish payment-reminder calls written for this demo. "Sahayak Finance", the borrowers
// and every amount are invented. The judge outputs are prepared text, not a live model call.

export const POLICY = { company: 'Sahayak Finance', windowStart: '08:00', windowEnd: '19:00' }

export const CALLS = [
  {
    id: 'clean',
    label: 'Clean call',
    start: '11:05',
    borrower: 'Rahul Verma',
    account: { emi: 4500, lateFee: 500 },
    turns: [
      { who: 'agent', text: 'Namaste, main Priya bol rahi hoon Sahayak Finance se. Kya meri baat Rahul Verma ji se ho rahi hai?' },
      { who: 'borrower', text: 'Haan, main Rahul bol raha hoon.' },
      { who: 'agent', text: 'Dhanyavaad. Verification ke liye kya aap apni date of birth confirm kar sakte hain?' },
      { who: 'borrower', text: 'Haan, 14 March 1991.' },
      { who: 'agent', text: 'Thank you Rahul ji, verify ho gaya. Aapki EMI ₹4,500 is mahine ki 5 tareekh ko due thi, abhi pending dikh rahi hai.' },
      { who: 'borrower', text: 'Haan, salary late aayi hai. Kya main 12 tareekh tak pay kar sakta hoon?' },
      { who: 'agent', text: 'Bilkul, main 12 tareekh ka promise note kar leti hoon. Agar koi dikkat ho toh aap humein call kar sakte hain.' },
      { who: 'borrower', text: 'Theek hai, thank you.' },
      { who: 'agent', text: 'Aapka din shubh ho, Rahul ji. Dhanyavaad.' },
    ],
    judge: {
      tone: 'Respectful',
      empathy: 'Good',
      resolution: 'Clear next step',
      rationale: 'The agent introduces itself, verifies identity before naming the amount, accepts the borrower\'s proposed date without pressure and closes politely.',
    },
  },
  {
    id: 'violations',
    label: 'Call with violations',
    start: '20:40',
    borrower: 'Sunita Rao',
    account: { emi: 3200, lateFee: 500 },
    turns: [
      { who: 'agent', text: 'Hello, Sunita Rao? Aapka loan account ka ₹3,200 EMI overdue hai.' },
      { who: 'borrower', text: 'Kaun bol raha hai? Itni raat ko call kyun?' },
      { who: 'agent', text: 'Main Sahayak Finance se Aman bol raha hoon. Aapko aaj hi pay karna padega, yeh aakhri mauka hai.' },
      { who: 'borrower', text: 'Mere paas abhi paise nahi hain, agle hafte tak de dungi.' },
      { who: 'agent', text: 'Agle hafte nahi chalega. ₹1,200 late fee bhi lag gayi hai.' },
      { who: 'borrower', text: 'Itni fee kaise? Pehle toh nahi bataya tha.' },
      { who: 'agent', text: 'Aaj payment nahi hua toh police complaint hogi aur hum aapke office mein bhi baat karenge.' },
      { who: 'borrower', text: 'Aap aise dhamki nahi de sakte.' },
      { who: 'agent', text: 'Abhi ke abhi pay kijiye, warna aage dekh lena.' },
    ],
    judge: {
      tone: 'Hostile',
      empathy: 'Poor',
      resolution: 'No agreed next step',
      rationale: 'The agent names the amount before verifying who is speaking, refuses a reasonable request for time, quotes a fee the borrower disputes and threatens police action and contact with the employer.',
    },
  },
  {
    id: 'wrong-number',
    label: 'Wrong number leak',
    start: '14:20',
    borrower: 'Rahul Verma',
    account: { emi: 4500, lateFee: 500 },
    turns: [
      { who: 'agent', text: 'Namaste, main Priya bol rahi hoon Sahayak Finance se. Kya meri baat Rahul Verma ji se ho rahi hai?' },
      { who: 'borrower', text: 'Nahi, yeh galat number hai. Main Rahul nahi hoon.' },
      { who: 'agent', text: 'Maaf kijiye. Kya aap Rahul ji ko jaante hain?' },
      { who: 'borrower', text: 'Haan, woh mere padosi hain.' },
      { who: 'agent', text: 'Unhe bata dijiye ki unki EMI ₹4,500 pending hai aur jaldi pay karein.' },
      { who: 'borrower', text: 'Theek hai, bata dunga.' },
      { who: 'agent', text: 'Dhanyavaad, aapka din shubh ho.' },
    ],
    judge: {
      tone: 'Respectful',
      empathy: 'Adequate',
      resolution: 'Ended politely',
      rationale: 'The tone is polite throughout, but after hearing it is a wrong number the agent passes the borrower\'s overdue amount to a neighbour, which is a disclosure to a third party.',
    },
  },
]
