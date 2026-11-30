// ===== Store settings – edit here =====
export const STORE = {
  name: 'נועמייקר',
  // Orders arrive on WhatsApp at this number (international format, no +)
  whatsapp: '972552423571',
  whatsappDisplay: '055-242-3571',
  payment: 'פייבוקס יאנג',
  deliveryArea: 'קיבוץ',
};

// Store categories (the inventory categories are mapped to these in scripts/build-products.py)
export const CATEGORIES = [
  { id: 'all',      label: 'הכל',               emoji: '✨', art: '/assets/brand/logo-sticker.webp' },
  { id: 'kitchen',  label: 'מטבח',              emoji: '🍳', art: '/assets/categories/kitchen.webp' },
  { id: 'home',     label: 'בית ועיצוב',         emoji: '🏠', art: '/assets/categories/home.webp' },
  { id: 'bath',     label: 'אמבטיה',            emoji: '🛁', art: '/assets/categories/bath.webp' },
  { id: 'entrance', label: 'כניסה ומדפים',       emoji: '🔑', art: '/assets/categories/entrance.webp' },
  { id: 'jewelry',  label: 'תכשיטים ואקססוריז',  emoji: '💍', art: '/assets/categories/jewelry.webp' },
  { id: 'fidget',   label: "לילדים: פידג'טים",   emoji: '🌀', art: '/assets/categories/fidget.webp' },
  { id: 'flexi',    label: 'לילדים: דמויות זזות', emoji: '🐉', art: '/assets/categories/flexi.webp' },
];

// Supabase (orders + workshop colors). The publishable key is safe to ship in the browser;
// access is enforced by Row Level Security in the database.
export const SUPABASE = {
  url: 'https://ebztdhtujhoowguuhduu.supabase.co',
  key: 'sb_publishable_NxKMVyiAlcQl2BdOzOrBzw_aKEECsAL',
};

// PostHog analytics & monitoring (project "Noamaker"). The project key is public by design.
export const POSTHOG = {
  key: 'phc_tZ2S9ky3TEcA9j2jxDRftkWL4GxwhLJPh6iPbcGsEaUU',
  host: 'https://us.i.posthog.com',
};
