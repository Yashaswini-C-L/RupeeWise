export const PERSONAS = {
  hosteller: {
    id: 'hosteller',
    name: 'College Hosteller',
    shortLabel: 'Hosteller',
    startingWallet: 10000,
    creditLimit: 15000,
    initialCreditScore: 720,
    initialSafetyScore: 100,
    allowanceLabel: 'Monthly Allowance',
    badge: '₹10,000 / mo',
    description:
      'Balance mess dues, sudden weekend plans, and your first starter credit card on a tight college budget.',
    fixedExpensesNote: 'Mess & Wi-Fi bills due mid-month',
  },
  intern: {
    id: 'intern',
    name: 'First-Job Intern',
    shortLabel: 'First-Job Intern',
    startingWallet: 20000,
    creditLimit: 30000,
    initialCreditScore: 720,
    initialSafetyScore: 100,
    allowanceLabel: 'Monthly Stipend',
    badge: '₹20,000 / mo',
    description:
      'Stretch your first stipend across PG rent, online marketplace sales, card bills, and early SIP compounding.',
    fixedExpensesNote: 'PG rent & commute pass due mid-month',
  },
};

export const FINANCIAL_RATES = {
  CREDIT_CARD_MONTHLY_RATE: 0.035, // 3.5% per month (~42% APR)
  CREDIT_CARD_APR: 0.42,
  MINIMUM_DUE_RATE: 0.05, // 5% of statement balance
  MINIMUM_DUE_FLOOR: 200,
  SAVINGS_ANNUAL_RATE: 0.10, // 10% p.a. compounding
  SAVINGS_MONTHLY_RATE: 0.10 / 12,
  CREDIT_SCORE_MIN: 300,
  CREDIT_SCORE_MAX: 900,
  INITIAL_CREDIT_SCORE: 720,
  SAFETY_SCORE_MIN: 0,
  SAFETY_SCORE_MAX: 100,
  INITIAL_SAFETY_SCORE: 100,
  UPI_SCAM_AMOUNT: 3500,
  CYBERCRIME_HELPLINE: '1930',
  CYBERCRIME_PORTAL: 'cybercrime.gov.in',
  API_TIMEOUT_MS: 2000,
};

export const JARGON_TERMS = [
  {
    id: 'apr',
    term: 'APR',
    aliases: ['apr', '42% apr', 'annual percentage rate'],
    category: 'Credit',
    definition:
      'Annual Percentage Rate is the yearly interest cost charged on unpaid credit card balances, typically 36%–42% in India.',
    analogy:
      'Like borrowing ₹100 from a friend who charges ₹3.50 extra every single month until you return every rupee.',
  },
  {
    id: 'minimum-due',
    term: 'Minimum Due',
    aliases: ['minimum due', 'min due'],
    category: 'Credit',
    definition:
      'The tiny ~5% payment that prevents a late fee, while leaving the remaining 95% to pile up heavy interest.',
    analogy:
      'Paying just the cover charge to avoid getting kicked out while your restaurant tab keeps growing with interest.',
  },
  {
    id: 'upi-collect-request',
    term: 'UPI Collect Request',
    aliases: ['upi collect request', 'upi pin', 'upi qr'],
    category: 'Safety',
    definition:
      'A payment pull request asking you to approve money leaving your bank account. Receiving money never requires entering your UPI PIN.',
    analogy:
      'You never hand over your house key just to receive a courier parcel at your door.',
  },
  {
    id: 'cibil-utilization',
    term: 'CIBIL Utilization',
    aliases: ['cibil utilization', 'credit utilization', 'cibil'],
    category: 'Credit',
    definition:
      'The percentage of your total credit limit currently used. Staying under 30% keeps your CIBIL credit score healthy.',
    analogy:
      'Using ₹3,000 of a ₹10,000 limit looks calm and disciplined; maxing out ₹9,500 signals cash stress to lenders.',
  },
  {
    id: 'compounding',
    term: 'Compounding',
    aliases: ['compounding', 'compound interest'],
    category: 'Savings',
    definition:
      'Earning returns not only on your original savings, but also on the interest those savings already earned earlier.',
    analogy:
      'A snowball rolling downhill: each turn picks up more snow on top of the snow already stuck to it.',
  },
  {
    id: '50-30-20-rule',
    term: '50-30-20 Rule',
    aliases: ['50-30-20', '50-30-20 rule'],
    category: 'Budgeting',
    definition:
      'A simple budget split: 50% for essentials like rent and food, 30% for wants, and 20% for savings.',
    analogy:
      'Dividing your lunch plate before eating so dessert never crowds out your main meal.',
  },
  {
    id: 'index-sip',
    term: 'Index SIP',
    aliases: ['index sip', 'rd/index sip', 'sip'],
    category: 'Savings',
    definition:
      'Systematic Investment Plan: automating a fixed monthly amount into a low-cost market index fund to build steady wealth.',
    analogy:
      'Setting an automatic alarm that moves ₹2,500 into your future jar before you can spend it on snacks.',
  },
  {
    id: 'emergency-buffer',
    term: 'Emergency Buffer',
    aliases: ['emergency buffer', 'emergency fund'],
    category: 'Resilience',
    definition:
      'Cash set aside solely for surprise crises like phone repairs or medical bills so you avoid high-interest debt.',
    analogy:
      'Carrying a spare umbrella in your backpack—boring on sunny days, priceless when a sudden storm hits.',
  },
];

export const JARGON_MAP = JARGON_TERMS.reduce((acc, entry) => {
  acc[entry.term.toLowerCase()] = entry;
  entry.aliases.forEach((alias) => {
    acc[alias.toLowerCase()] = entry;
  });
  return acc;
}, {});
