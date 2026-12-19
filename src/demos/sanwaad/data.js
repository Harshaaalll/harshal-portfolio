// Fictional data for this demo: "Kiran Bank", its policies, its ledger and every complaint are invented.

export const BANK = 'Kiran Bank'

export const POLICIES = [
  { id: 'POL-01', title: 'Failed or duplicate debits', text: 'When a UPI, card or ATM transaction fails or is debited twice, the duplicate or failed debit is reversed to the customer\'s account. The reversal is raised as a refund of the exact debited amount after it is matched in the ledger.' },
  { id: 'POL-02', title: 'Unauthorised transactions', text: 'If a customer reports a card or UPI transaction they did not make, the card is blocked at once and the disputed amount is shadow-credited as a temporary credit while the fraud team investigates. Customers are never asked for an OTP, PIN or password.' },
  { id: 'POL-03', title: 'Fee and charge disputes', text: 'A customer disputing a fee, penalty or charge may receive a one-time goodwill waiver of that charge if the account has no earlier waiver. Repeated waivers need a branch manager.' },
  { id: 'POL-04', title: 'Staff conduct and branch service', text: 'Complaints about rude staff, long waiting or poor branch service receive an apology and are escalated to the branch manager within the working day. Service complaints do not carry monetary compensation.' },
  { id: 'POL-05', title: 'Loan and EMI requests', text: 'Requests to defer or restructure a loan EMI are forwarded to the loans desk with the customer\'s reason. The complaint agent never promises a waiver of interest or EMI.' },
  { id: 'POL-06', title: 'Delay compensation', text: 'If a failed transaction reversal is delayed beyond the committed turnaround, the customer receives compensation for the delay in addition to the refund.' },
  { id: 'POL-07', title: 'Public posts and abusive content', text: 'Public posts that contain insults or no account specifics receive one polite public reply inviting the author to a private channel. The bank does not argue in public and takes no account action on such posts.' },
  { id: 'POL-08', title: 'Escalation and ombudsman', text: 'If a complaint is not resolved to the customer\'s satisfaction, the reply must explain how to escalate to the principal nodal officer and, after that, to the banking ombudsman.' },
  { id: 'POL-09', title: 'Privacy in replies', text: 'Public replies never include account numbers, balances or transaction amounts. Specifics are shared only in a private, verified channel.' },
  { id: 'POL-10', title: 'Money actions need approval', text: 'Every refund, temporary credit or compensation is proposed by the system and executed only after a human reviewer approves the exact amount and account.' },
]

// Mock payments ledger. Amounts are fictional.
export const LEDGER = [
  { txn: 'TXN-2041', account: 'SB-1187', amount: 2400, kind: 'UPI debit', note: 'debited twice', refunded: false },
  { txn: 'TXN-3307', account: 'SB-2290', amount: 15000, kind: 'Card payment', note: 'reported unauthorised', refunded: false },
  { txn: 'TXN-1150', account: 'SB-1187', amount: 590, kind: 'Fee', note: 'SMS alert charge', refunded: true },
]

// Caps above which a proposed action needs a senior approver (fictional policy settings).
export const CAPS = { refund: 25000, temporary_credit: 10000, fee_waiver: 1000 }

export const SAMPLES = [
  {
    id: 'double-debit',
    label: 'Double debit',
    author: '@meera_k (X post)',
    text: 'Kiran Bank debited ₹2,400 twice for one UPI payment, TXN-2041. My rent is due tomorrow, please fix this urgently.',
    draft: 'Hi Meera, we are sorry about the duplicate debit. We have found the second debit and raised a reversal, which a reviewer is checking now. We will confirm in a private message once it is done, and you can reach our nodal officer if you are not satisfied.',
  },
  {
    id: 'fraud',
    label: 'Unauthorised card payment',
    author: 'Arjun S. (email)',
    text: 'I did not make this card payment of ₹15,000 (TXN-3307) last night. Someone called asking for my OTP earlier. Please block my card.',
    draft: 'Dear Arjun, your card has been blocked. We will never ask for your OTP. A temporary credit for the disputed payment is with a reviewer, and our fraud team will investigate and update you privately.',
  },
  {
    id: 'service',
    label: 'Rude branch staff',
    author: 'Farah (app review)',
    text: 'Waited an hour at the Banjara Hills branch and the staff was rude when I asked for a passbook update.',
    draft: 'Hi Farah, we are sorry for the wait and the way you were spoken to. We have escalated this to the branch manager today, and they will contact you. Please message us privately if anything else is pending.',
  },
  {
    id: 'troll',
    label: 'Abusive post',
    author: '@xyz_1234 (X post)',
    text: 'KIRAN BANK IS A SCAM!!! worst bank ever, everyone leave now',
    draft: 'We are sorry to hear this. If you bank with us and something has gone wrong, please send us a private message and we will look into it.',
  },
]
