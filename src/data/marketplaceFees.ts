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
  | 'temu';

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
};

export const ALL_MONITORED_MARKETPLACES: MarketplaceFeeConfig[] =
  Object.values(MARKETPLACE_FEES);
