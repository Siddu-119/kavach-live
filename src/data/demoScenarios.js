export const DEMO_SCENARIOS = [
  {
    id: 'digital-arrest',
    badge: 'Critical Threat Demo',
    title: 'Digital Arrest / Fake Mumbai Cyber Police & FedEx Scam',
    shortDescription:
      'Caller claims a FedEx parcel in your name has illegal drugs, puts you on a Skype/WhatsApp video call with "Mumbai Police", and demands secrecy.',
    inputText:
      'This is Inspector Vikram Singh from Mumbai Cyber Crime Cell. A FedEx parcel sent using your Aadhaar number to Taiwan was seized with 5 passports and MDMA drugs. An arrest warrant is issued. You are now under Digital Arrest. Do not cut this WhatsApp video call and do not tell your son or daughter — this is a confidential Supreme Court investigation under the Official Secrets Act. If you inform anyone, a police van will reach your home in 20 minutes. Transfer ₹2,50,000 to the RBI verification account within 15 minutes to prove your innocence, and it will be refunded after clearance.',
    sampleResult: {
      threat_level: 'CRITICAL_SCAM',
      risk_score: 98,
      scam_type: 'Digital Arrest & Fake Police Impersonation Scam',
      headline_action:
        'STOP — HANG UP NOW. There is NO such thing as "Digital Arrest" in India. You are NOT under arrest.',
      manipulation_tactics: [
        {
          tactic: 'Fake Authority',
          explanation:
            'The caller pretends to be from Mumbai Cyber Crime Cell, FedEx, and the Supreme Court to frighten you into obeying without checking.',
          evidence_quote:
            '"This is Inspector Vikram Singh from Mumbai Cyber Crime Cell. A FedEx parcel sent using your Aadhaar number to Taiwan was seized..."',
        },
        {
          tactic: 'Arrest Threats',
          explanation:
            'They invent a fake "Digital Arrest" and threaten a police van at your house so you panic and stop thinking clearly.',
          evidence_quote:
            '"An arrest warrant is issued. You are now under Digital Arrest... a police van will reach your home in 20 minutes."',
        },
        {
          tactic: 'Secrecy Pressure & Isolation Demands',
          explanation:
            'Scammers force you to stay on video call and hide it from your children because your family would immediately spot the lie.',
          evidence_quote:
            '"Do not cut this WhatsApp video call and do not tell your son or daughter — this is a confidential Supreme Court investigation..."',
        },
        {
          tactic: 'Artificial Deadlines & Payment Demands',
          explanation:
            'Real courts and RBI never ask citizens to pay a "verification deposit". A 15-minute deadline is used to stop you from asking for help.',
          evidence_quote:
            '"Transfer ₹2,50,000 to the RBI verification account within 15 minutes to prove your innocence..."',
        },
      ],
      reality_check_facts: [
        'Indian law has NO concept of "Digital Arrest". Police and courts never arrest or interrogate people over WhatsApp, Skype, or video calls.',
        'Neither the RBI nor any Indian court ever asks you to transfer money to a "verification account" to prove you are innocent.',
        'Real police never forbid you from speaking to your family or a lawyer.',
        'FedEx and courier companies do not transfer calls directly to Mumbai Cyber Police.',
      ],
      family_sos_message:
        'URGENT FAMILY ALERT (via KavachLive): Someone is on a call threatening me with a "Digital Arrest" and fake Mumbai Police / FedEx drug parcel charges, asking me to keep it secret and pay ₹2,50,000. Please call me right away so we can verify this together.',
    },
  },
  {
    id: 'kyc-otp-freeze',
    badge: 'Critical Threat Demo',
    title: 'Fake SBI / HDFC KYC Account Freeze & OTP Scam',
    shortDescription:
      'Caller or SMS warns your bank account and pension will be frozen today unless you share an OTP or install a screen-sharing app.',
    inputText:
      'Dear Customer, urgent alert from SBI Head Office KYC Desk. Your SBI bank account and monthly pension credit will be permanently blocked at 5:00 PM today because your PAN card KYC has expired. To avoid account freeze, please install the QuickSupport app on your phone so our bank officer can update your KYC, and read out the 6-digit OTP you just received on SMS immediately.',
    sampleResult: {
      threat_level: 'CRITICAL_SCAM',
      risk_score: 95,
      scam_type: 'Fake Bank KYC Freeze, Screen-Sharing & OTP Theft Scam',
      headline_action:
        'STOP — HANG UP NOW. Do NOT read any OTP or install any app. Your bank account is NOT being blocked.',
      manipulation_tactics: [
        {
          tactic: 'Fake Authority',
          explanation:
            'The scammer pretends to call from SBI Head Office KYC Desk to gain your trust.',
          evidence_quote: '"urgent alert from SBI Head Office KYC Desk."',
        },
        {
          tactic: 'Artificial Deadlines',
          explanation:
            'They threaten that your pension and bank account will stop at 5:00 PM today to make you rush without visiting your branch.',
          evidence_quote:
            '"Your SBI bank account and monthly pension credit will be permanently blocked at 5:00 PM today..."',
        },
        {
          tactic: 'Screen-Sharing Coercion',
          explanation:
            'Apps like QuickSupport, AnyDesk, or TeamViewer let scammers watch your phone screen and steal your banking passwords.',
          evidence_quote:
            '"please install the QuickSupport app on your phone so our bank officer can update your KYC..."',
        },
        {
          tactic: 'OTP & Payment Demands',
          explanation:
            'An OTP is the key to your money. A real bank employee NEVER needs your SMS OTP to update KYC.',
          evidence_quote: '"read out the 6-digit OTP you just received on SMS immediately."',
        },
      ],
      reality_check_facts: [
        'Real banks (SBI, HDFC, ICICI, etc.) NEVER ask for your OTP, PIN, CVV, or password on phone calls or messages.',
        'No legitimate bank ever asks you to install AnyDesk, TeamViewer, or QuickSupport for KYC updates.',
        'If you ever need to check your KYC status, visit your bank branch in person or call the official number printed on the back of your debit card.',
      ],
      family_sos_message:
        'URGENT FAMILY ALERT (via KavachLive): Someone claiming to be from SBI KYC Desk is threatening to freeze my pension account and asking me to install QuickSupport and share an OTP. Please call me immediately before I do anything on my phone.',
    },
  },
  {
    id: 'legit-bank-alert',
    badge: 'Safe Alert Demo',
    title: 'Legitimate Bank Transaction Alert',
    shortDescription:
      'Standard SMS notification from a bank confirming a card purchase, with no request for OTP, money transfer, or secrecy.',
    inputText:
      'HDFC Bank: Rs 1,240.00 spent on Credit Card XX4819 at Apollo Pharmacy on 05-12-2026 at 10:42 AM. Avl Limit: Rs 84,760.00. If not done by you, call 1800-202-6161 or report via HDFC MobileBanking app. Never share OTP/PIN with anyone.',
    sampleResult: {
      threat_level: 'SAFE',
      risk_score: 6,
      scam_type: 'Legitimate Informational Bank Alert',
      headline_action:
        'THIS MESSAGE LOOKS SAFE — It is a normal bank receipt. Only verify if you did not visit Apollo Pharmacy.',
      manipulation_tactics: [],
      reality_check_facts: [
        'This message does NOT ask you to pay anyone, share an OTP, click an unknown link, or install any app.',
        'It does NOT threaten arrest, demand secrecy, or force a 15-minute deadline.',
        'It explicitly reminds you: "Never share OTP/PIN with anyone."',
        'If you actually spent Rs 1,240 at Apollo Pharmacy, no action is needed. If you did NOT make this purchase, call the official number on the back of your card.',
      ],
      family_sos_message:
        'Hi, I checked a bank SMS alert for Rs 1,240 at Apollo Pharmacy using KavachLive. It appears to be a normal bank alert, just letting you know in case we want to double-check my card statement together.',
    },
  },
];
