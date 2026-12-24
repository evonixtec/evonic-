export type MarketplaceFeeId =
  | 'depop'
  | 'poshmark'
  | 'mercari'
  | 'etsy'
  | 'ebay'
  | 'amazon-fba'
  | 'tiktok-shop'
  | 'shopify'
  | 'stripe'
  | 'temu'
  | 'uk-vat'
  | 'ebay-uk'
  | 'eu-ioss-vat';

export interface MarketplaceFeeConfig {
  id: MarketplaceFeeId;
  name: string;
  toolSlug: string;
  regionLabel: string;
  lastVerified: string;
  officialFeeUrl: string;
  officialPolicySummary: string;
  checkInterval: 'weekly';
  watchTokens: string[];
  rates: Record<string, number | string>;
}

/**
 * Single centralized source of truth for marketplace seller fee schedules
 * and weekly official-policy monitoring.
 *
 * Update numeric rates here ONLY after reviewing alerts from:
 *   npm run check-fees   (scripts/check-marketplace-fees.ts)
 *   .github/workflows/weekly-fee-check.yml
 */
export const MARKETPLACE_FEES_LAST_VERIFIED = '2026-12-23';

export const MARKETPLACE_FEES: Record<MarketplaceFeeId, MarketplaceFeeConfig> = {
  depop: {
    id: 'depop',
    name: 'Depop',
    toolSlug: 'depop-fee-calculator',
    regionLabel: 'US & UK Official Schedule',
    lastVerified: '2026-12-23',
    officialFeeUrl:
      'https://depophelp.zendesk.com/hc/en-gb/articles/360001791127-What-are-Depop-s-fees-and-charges-',
    officialPolicySummary:
      '0% standard selling fee in US & UK. Payment processing applies to item + shipping + tax (US: 3.3% + $0.45; UK: 2.9% + £0.30). Optional Boosted Listing fee: 12% in US/UK (8% in AU).',
    checkInterval: 'weekly',
    watchTokens: ['3.3%', '0.45', '2.9%', '0.30', '12%', 'selling fee'],
    rates: {
      usSellingPercent: 0,
      usProcessingPercent: 3.3,
      usProcessingFixed: 0.45,
      ukSellingPercent: 0,
      ukProcessingPercent: 2.9,
      ukProcessingFixed: 0.3,
      boostedUsUkPercent: 12,
      boostedAuPercent: 8,
    },
  },
  poshmark: {
    id: 'poshmark',
    name: 'Poshmark',
    toolSlug: 'poshmark-fee-calculator',
    regionLabel: 'US Official Schedule',
    lastVerified: '2026-12-23',
    officialFeeUrl: 'https://poshmark.com/posh_guide/how_it_works',
    officialPolicySummary:
      'Flat $2.95 commission on sales under $15; 20% commission on sales of $15 or more. No separate payment processing fee. Standard USPS Ground Advantage shipping (up to 5 lbs) is $6.49 paid by the buyer.',
    checkInterval: 'weekly',
    watchTokens: ['2.95', '20%', '$15', 'commission', 'shipping'],
    rates: {
      thresholdUsd: 15,
      flatFeeUnderThreshold: 2.95,
      percentAtOrAboveThreshold: 20,
      paymentProcessingPercent: 0,
      paymentProcessingFixed: 0,
      standardShippingUsd: 6.49,
      payoutHoldDaysAfterDelivery: 3,
      overweight5to10LbUsd: 5.0,
      overweight10to15LbUsd: 10.0,
    },
  },
  mercari: {
    id: 'mercari',
    name: 'Mercari',
    toolSlug: 'mercari-fee-calculator',
    regionLabel: 'US Official Schedule (Effective Jan 6, 2025)',
    lastVerified: '2026-12-23',
    officialFeeUrl: 'https://www.mercari.com/us/help_center/article/169/',
    officialPolicySummary:
      'Flat 10% selling fee charged on completed item price + buyer-paid shipping. No separate payment processing fee for sellers. Buyers pay a 3.6% Buyer Protection fee. Standard ACH deposit is free; Instant Pay is $3.',
    checkInterval: 'weekly',
    watchTokens: ['10%', '3.6%', 'selling fee', 'buyer protection', 'instant pay'],
    rates: {
      sellerSellingFeePercent: 10,
      sellerProcessingPercent: 0,
      sellerProcessingFixed: 0,
      buyerProtectionPercent: 3.6,
      listingFeeUsd: 0,
      standardAchFeeUsd: 0,
      instantPayFeeUsd: 3.0,
    },
  },
  etsy: {
    id: 'etsy',
    name: 'Etsy',
    toolSlug: 'etsy-fee-calculator',
    regionLabel: 'Global (US / UK / EU / Cross-Border)',
    lastVerified: '2026-12-23',
    officialFeeUrl: 'https://www.etsy.com/legal/fees/',
    officialPolicySummary:
      '$0.20 USD listing fee, 6.5% transaction fee on item + shipping + gift wrap, regional Etsy Payments processing (US 3.0% + $0.25, UK 4.0% + £0.20, EU 4.0% + €0.30), and optional/mandatory Offsite Ads (15% / 12%, $100 cap).',
    checkInterval: 'weekly',
    watchTokens: ['0.20', '6.5%', '3%', '0.25', '15%', '12%'],
    rates: {
      listingFeeUsd: 0.2,
      transactionFeePercent: 6.5,
      usProcessingPercent: 3.0,
      usProcessingFixed: 0.25,
      ukProcessingPercent: 4.0,
      ukProcessingFixed: 0.2,
      euProcessingPercent: 4.0,
      euProcessingFixed: 0.3,
      offsiteAdsUnder10kPercent: 15,
      offsiteAdsOver10kPercent: 12,
      offsiteAdsCapUsd: 100,
    },
  },
  ebay: {
    id: 'ebay',
    name: 'eBay',
    toolSlug: 'ebay-fee-calculator',
    regionLabel: 'US & Global Marketplaces',
    lastVerified: '2026-12-23',
    officialFeeUrl:
      'https://www.ebay.com/help/selling/fees-credits-invoices/selling-fees?id=4822',
    officialPolicySummary:
      'Category-based final value fee percentage on total sale (item + shipping + tax) plus fixed per-order fee ($0.30 / $0.40 depending on order total).',
    checkInterval: 'weekly',
    watchTokens: ['final value', '0.30', '0.40', 'insertion'],
    rates: {
      typicalFinalValuePercent: 13.6,
      fixedFeeLowOrderUsd: 0.3,
      fixedFeeStandardOrderUsd: 0.4,
    },
  },
  'amazon-fba': {
    id: 'amazon-fba',
    name: 'Amazon FBA',
    toolSlug: 'amazon-fba-calculator',
    regionLabel: 'Amazon US Seller Pricing',
    lastVerified: '2026-12-23',
    officialFeeUrl: 'https://sell.amazon.com/pricing',
    officialPolicySummary:
      'Category referral fees (commonly 8%–15%), FBA size/weight fulfillment fees, storage fees, and optional Professional seller plan ($39.99/mo).',
    checkInterval: 'weekly',
    watchTokens: ['39.99', 'referral', 'fulfillment', '15%'],
    rates: {
      professionalPlanMonthlyUsd: 39.99,
      typicalReferralPercent: 15,
    },
  },
  'tiktok-shop': {
    id: 'tiktok-shop',
    name: 'TikTok Shop',
    toolSlug: 'tiktok-shop-fee-calculator',
    regionLabel: 'UK & US Seller Academy',
    lastVerified: '2026-12-23',
    officialFeeUrl:
      'https://seller-us.tiktok.com/university/essay?knowledge_id=6837901795821314',
    officialPolicySummary:
      'Referral/commission fee rates vary by market and category (verify current US/UK rates directly inside TikTok Shop Seller Center).',
    checkInterval: 'weekly',
    watchTokens: ['referral', 'commission', 'fee', '6%'],
    rates: {
      usReferralPercent: 6,
      ukCommissionPercent: 9,
    },
  },
  shopify: {
    id: 'shopify',
    name: 'Shopify',
    toolSlug: 'shopify-fee-calculator',
    regionLabel: 'Global Storefront Plans',
    lastVerified: '2026-12-23',
    officialFeeUrl: 'https://www.shopify.com/pricing',
    officialPolicySummary:
      'Monthly subscription plus Shopify Payments card rate (starting around 2.9% + $0.30 on Basic US) or third-party gateway transaction fees.',
    checkInterval: 'weekly',
    watchTokens: ['2.9%', '30', 'Basic', 'Shopify'],
    rates: {
      basicCardPercent: 2.9,
      basicCardFixedUsd: 0.3,
    },
  },
  stripe: {
    id: 'stripe',
    name: 'Stripe',
    toolSlug: 'stripe-fee-calculator',
    regionLabel: 'US Standard Online Cards',
    lastVerified: '2026-12-23',
    officialFeeUrl: 'https://stripe.com/pricing',
    officialPolicySummary:
      'Standard domestic online card processing in the US is 2.9% + $0.30 per successful charge; international cards and currency conversion carry additional fees.',
    checkInterval: 'weekly',
    watchTokens: ['2.9%', '30', 'international', 'currency'],
    rates: {
      usCardPercent: 2.9,
      usCardFixedUsd: 0.3,
      internationalExtraPercent: 1.5,
      currencyConversionExtraPercent: 1.0,
    },
  },
  temu: {
    id: 'temu',
    name: 'Temu',
    toolSlug: 'temu-seller-calculator',
    regionLabel: 'Global Seller Center',
    lastVerified: '2026-12-23',
    officialFeeUrl: 'https://seller.temu.com/',
    officialPolicySummary:
      'Seller fees vary by semi-managed vs. fully-managed contract, category, and destination logistics terms—confirm live rates inside your Temu Seller Center.',
    checkInterval: 'weekly',
    watchTokens: ['Temu', 'Seller', 'commission'],
    rates: {
      typicalApparelPercent: 10,
      typicalHomePercent: 8,
    },
  },
  'uk-vat': {
    id: 'uk-vat',
    name: 'UK HMRC VAT',
    toolSlug: 'uk-vat-calculator',
    regionLabel: 'GOV.UK Official VAT Rates',
    lastVerified: '2026-12-24',
    officialFeeUrl: 'https://www.gov.uk/vat-rates',
    officialPolicySummary:
      'UK VAT rates set by HM Revenue & Customs (HMRC): Standard rate 20% (most goods and services), Reduced rate 5% (some goods and services such as home energy and children’s car seats), and Zero rate 0% (zero-rated goods such as most food and children’s clothes).',
    checkInterval: 'weekly',
    watchTokens: ['20%', '5%', '0%', 'Standard rate', 'Reduced rate', 'Zero rate'],
    rates: {
      standardPercent: 20,
      reducedPercent: 5,
      zeroPercent: 0,
    },
  },
  'ebay-uk': {
    id: 'ebay-uk',
    name: 'eBay UK',
    toolSlug: 'ebay-uk-fee-calculator',
    regionLabel: 'ebay.co.uk Official Schedule',
    lastVerified: '2026-12-24',
    officialFeeUrl:
      'https://www.ebay.co.uk/help/selling/fees-credits-invoices/fees-business-sellers?id=4809',
    officialPolicySummary:
      'UK private sellers pay £0 final value fee on most categories (300 free listings/month; 35p extra; Buyer Protection fee applies in displayed price). Business sellers pay category-based final value fees on total sale (item + postage + tax), a per-order fee (£0.30 up to £10; £0.40 above £10), and a 0.35% regulatory operating fee (excl. VAT).',
    checkInterval: 'weekly',
    watchTokens: ['final value fee', 'regulatory operating fee', 'per order', 'business sellers'],
    rates: {
      businessDefaultFvfPercent: 12.8,
      regulatoryOperatingPercent: 0.35,
      perOrderFeeThresholdGbp: 10,
      perOrderFeeLowGbp: 0.3,
      perOrderFeeStandardGbp: 0.4,
      privateFvfPercent: 0,
      privateFreeListingsMonthly: 300,
      privateExtraListingGbp: 0.35,
      sellerFeeVatPercent: 20,
    },
  },
  'eu-ioss-vat': {
    id: 'eu-ioss-vat',
    name: 'EU IOSS & VAT',
    toolSlug: 'eu-ioss-vat-calculator',
    regionLabel: 'European Commission Official Portal',
    lastVerified: '2026-12-24',
    officialFeeUrl:
      'https://europa.eu/youreurope/business/taxation/vat/vat-rules-rates/index_en.htm',
    officialPolicySummary:
      'EU Import One-Stop Shop (IOSS) covers B2C imports of goods with an intrinsic value of €150 or less (excluding separately stated shipping). VAT is charged at checkout using the destination EU member state’s VAT rate. EU reforms introduce customs changes from July 2026 and are scheduled to remove the €150 IOSS threshold on 1 July 2028.',
    checkInterval: 'weekly',
    watchTokens: ['VAT', '15%', 'standard rate', 'reduced'],
    rates: {
      iossThresholdEur: 150,
      plannedThresholdRemovalDate: '2028-07-01',
    },
  },
};

export interface EuVatRateEntry {
  code: string;
  country: string;
  standardRate: number;
  note?: string;
}

/**
 * Standard VAT rates across all 27 EU member states (checked against official
 * EU / national tax authority announcements). Always confirm product-specific
 * reduced rates on the official European Commission TEDB database:
 * https://ec.europa.eu/taxation_customs/tedb/
 */
export const EU_VAT_RATES_OFFICIAL: EuVatRateEntry[] = [
  { code: 'AT', country: 'Austria', standardRate: 20 },
  { code: 'BE', country: 'Belgium', standardRate: 21 },
  { code: 'BG', country: 'Bulgaria', standardRate: 20 },
  { code: 'HR', country: 'Croatia', standardRate: 25 },
  { code: 'CY', country: 'Cyprus', standardRate: 19 },
  { code: 'CZ', country: 'Czechia', standardRate: 21 },
  { code: 'DK', country: 'Denmark', standardRate: 25 },
  { code: 'EE', country: 'Estonia', standardRate: 24, note: 'Updated from 22% (July 2025)' },
  { code: 'FI', country: 'Finland', standardRate: 25.5, note: 'Updated from 24% (Sep 2024)' },
  { code: 'FR', country: 'France', standardRate: 20 },
  { code: 'DE', country: 'Germany', standardRate: 19 },
  { code: 'EL', country: 'Greece', standardRate: 24 },
  { code: 'HU', country: 'Hungary', standardRate: 27 },
  { code: 'IE', country: 'Ireland', standardRate: 23 },
  { code: 'IT', country: 'Italy', standardRate: 22 },
  { code: 'LV', country: 'Latvia', standardRate: 21 },
  { code: 'LT', country: 'Lithuania', standardRate: 21 },
  { code: 'LU', country: 'Luxembourg', standardRate: 17 },
  { code: 'MT', country: 'Malta', standardRate: 18 },
  { code: 'NL', country: 'Netherlands', standardRate: 21 },
  { code: 'PL', country: 'Poland', standardRate: 23 },
  { code: 'PT', country: 'Portugal', standardRate: 23 },
  { code: 'RO', country: 'Romania', standardRate: 21, note: 'Updated from 19% (Aug 2025)' },
  { code: 'SK', country: 'Slovakia', standardRate: 23, note: 'Updated from 20% (Jan 2025)' },
  { code: 'SI', country: 'Slovenia', standardRate: 22 },
  { code: 'ES', country: 'Spain', standardRate: 21 },
  { code: 'SE', country: 'Sweden', standardRate: 25 },
];

export interface EbayUkCategoryPreset {
  id: string;
  label: string;
  fvfPercent: number;
  note: string;
}

/**
 * Editable reference presets for eBay UK business sellers. Because exact
 * business seller rates depend on category and Shop subscription tier, sellers
 * can override the percentage directly to match their live Seller Centre table.
 */
export const EBAY_UK_CATEGORY_PRESETS: EbayUkCategoryPreset[] = [
  { id: 'most', label: 'Most Categories (12.8% baseline)', fvfPercent: 12.8, note: 'Verify exact category & Shop rate on ebay.co.uk' },
  { id: 'custom-9-9', label: 'Select / Discounted Categories (9.9%)', fvfPercent: 9.9, note: 'Common lower-tier business reference' },
  { id: 'custom-10-9', label: 'Select Electronics / Tech (10.9%)', fvfPercent: 10.9, note: 'Adjust to match your exact eBay Shop rate' },
  { id: 'custom-11-9', label: 'Select Apparel / Home (11.9%)', fvfPercent: 11.9, note: 'Adjust to match your exact eBay Shop rate' },
  { id: 'custom-12-9', label: 'Higher-Tier Categories (12.9%)', fvfPercent: 12.9, note: 'Adjust if your category specifies another rate' },
];

export const ALL_MONITORED_MARKETPLACES: MarketplaceFeeConfig[] =
  Object.values(MARKETPLACE_FEES);
