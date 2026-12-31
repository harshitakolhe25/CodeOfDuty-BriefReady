/**
 * Sample client messages across different industries so anyone can test quickly.
 * Picking a sample only fills the input box — clicking Analyze sends it to the
 * real Express backend and Google Gemini API.
 */
export const SAMPLE_REQUESTS = [
  {
    id: 'northstar-outfitters',
    label: 'Northstar Outfitters',
    domain: 'E-Commerce',
    badge: 'Flagship Sample',
    description: 'Indian clothing store brief with undecided payment gateway, admin dashboard, and shipping/budget gaps.',
    prompt:
      'We run a growing clothing brand called Northstar Outfitters and need a modern, responsive e-commerce website to sell online across India. Customers should be able to browse products by category, size, and color, and pay using commonly used payment methods in India, though we are not sure which payment gateway would be best. We also want a secure admin dashboard that non-technical staff can use to manage products, inventory, and orders. The design should feel clean and trustworthy. We would like to launch within 6 weeks, and we will decide on courier partners, shipping charges, delivery timelines, and our final budget after seeing your plan.',
    projectHint: 'Indian D2C apparel brand selling directly to online shoppers.',
  },
  {
    id: 'ecommerce-clothing',
    label: 'Quick Clothing Store',
    domain: 'E-Commerce',
    badge: 'Vague Brief',
    description: 'Short brief with fuzzy words like "modern" and a tight two-week deadline.',
    prompt:
      'Build a modern e-commerce website for my clothing business. It should have a simple design and be completed within two weeks.',
    projectHint: 'Clothing retail store targeting online shoppers.',
  },
  {
    id: 'telehealth-portal',
    label: 'Clinic Booking Portal',
    domain: 'Healthcare',
    badge: 'Cross-Domain',
    description: 'Doctors, symptom forms, video calls, SMS reminders, and patient privacy.',
    prompt:
      'Create a clinic appointment and patient intake portal where doctors can review symptom forms before video visits, patients get SMS reminders, and records stay private. Need it live before next quarter.',
    projectHint: 'Outpatient medical clinic serving returning and new patients.',
  },
  {
    id: 'contradictory-field-app',
    label: 'Offline + Live Driver App',
    domain: 'Logistics',
    badge: 'Contradiction Test',
    description: 'Asks for offline-only AND live GPS tracking at the same time.',
    prompt:
      'We need a lightweight delivery driver app that works completely offline with zero mobile data usage, yet shows dispatchers live GPS locations and instant chat updates every second. Keep infrastructure free and make it enterprise-grade in 10 days.',
    projectHint: 'Regional courier fleet operations.',
  },
];

export const BEFORE_AFTER_EXAMPLE = {
  rawRequest:
    'We want commonly used payment methods in India, though we are not sure which payment gateway would be best. Also a secure admin dashboard for non-technical staff.',
  typicalAiMistake: [
    'Assumes Razorpay/Stripe is already selected without asking',
    'Labels role-based access control (RBAC) & PCI-DSS as client-confirmed',
    'Marks Missing decisions count as 0 despite open vendor & budget choices',
    'Presents AI-proposed acceptance criteria as client-supplied facts',
  ],
  briefReadyOutput: [
    {
      status: 'confirmed',
      label: 'Support for common Indian payment methods',
      evidence: 'Exact quote: "commonly used payment methods in India"',
    },
    {
      status: 'missing',
      label: 'Specific payment gateway selection',
      evidence: 'No supporting evidence found — Razorpay/Cashfree/PayU shown only as options',
    },
    {
      status: 'confirmed',
      label: 'Secure, easy-to-use admin dashboard',
      evidence: 'Exact quote: "secure admin dashboard that non-technical staff can use"',
    },
    {
      status: 'missing',
      label: 'Specific user roles & permissions (RBAC)',
      evidence: 'Not specified — kept as Missing / AI-Proposed pending approval',
    },
  ],
};
