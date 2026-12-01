export const SITE_CONFIG = {
  // 1. برانڈ کی بنیادی شناخت
  brand: {
    name: 'Drelvix',
    tagline: '24/7 Frontend, Mobile & Runtime Guard',
    domain: 'https://drelvix.com',
  },

  // 2. رابطہ اور سپورٹ (پرانے صفحات کے لیے برقرار)
  supportEmail: 'ali.webxray@gmail.com',
  whatsappNumber: 'https://wa.me/qr/2AMP6KKBNIIYH1',

  // 3. تینوں پرائسنگ پلانز کا مرکزی ریکارڈ
  pricing: {
    selfServe: {
      id: 'self-serve-29',
      name: 'Self-Serve Audit',
      price: 29,
      billing: 'one-time',
    },
    fixSprint: {
      id: 'bug-fix-499',
      name: 'Bug Fix Sprint',
      price: 499,
      billing: 'fixed sprint',
      deliveryHours: 48,
    },
    fullGuard: {
      id: 'guard-799',
      name: '24/7 Full Guard',
      price: 799,
      billing: 'month',
    },
  },

  // 4. اسکینر انجن کے بنیادی اصول
  engineRules: {
    freeHintsPerWeek: 2,
    freeLimitCooldownDays: 7,
    mobileViewports: [
      { label: 'Android Compact (360×800)', width: 360, height: 800 },
      { label: 'iPhone 14 / 15 (390×844)', width: 390, height: 844 },
      { label: 'iPhone Pro Max (430×932)', width: 430, height: 932 },
    ],
  },
} as const;
