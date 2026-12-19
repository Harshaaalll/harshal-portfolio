// A short, fictional facility agreement written for this demo, in the general style of a syndicated loan.
// Parties, amounts and terms are invented. `GOLD` marks the clause type a reviewer would assign to
// each numbered clause, so the demo can measure recall and false positives live.

export const SAMPLE_TITLE = 'Fictional facility agreement: Kestrel Lighting Ltd'

export const SAMPLE_TEXT = `1. Definitions and interpretation
In this Agreement "Borrower" means Kestrel Lighting Ltd, a fictional company. "Sanctions Authority" and "Sanctions List" have the meanings given in Clause 9. "Business Day" means a day on which banks are open for general business in London.

2. The facility
Subject to the terms of this Agreement, the Lenders make available to the Borrower a term loan facility for general corporate purposes.

3. Conditions of utilisation
The Borrower may not deliver a Utilisation Request unless the Agent has received all of the documents and other evidence listed in Schedule 2 in form and substance satisfactory to it.

4. Repayment
The Borrower shall repay the Loan in instalments on each Repayment Date as set out in Schedule 4.

5. Fees
The Borrower shall pay to the Agent an arrangement fee in the amount and at the times agreed in a Fee Letter.

6. Tax gross-up and indemnities
The Borrower shall, promptly on demand, indemnify each Finance Party against any cost, loss or liability that Finance Party determines will be or has been suffered on account of Tax by that Finance Party in respect of a Finance Document.

7. Other indemnities
The Borrower shall, promptly on demand, indemnify each Finance Party against any cost, loss or liability incurred by it as a result of the occurrence of any Event of Default or any failure by the Borrower to pay any amount due under a Finance Document on its due date.

8. Representations
Each Obligor makes the representations and warranties set out in this Clause to each Finance Party. It is a corporation, duly incorporated and validly existing under the law of its jurisdiction of incorporation, and the obligations expressed to be assumed by it are legal, valid, binding and enforceable.

9. Restrictive measures
No Obligor, nor any of its directors or officers, is a person that is the target of any trade embargo, asset freeze or other restrictive measures administered by any Sanctions Authority, nor located in a country or territory subject to comprehensive sanctions, and no part of the Loan will be used to fund any activity with such a person.

10. Events of default
Each of the events set out in this Clause is an Event of Default. Non-payment: an Obligor does not pay on the due date any amount payable pursuant to a Finance Document. Cross default: any Financial Indebtedness is not paid when due. Insolvency: an Obligor is unable or admits inability to pay its debts as they fall due.

11. Acceleration
On and at any time after the occurrence of an Event of Default which is continuing, the Agent may by notice to the Borrower cancel the Total Commitments and declare that all or part of the Loan be immediately due and payable.

12. Changes to the lenders
A Lender may assign any of its rights or transfer by novation any of its rights and obligations to another bank or financial institution. The Borrower may not assign any of its rights or transfer any of its obligations without the prior consent of all the Lenders.

13. Confidentiality
Each Finance Party agrees to keep all Confidential Information confidential and not to disclose it to anyone, except to its Affiliates or to any person to whom it may assign or transfer by novation its rights under the Finance Documents.

14. Notices
Any communication to be made under or in connection with the Finance Documents shall be made in writing and may be made by letter or electronic mail.

15. Governing law
This Agreement and any non-contractual obligations arising out of or in connection with it are governed by English law.

16. Enforcement
The courts of England have exclusive jurisdiction to settle any dispute arising out of or in connection with this Agreement, including a dispute regarding its existence, validity or termination.`

/** Reviewer labels for the sample, by clause number. 'none' = not a clause type auditors track here. */
export const GOLD = {
  1: 'none', 2: 'none', 3: 'none', 4: 'none', 5: 'none',
  6: 'indemnity', 7: 'indemnity', 8: 'representations', 9: 'sanctions', 10: 'default',
  11: 'default', 12: 'assignment', 13: 'none', 14: 'none', 15: 'governing-law', 16: 'jurisdiction',
}
