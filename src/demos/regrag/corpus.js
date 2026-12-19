// Paraphrased excerpts of the public RBI Master Direction - Know Your Customer (KYC) Direction, 2016
// (as amended). Written for demonstration only: wording is paraphrased, not quoted, and the
// "demo page" labels number pages of this small demo corpus, not of the official PDF.

export const SOURCE = 'RBI Master Direction - KYC, 2016 (as amended)'

export const corpus = [
  {
    id: 'p01', section: 'Sec. 3', chapter: 'Ch. I Preliminary', page: 1,
    title: 'Officially valid document (OVD)',
    text: 'An officially valid document means the passport, the driving licence, proof of possession of an Aadhaar number, the voter identity card issued by the Election Commission of India, the job card issued by NREGA signed by a State Government officer, and the letter issued by the National Population Register containing name and address. Where the OVD does not show the current address, certain deemed documents such as a recent utility bill may be accepted for a limited period.',
  },
  {
    id: 'p02', section: 'Sec. 3', chapter: 'Ch. I Preliminary', page: 2,
    title: 'Beneficial owner',
    text: 'A beneficial owner is the natural person who ultimately owns or controls a client, or on whose behalf a transaction is conducted. For a company it is the natural person who holds a controlling ownership interest or exercises control through other means, such as the right to appoint directors or influence management decisions.',
  },
  {
    id: 'p03', section: 'Sec. 4', chapter: 'Ch. II General', page: 3,
    title: 'KYC policy of the bank',
    text: 'Every regulated entity must have a Know Your Customer policy approved by its Board of Directors. The policy must include four key elements: a Customer Acceptance Policy, a Risk Management framework, a Customer Identification Procedure, and the Monitoring of Transactions.',
  },
  {
    id: 'p04', section: 'Sec. 11', chapter: 'Ch. III Customer Acceptance Policy', page: 4,
    title: 'Customer acceptance policy',
    text: 'No account is opened in an anonymous or fictitious name. No account is opened where the bank cannot apply appropriate customer due diligence because the customer does not cooperate or the documents are unreliable. A bank should not open an account or should consider closing an existing one where due diligence cannot be completed, after giving due notice to the customer.',
  },
  {
    id: 'p05', section: 'Sec. 12', chapter: 'Ch. IV Risk Management', page: 5,
    title: 'Risk categorisation of customers',
    text: 'Customers are categorised as low, medium or high risk based on the bank\'s assessment and risk perception. The assessment considers parameters such as the customer\'s identity, social and financial status, nature of business activity, and information about the clients\' business and their location. The risk categorisation of a customer and the reasons for it should be kept confidential.',
  },
  {
    id: 'p06', section: 'Sec. 16', chapter: 'Ch. VI Customer Due Diligence', page: 6,
    title: 'CDD for individuals: Aadhaar and PAN',
    text: 'For an individual, the bank obtains the Aadhaar number where the customer wishes to receive a benefit or subsidy under the Aadhaar Act, and otherwise may accept proof of possession of Aadhaar or any other officially valid document. Submitting the Aadhaar number is not mandatory for customers who are not receiving such a benefit. The bank also obtains the Permanent Account Number or Form 60, and other documents as required.',
  },
  {
    id: 'p07', section: 'Sec. 16', chapter: 'Ch. VI Customer Due Diligence', page: 7,
    title: 'Offline verification and masking',
    text: 'Where the customer submits proof of possession of Aadhaar, the bank may carry out offline verification. A bank that collects an Aadhaar number must ensure the number is redacted or blacked out where the customer is not required to provide it for authentication.',
  },
  {
    id: 'p08', section: 'Sec. 18', chapter: 'Ch. VI Customer Due Diligence', page: 8,
    title: 'Video based customer identification process (V-CIP)',
    text: 'Banks may onboard customers through a Video based Customer Identification Process, a consent based live audio-visual interaction with the customer by an official of the bank. The interaction must be recorded, the official must capture a live photograph of the customer, and the session must originate from the bank\'s own secure infrastructure with geo-tagging of the customer\'s location.',
  },
  {
    id: 'p09', section: 'Sec. 23', chapter: 'Ch. VI Customer Due Diligence', page: 9,
    title: 'Small accounts',
    text: 'A person who has no officially valid document may open a small account with a self-attested photograph and signature or thumb impression, signed in the presence of a bank official. Small accounts carry limits on aggregate credits, balance and withdrawals, cannot receive foreign remittances, and remain operational for a limited period, which may be extended if the holder shows proof of having applied for an officially valid document.',
  },
  {
    id: 'p10', section: 'Sec. 28', chapter: 'Ch. VI Customer Due Diligence', page: 10,
    title: 'Sole proprietary firms',
    text: 'For opening an account of a proprietary concern, due diligence of the individual proprietor is carried out, and two documents in the name of the firm are obtained as proof of business activity, such as a registration certificate, a GST certificate or a Shop and Establishment licence.',
  },
  {
    id: 'p11', section: 'Sec. 30', chapter: 'Ch. VI Customer Due Diligence', page: 11,
    title: 'Companies',
    text: 'For opening an account of a company, the bank obtains certified copies of the certificate of incorporation, the memorandum and articles of association, the PAN of the company, a board resolution and power of attorney granted to its managers or officers, and the identification documents of the beneficial owners and of the persons authorised to transact on its behalf.',
  },
  {
    id: 'p12', section: 'Sec. 37', chapter: 'Ch. VI Ongoing Due Diligence', page: 12,
    title: 'Ongoing due diligence and monitoring',
    text: 'Banks undertake ongoing due diligence to ensure that transactions are consistent with their knowledge of the customer, the customer\'s business and risk profile. Large and complex transactions, transactions that exceed set thresholds, and very high account turnover inconsistent with the balance maintained call for close monitoring.',
  },
  {
    id: 'p13', section: 'Sec. 38', chapter: 'Ch. VI Periodic Updation', page: 13,
    title: 'Periodic updation of KYC',
    text: 'Banks adopt a risk-based approach to periodic updation of KYC. Periodic updation is carried out at least once every two years for high risk customers, once every eight years for medium risk customers and once every ten years for low risk customers. Where there is no change in KYC information, a self-declaration from the customer through email, mobile, internet banking or a letter is sufficient.',
  },
  {
    id: 'p14', section: 'Sec. 39', chapter: 'Ch. VI Enhanced Due Diligence', page: 14,
    title: 'Accounts of non-face-to-face customers',
    text: 'Where an account is opened without the customer being physically present, enhanced due diligence applies. The first payment into the account may be required to come from an account of the customer in another regulated entity that has already completed KYC, and the customer is treated as high risk until identity is verified face-to-face or through V-CIP.',
  },
  {
    id: 'p15', section: 'Sec. 41', chapter: 'Ch. VI Enhanced Due Diligence', page: 15,
    title: 'Politically exposed persons (PEPs)',
    text: 'Politically exposed persons are individuals entrusted with prominent public functions by a foreign country, such as heads of state, senior politicians and senior government or military officials. Banks must have a system to determine whether a customer or beneficial owner is a PEP, and the decision to open an account for a PEP is taken at a senior level. Banks reasonably establish the source of funds and wealth and keep the account under enhanced monitoring.',
  },
  {
    id: 'p16', section: 'Sec. 46', chapter: 'Ch. VII Record Management', page: 16,
    title: 'Maintenance and preservation of records',
    text: 'Banks maintain all necessary records of transactions between the bank and the customer for at least five years from the date of transaction. Records of the identification of customers and their addresses, obtained while opening the account and during the business relationship, are preserved for at least five years after the business relationship has ended.',
  },
  {
    id: 'p17', section: 'Sec. 47', chapter: 'Ch. VIII Reporting to FIU-IND', page: 17,
    title: 'Reporting to the Financial Intelligence Unit',
    text: 'Banks furnish to the Director, Financial Intelligence Unit-India the information referred to in the PML Rules, including cash transaction reports and suspicious transaction reports. Banks must not tip off the customer that a suspicious transaction report has been made, and should not put restrictions on operations in the account only because such a report was filed.',
  },
  {
    id: 'p18', section: 'Sec. 56', chapter: 'Ch. X Other Instructions', page: 18,
    title: 'Central KYC Records Registry (CKYCR)',
    text: 'Banks upload the KYC records of individual and legal entity customers to the Central KYC Records Registry. When a customer submits a KYC Identifier, the bank retrieves the records online from the registry and does not ask the customer to submit the same documents again, unless the information has changed or the current address needs verification.',
  },
  {
    id: 'p19', section: 'Sec. 61', chapter: 'Ch. X Other Instructions', page: 19,
    title: 'Secrecy obligations and sharing of information',
    text: 'Information collected from customers for opening an account is treated as confidential, and details are not divulged for cross-selling or any other purpose without the express permission of the customer. Exceptions include disclosure where required by law, where there is a duty to the public, or where the interest of the bank requires it.',
  },
]
