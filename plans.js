// Same catalog the storefront renders. In production this would live in a
// database or be pulled live from your eSIM provider's catalog endpoint.
// The `providerPlanId` field is what you'd pass to the real provider's API
// to provision that exact plan — placeholders for now.

const plans = {
  jp_5gb_7d:   { country: 'Japan',            flag: '🇯🇵', data: '5 GB',  validity: '7 days',  price: 1200, providerPlanId: 'airalo_jp_5gb_7d' },
  kr_3gb_5d:   { country: 'South Korea',      flag: '🇰🇷', data: '3 GB',  validity: '5 days',  price: 900,  providerPlanId: 'airalo_kr_3gb_5d' },
  th_10gb_14d: { country: 'Thailand',         flag: '🇹🇭', data: '10 GB', validity: '14 days', price: 1500, providerPlanId: 'airalo_th_10gb_14d' },
  id_8gb_10d:  { country: 'Indonesia',        flag: '🇮🇩', data: '8 GB',  validity: '10 days', price: 1300, providerPlanId: 'airalo_id_8gb_10d' },
  fr_10gb_14d: { country: 'France',           flag: '🇫🇷', data: '10 GB', validity: '14 days', price: 1700, providerPlanId: 'airalo_fr_10gb_14d' },
  it_8gb_10d:  { country: 'Italy',            flag: '🇮🇹', data: '8 GB',  validity: '10 days', price: 1500, providerPlanId: 'airalo_it_8gb_10d' },
  gb_6gb_10d:  { country: 'United Kingdom',   flag: '🇬🇧', data: '6 GB',  validity: '10 days', price: 1400, providerPlanId: 'airalo_gb_6gb_10d' },
  pt_5gb_7d:   { country: 'Portugal',         flag: '🇵🇹', data: '5 GB',  validity: '7 days',  price: 1100, providerPlanId: 'airalo_pt_5gb_7d' },
  us_8gb_10d:  { country: 'United States',    flag: '🇺🇸', data: '8 GB',  validity: '10 days', price: 1900, providerPlanId: 'airalo_us_8gb_10d' },
  mx_6gb_10d:  { country: 'Mexico',           flag: '🇲🇽', data: '6 GB',  validity: '10 days', price: 1300, providerPlanId: 'airalo_mx_6gb_10d' },
  br_5gb_7d:   { country: 'Brazil',           flag: '🇧🇷', data: '5 GB',  validity: '7 days',  price: 1400, providerPlanId: 'airalo_br_5gb_7d' },
  global_90:   { country: 'Global 90',        flag: '🌐', data: '20 GB', validity: '30 days', price: 5900, providerPlanId: 'airalo_global_90' },
  europe_reg:  { country: 'Europe Regional',  flag: '🌍', data: '15 GB', validity: '21 days', price: 3400, providerPlanId: 'airalo_europe_reg' },
  asia_reg:    { country: 'Asia Regional',    flag: '🌏', data: '12 GB', validity: '21 days', price: 2900, providerPlanId: 'airalo_asia_reg' },
};

// price is in cents (USD) — Stripe wants the smallest currency unit.

module.exports = { plans };
