import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Search,
  TrendingUp,
  TrendingDown,
  Minus,
  Flame,
  Calendar,
  Copy,
  Check,
  Download,
  ArrowUpDown,
  ArrowRight,
  Calculator,
  AlertCircle,
  Globe,
  Tag,
  Sparkles,
  RefreshCw,
  Info,
  Link2,
  ClipboardCheck,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  MessageSquare,
} from 'lucide-react';
import { NavPageId } from '../types';
import { COMPANY_INFO } from '../data/content';

type TrendGeo = 'US' | 'GB' | 'CA' | 'AU' | 'DE' | 'GLOBAL';
type TrendTimeframe = '90d' | '12m' | '5y';
type MomentumBadge =
  | 'Breakout (+200%+)'
  | 'Rising'
  | 'Seasonal'
  | 'Steady'
  | 'Declining';

interface TrendPoint {
  label: string;
  dateIso: string;
  value: number;
}

interface RegionalInterestItem {
  region: string;
  code: string;
  score: number;
}

interface KeywordOpportunityRow {
  keyword: string;
  source:
    | 'Etsy Autocomplete'
    | 'Google Trends Rising'
    | 'Google Trends Top'
    | 'Buyer Intent Expansion';
  intent:
    | 'Gift'
    | 'Custom / Personalized'
    | 'Digital / Printable'
    | 'Buyer Long-Tail'
    | 'Core Niche';
  momentum: MomentumBadge;
  growthLabel: string;
  demandScore: number;
  competitionLevel: 'Low' | 'Medium' | 'High';
  opportunityScore: number;
}

interface CompetitionMetrics {
  estimatedListings: number;
  competitionLevel: 'Low' | 'Medium' | 'High';
  minPriceUsd: number;
  medianPriceUsd: number;
  maxPriceUsd: number;
  bestsellerDensityPercent: number;
  starSellerDensityPercent: number;
  source: 'live_etsy_page1' | 'market_signal_estimate';
}

interface EtsyTrendResponse {
  keyword: string;
  geo: TrendGeo;
  timeframe: TrendTimeframe;
  cached: boolean;
  cacheTtlHours: number;
  fetchedAt: string;
  responseTimeMs: number;
  trendsSource: 'live_google_trends' | 'live_search_signals';
  autocompleteSource: 'live_etsy_and_search' | 'live_search_suggest';
  trendScore: number;
  momentum: MomentumBadge;
  momentumDeltaPercent: number;
  opportunityScore: number;
  opportunityFlag:
    | 'High Demand / Low Competition'
    | 'Strong Niche'
    | 'Balanced Market'
    | 'Crowded Niche';
  interestOverTime: TrendPoint[];
  regionalInterest: RegionalInterestItem[];
  competition: CompetitionMetrics;
  keywords: KeywordOpportunityRow[];
  dataNotes: string;
}

interface EtsyListingKitResponse {
  keyword: string;
  geo: TrendGeo;
  seoTitle: string;
  seoTitleLength: number;
  tags: string[];
  uniqueWordCount: number;
  buyerAngle: string;
  pricingNote: string;
  cached: boolean;
  generatedAt: string;
}

interface EtsyAuditRewriteResponse {
  seoTitle: string;
  seoTitleLength: number;
  tags: string[];
  uniqueWordCount: number;
  improvements: string[];
  generatedAt: string;
}

const VALID_GEOS: ReadonlyArray<TrendGeo> = ['US', 'GB', 'CA', 'AU', 'DE', 'GLOBAL'];
const VALID_TIMEFRAMES: ReadonlyArray<TrendTimeframe> = ['90d', '12m', '5y'];

function readInitialUrlParams(): {
  q: string;
  geo: TrendGeo;
  timeframe: TrendTimeframe;
  tab: 'trends' | 'grader';
} {
  if (typeof window === 'undefined') {
    return { q: 'custom pet portrait', geo: 'US', timeframe: '12m', tab: 'trends' };
  }
  const params = new URLSearchParams(window.location.search);
  const rawQ = (params.get('q') || '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
  const rawGeo = (params.get('geo') || '').toUpperCase();
  const rawTf = (params.get('timeframe') || '').toLowerCase();
  const rawTab = (params.get('tab') || '').toLowerCase();

  return {
    q: rawQ.length >= 2 ? rawQ : 'custom pet portrait',
    geo: VALID_GEOS.includes(rawGeo as TrendGeo) ? (rawGeo as TrendGeo) : 'US',
    timeframe: VALID_TIMEFRAMES.includes(rawTf as TrendTimeframe)
      ? (rawTf as TrendTimeframe)
      : '12m',
    tab: rawTab === 'grader' ? 'grader' : 'trends',
  };
}

interface EtsyTrendFinderProps {
  onNavigatePage?: (page: NavPageId, subTarget?: string) => void;
}

const GEO_OPTIONS: Array<{ value: TrendGeo; label: string }> = [
  { value: 'US', label: 'United States (US)' },
  { value: 'GB', label: 'United Kingdom (UK)' },
  { value: 'CA', label: 'Canada (CA)' },
  { value: 'AU', label: 'Australia (AU)' },
  { value: 'DE', label: 'Germany (DE)' },
  { value: 'GLOBAL', label: 'Global (Worldwide)' },
];

const QUICK_NICHES = [
  'custom pet portrait',
  'personalized leather wallet',
  'printable wedding invite',
  'embroidered linen apron',
  'wooden desk organizer',
  'minimalist birthstone ring',
];

interface HolidayEvent {
  name: string;
  month: number; // 1..12
  day: number;
  leadDaysOptimal: number;
  seedNiche: string;
  note: string;
}

const ETSY_HOLIDAY_CALENDAR: HolidayEvent[] = [
  {
    name: 'Christmas Rush & Digital Gifts',
    month: 12,
    day: 25,
    leadDaysOptimal: 45,
    seedNiche: 'printable christmas gift',
    note: 'Instant downloads & rush personalized ornaments convert strongest in final 30 days.',
  },
  {
    name: 'New Year Planners & Organization',
    month: 1,
    day: 1,
    leadDaysOptimal: 60,
    seedNiche: 'digital planner 2027',
    note: 'Digital Notion/GoodNotes planners, habit trackers & wall calendars peak late Dec–Jan.',
  },
  {
    name: "Valentine's Day Gifts",
    month: 2,
    day: 14,
    leadDaysOptimal: 75,
    seedNiche: 'personalized valentine gift',
    note: 'Primary 60–90 day listing window: custom jewelry, couples portraits & leather gifts.',
  },
  {
    name: "St. Patrick's Day Apparel & Decor",
    month: 3,
    day: 17,
    leadDaysOptimal: 75,
    seedNiche: 'embroidered shamrock sweatshirt',
    note: 'Apparel, sublimation PNGs & party printables ramp up 8 weeks prior.',
  },
  {
    name: 'Easter & Spring Home Decor',
    month: 4,
    day: 12,
    leadDaysOptimal: 75,
    seedNiche: 'personalized easter basket tag',
    note: 'Laser-cut wooden basket tags, linen table runners & pastel nursery items.',
  },
  {
    name: "Mother's Day (US / CA / AU)",
    month: 5,
    day: 10,
    leadDaysOptimal: 85,
    seedNiche: 'custom birth flower necklace',
    note: 'Second largest Etsy gifting spike after Q4 — publish listings 60–90 days ahead.',
  },
  {
    name: "Father's Day Gifts",
    month: 6,
    day: 21,
    leadDaysOptimal: 80,
    seedNiche: 'engraved leather wallet dad',
    note: 'Engraved leather, BBQ tools & custom workshop signs lead June orders.',
  },
  {
    name: 'Back to School & Teacher Gifts',
    month: 8,
    day: 25,
    leadDaysOptimal: 75,
    seedNiche: 'personalized teacher tote bag',
    note: 'Custom classroom decor, desk name plates & printable study kits.',
  },
  {
    name: 'Halloween Costumes & Party Decor',
    month: 10,
    day: 31,
    leadDaysOptimal: 90,
    seedNiche: 'vintage halloween sweatshirt',
    note: 'Listings indexed by August capture the bulk of September–October search volume.',
  },
];

function sanitizeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

function downloadCsvFile(filename: string, rows: Array<Array<string | number>>): void {
  const csvBody = rows.map((r) => r.map(sanitizeCsvCell).join(',')).join('\n');
  const blob = new Blob([csvBody], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function getMomentumTone(momentum: MomentumBadge): {
  textClass: string;
  borderClass: string;
  bgClass: string;
} {
  switch (momentum) {
    case 'Breakout (+200%+)':
      return {
        textClass: 'text-emerald-300',
        borderClass: 'border-emerald-500/40',
        bgClass: 'bg-emerald-500/10',
      };
    case 'Rising':
      return {
        textClass: 'text-teal-300',
        borderClass: 'border-teal-500/35',
        bgClass: 'bg-teal-500/10',
      };
    case 'Seasonal':
      return {
        textClass: 'text-amber-300',
        borderClass: 'border-amber-500/35',
        bgClass: 'bg-amber-500/10',
      };
    case 'Declining':
      return {
        textClass: 'text-red-300',
        borderClass: 'border-red-500/35',
        bgClass: 'bg-red-500/10',
      };
    default:
      return {
        textClass: 'text-slate-300',
        borderClass: 'border-slate-700',
        bgClass: 'bg-slate-800/70',
      };
  }
}

const MetricInfoTooltip: React.FC<{ label: string; content: string }> = ({
  label,
  content,
}) => {
  const [open, setOpen] = useState(false);

  return (
    <span
      className="relative inline-flex items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        aria-label={`About ${label}`}
        aria-expanded={open}
        className="inline-flex items-center justify-center w-4 h-4 rounded-full text-slate-400 hover:text-white focus:outline-none focus:text-white transition-colors cursor-pointer"
      >
        <Info className="w-3.5 h-3.5" />
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute z-30 left-1/2 -translate-x-1/2 bottom-full mb-2 w-60 p-2.5 rounded-lg bg-slate-900 border border-slate-700 shadow-xl text-[11px] font-normal text-slate-200 leading-relaxed pointer-events-none"
        >
          {content}
        </span>
      )}
    </span>
  );
};

export const EtsyTrendFinder: React.FC<EtsyTrendFinderProps> = ({ onNavigatePage }) => {
  const initialParams = useMemo(() => readInitialUrlParams(), []);

  const [activeTab, setActiveTab] = useState<'trends' | 'grader'>(initialParams.tab);
  const [queryInput, setQueryInput] = useState<string>(initialParams.q);
  const [geo, setGeo] = useState<TrendGeo>(initialParams.geo);
  const [timeframe, setTimeframe] = useState<TrendTimeframe>(initialParams.timeframe);
  const [shareCopied, setShareCopied] = useState<boolean>(false);

  const [trendData, setTrendData] = useState<EtsyTrendResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Interactive Chart Hover State
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Keyword Table Filter & Sort State
  const [tableFilter, setTableFilter] = useState<string>('');
  const [sourceFilter, setSourceFilter] = useState<
    'all' | 'etsy' | 'trends' | 'gift-custom' | 'digital'
  >('all');
  const [sortBy, setSortBy] = useState<'opportunityScore' | 'demandScore' | 'keyword'>(
    'opportunityScore'
  );
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');

  // One-Click AI 13-Tag Listing Kit State
  const [kitKeyword, setKitKeyword] = useState<string | null>(null);
  const [listingKit, setListingKit] = useState<EtsyListingKitResponse | null>(null);
  const [isGeneratingKit, setIsGeneratingKit] = useState<boolean>(false);
  const [kitError, setKitError] = useState<string | null>(null);
  const [copiedMode, setCopiedMode] = useState<'all' | 'tags' | 'title' | null>(null);

  // Listing SEO Grader State
  const [graderTitle, setGraderTitle] = useState<string>('');
  const [graderTagsInput, setGraderTagsInput] = useState<string>('');
  const [graderTargetKw, setGraderTargetKw] = useState<string>('');
  const [rewriteResult, setRewriteResult] = useState<EtsyAuditRewriteResponse | null>(null);
  const [isRewriting, setIsRewriting] = useState<boolean>(false);
  const [rewriteError, setRewriteError] = useState<string | null>(null);
  const [rewriteCopied, setRewriteCopied] = useState<'all' | 'tags' | 'title' | null>(null);

  const syncUrlParams = useCallback(
    (nextQ: string, nextGeo: TrendGeo, nextTf: TrendTimeframe, nextTab: 'trends' | 'grader') => {
      if (typeof window === 'undefined') return;
      try {
        const params = new URLSearchParams();
        const cleaned = nextQ.trim().slice(0, 80);
        if (cleaned.length >= 2) params.set('q', cleaned);
        params.set('geo', nextGeo);
        params.set('timeframe', nextTf);
        if (nextTab === 'grader') params.set('tab', 'grader');
        const nextUrl = `${window.location.pathname}?${params.toString()}`;
        window.history.replaceState(null, '', nextUrl);
      } catch {
        // Ignore history restrictions in sandboxed contexts
      }
    },
    []
  );

  const runSearch = useCallback(
    async (
      keywordToSearch: string,
      targetGeo: TrendGeo,
      targetTf: TrendTimeframe,
      updateBrowserUrl = true
    ) => {
      const cleaned = keywordToSearch.trim().slice(0, 80);
      if (cleaned.length < 2) {
        setErrorMsg('Enter at least 2 characters to research an Etsy niche.');
        return;
      }

      if (updateBrowserUrl) {
        syncUrlParams(cleaned, targetGeo, targetTf, 'trends');
      }

      setIsLoading(true);
      setErrorMsg(null);
      setHoveredIdx(null);

      try {
        const params = new URLSearchParams({
          q: cleaned,
          geo: targetGeo,
          timeframe: targetTf,
        });
        const res = await fetch(`/api/etsy/trends?${params.toString()}`);
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          throw new Error('Trend intelligence service is temporarily unavailable. Please try again in a moment.');
        }
        const payload = (await res.json()) as EtsyTrendResponse & { error?: string };
        if (!res.ok) {
          throw new Error(payload.error || 'Could not load trend intelligence.');
        }
        setTrendData(payload);
        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('evonix:etsy-niche-change', {
              detail: { keyword: payload.keyword },
            })
          );
        }
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Unable to reach trend research service. Please try again.'
        );
      } finally {
        setIsLoading(false);
      }
    },
    [syncUrlParams]
  );

  // Initial zero-login populate from URL query params (or default starter niche)
  useEffect(() => {
    runSearch(initialParams.q, initialParams.geo, initialParams.timeframe, false);
  }, [runSearch, initialParams]);

  const handleSwitchTab = (nextTab: 'trends' | 'grader') => {
    setActiveTab(nextTab);
    syncUrlParams(queryInput, geo, timeframe, nextTab);
  };

  const handleCopyShareLink = () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    const cleaned = (trendData?.keyword || queryInput).trim().slice(0, 80);
    if (cleaned.length >= 2) params.set('q', cleaned);
    params.set('geo', geo);
    params.set('timeframe', timeframe);
    if (activeTab === 'grader') params.set('tab', 'grader');
    const shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard.writeText(shareUrl);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2200);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveTab('trends');
    runSearch(queryInput, geo, timeframe, true);
  };

  const handleQuickNiche = (niche: string) => {
    setQueryInput(niche);
    setActiveTab('trends');
    runSearch(niche, geo, timeframe, true);
  };

  const handleGeoChange = (nextGeo: TrendGeo) => {
    setGeo(nextGeo);
    runSearch(queryInput, nextGeo, timeframe, true);
  };

  const handleTimeframeChange = (nextTf: TrendTimeframe) => {
    setTimeframe(nextTf);
    runSearch(queryInput, geo, nextTf, true);
  };

  // Deterministic Listing SEO Audit (instant client-side grading)
  const listingAudit = useMemo(() => {
    const cleanTitle = graderTitle.trim();
    const parsedTags = graderTagsInput
      .split(/[\n,]+/)
      .map((t) => t.trim())
      .filter(Boolean);

    const hasInput = cleanTitle.length > 0 || parsedTags.length > 0;
    const titleLength = cleanTitle.length;
    const overTitleLimit = titleLength > 140;
    const shortTitle = titleLength > 0 && titleLength < 70;
    const titleLetters = cleanTitle.replace(/[^a-zA-Z]/g, '');
    const upperLetters = cleanTitle.replace(/[^A-Z]/g, '');
    const hasAllCapsShout =
      titleLetters.length >= 16 && upperLetters.length / titleLetters.length > 0.55;

    const cleanTargetKw = graderTargetKw.trim().toLowerCase();
    const frontWindow = cleanTitle.slice(0, 42).toLowerCase();
    const isFrontLoaded = cleanTargetKw
      ? frontWindow.includes(cleanTargetKw)
      : titleLength >= 25;

    const tagCount = parsedTags.length;
    const overLimitTags = parsedTags.filter((t) => t.length > 20);
    const singleWordTags = parsedTags.filter((t) => t.split(/\s+/).filter(Boolean).length < 2);

    const wordCounts = new Map<string, number>();
    const stopWords = new Set(['for', 'and', 'the', 'with', 'of', 'to', 'in', 'a', 'an']);
    for (const tag of parsedTags) {
      const words = tag
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length > 2 && !stopWords.has(w));
      const uniqueInTag = new Set(words);
      uniqueInTag.forEach((w) => wordCounts.set(w, (wordCounts.get(w) || 0) + 1));
    }
    const duplicateWords = Array.from(wordCounts.entries())
      .filter(([, count]) => count > 1)
      .sort((a, b) => b[1] - a[1]);

    // Score out of 100
    let score = 0;
    if (hasInput) {
      // Title scoring (35 pts)
      if (titleLength >= 95 && titleLength <= 140) score += 22;
      else if (titleLength >= 60 && titleLength <= 140) score += 16;
      else if (titleLength > 0 && titleLength <= 140) score += 9;
      else if (overTitleLimit) score += 6;

      if (titleLength > 0 && !hasAllCapsShout) score += 5;
      if (titleLength > 0 && isFrontLoaded) score += 8;

      // Tag slot usage (25 pts)
      const usableSlotCount = Math.min(13, tagCount);
      score += Math.round((usableSlotCount / 13) * 25);

      // Tag length compliance (15 pts)
      if (tagCount > 0) {
        const validLenRatio = (tagCount - overLimitTags.length) / tagCount;
        score += Math.round(validLenRatio * 15);
      }

      // Multi-word long-tail quality (15 pts)
      if (tagCount > 0) {
        const multiWordRatio = (tagCount - singleWordTags.length) / tagCount;
        score += Math.round(multiWordRatio * 15);
      }

      // Unique word efficiency (10 pts)
      if (tagCount > 0) {
        const dupPenalty = Math.min(10, duplicateWords.length * 2.5);
        score += Math.max(0, Math.round(10 - dupPenalty));
      }
    }

    const grade: 'A' | 'B' | 'C' | 'D' =
      score >= 85 ? 'A' : score >= 70 ? 'B' : score >= 50 ? 'C' : 'D';
    const gradeLabel =
      grade === 'A'
        ? 'Strong Page-1 Ready'
        : grade === 'B'
        ? 'Good — Room to Expand'
        : grade === 'C'
        ? 'Needs Tag & Title Fixes'
        : 'High Improvement Potential';

    return {
      hasInput,
      score,
      grade,
      gradeLabel,
      titleLength,
      overTitleLimit,
      shortTitle,
      hasAllCapsShout,
      isFrontLoaded,
      parsedTags,
      tagCount,
      overLimitTags,
      singleWordTags,
      duplicateWords,
      uniqueRootWords: wordCounts.size,
    };
  }, [graderTitle, graderTagsInput, graderTargetKw]);

  const handleLoadSampleListing = () => {
    setGraderTargetKw('custom pet portrait');
    setGraderTitle(
      'CUSTOM PET PORTRAIT GIFT!! Dog Portrait, Cat Portrait, Pet Art, Dog Lover Gift, Cat Lover Gift, Personalized Pet Painting'
    );
    setGraderTagsInput(
      'pet portrait, dog portrait, cat portrait, dog gift, cat gift, pet art, custom pet portrait canvas wall art, portrait, gift'
    );
    setRewriteResult(null);
    setRewriteError(null);
  };

  const handleSendKitToGrader = () => {
    if (!listingKit) return;
    setGraderTargetKw(listingKit.keyword);
    setGraderTitle(listingKit.seoTitle);
    setGraderTagsInput(listingKit.tags.join(', '));
    setRewriteResult(null);
    setRewriteError(null);
    handleSwitchTab('grader');
  };

  const handleAiAuditRewrite = async () => {
    setIsRewriting(true);
    setRewriteError(null);
    setRewriteCopied(null);
    try {
      const res = await fetch('/api/etsy/audit-rewrite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentTitle: graderTitle,
          currentTags: listingAudit.parsedTags,
          targetKeyword: graderTargetKw || undefined,
          geo,
        }),
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('AI rewrite service is temporarily unavailable. Please try again shortly.');
      }
      const payload = (await res.json()) as EtsyAuditRewriteResponse & { error?: string };
      if (!res.ok) {
        throw new Error(payload.error || 'Could not rewrite Etsy listing right now.');
      }
      setRewriteResult(payload);
    } catch (err) {
      setRewriteError(
        err instanceof Error ? err.message : 'Unable to reach AI rewrite service.'
      );
      setRewriteResult(null);
    } finally {
      setIsRewriting(false);
    }
  };

  const handleCopyRewrite = (mode: 'all' | 'tags' | 'title') => {
    if (!rewriteResult) return;
    const text =
      mode === 'title'
        ? rewriteResult.seoTitle
        : mode === 'tags'
        ? rewriteResult.tags.join(', ')
        : [
            `Optimized Etsy Title (${rewriteResult.seoTitleLength}/140 chars):`,
            rewriteResult.seoTitle,
            '',
            '13 Unique Multi-Word Etsy Tags:',
            rewriteResult.tags.join(', '),
          ].join('\n');
    navigator.clipboard.writeText(text);
    setRewriteCopied(mode);
    setTimeout(() => setRewriteCopied(null), 2000);
  };

  const handleExportRewriteCsv = () => {
    if (!rewriteResult) return;
    const rows: Array<Array<string | number>> = [
      ['Field', 'Value', 'Char Count'],
      ['Optimized Etsy SEO Title (<=140)', rewriteResult.seoTitle, rewriteResult.seoTitleLength],
      ...rewriteResult.tags.map((tag, idx) => [`Etsy Tag ${idx + 1} (<=20)`, tag, tag.length]),
      ...rewriteResult.improvements.map((imp, idx) => [`SEO Improvement ${idx + 1}`, imp, '']),
    ];
    downloadCsvFile('etsy-seo-grader-rewrite.csv', rows);
  };

  const getRewritePrimaryKeyword = (): string => {
    const manualTarget = graderTargetKw.trim().slice(0, 80);
    if (manualTarget.length >= 2) return manualTarget;
    if (rewriteResult?.seoTitle) {
      const firstClause = rewriteResult.seoTitle
        .split(/[|,—–-]/)[0]
        .trim()
        .split(/\s+/)
        .slice(0, 4)
        .join(' ')
        .trim();
      if (firstClause.length >= 2) return firstClause;
    }
    if (rewriteResult?.tags?.[0]) {
      return rewriteResult.tags[0];
    }
    return queryInput || 'custom pet portrait';
  };

  const handleCheckRewriteDemand = () => {
    const primaryKw = getRewritePrimaryKeyword();
    setQueryInput(primaryKw);
    setActiveTab('trends');
    runSearch(primaryKw, geo, timeframe, true);
  };

  const handleGenerateListingKit = async (targetKeyword: string) => {
    setKitKeyword(targetKeyword);
    setIsGeneratingKit(true);
    setKitError(null);
    setCopiedMode(null);

    const kitEl = document.getElementById('etsy-ai-listing-kit');
    if (kitEl) {
      kitEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    try {
      const relatedQueries = (trendData?.keywords || [])
        .slice(0, 8)
        .map((k) => k.keyword);

      const res = await fetch('/api/etsy/listing-kit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keyword: targetKeyword,
          geo,
          relatedQueries,
          avgPriceUsd: trendData?.competition.medianPriceUsd,
        }),
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('Listing kit service is temporarily unavailable. Please try again shortly.');
      }
      const data = (await res.json()) as EtsyListingKitResponse & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate 13-tag Etsy listing kit.');
      }
      setListingKit(data);
    } catch (err) {
      setKitError(
        err instanceof Error
          ? err.message
          : 'Could not generate AI Listing Kit right now.'
      );
      setListingKit(null);
    } finally {
      setIsGeneratingKit(false);
    }
  };

  const handleCopyKit = (mode: 'all' | 'tags' | 'title') => {
    if (!listingKit) return;
    let text = '';
    if (mode === 'title') {
      text = listingKit.seoTitle;
    } else if (mode === 'tags') {
      text = listingKit.tags.join(', ');
    } else {
      text = [
        `Etsy SEO Title (${listingKit.seoTitleLength}/140 chars):`,
        listingKit.seoTitle,
        '',
        `13 Etsy SEO Tags (<=20 chars each, comma-separated):`,
        listingKit.tags.join(', '),
        '',
        `Buyer Angle: ${listingKit.buyerAngle}`,
        `Pricing Note: ${listingKit.pricingNote}`,
      ].join('\n');
    }
    navigator.clipboard.writeText(text);
    setCopiedMode(mode);
    setTimeout(() => setCopiedMode(null), 2000);
  };

  const handleExportKitCsv = () => {
    if (!listingKit) return;
    const rows: Array<Array<string | number>> = [
      ['Field', 'Value', 'Char Count'],
      ['Primary Niche Keyword', listingKit.keyword, listingKit.keyword.length],
      ['Target Market', listingKit.geo, ''],
      ['Front-Loaded Etsy SEO Title (<=140)', listingKit.seoTitle, listingKit.seoTitleLength],
      ...listingKit.tags.map((tag, idx) => [`Etsy Tag ${idx + 1} (<=20)`, tag, tag.length]),
      ['Buyer Conversion Angle', listingKit.buyerAngle, ''],
      ['Pricing Strategy Note', listingKit.pricingNote, ''],
    ];
    downloadCsvFile(
      `etsy-13-tag-kit-${listingKit.keyword.replace(/\s+/g, '-')}.csv`,
      rows
    );
  };

  const handleExportKeywordsCsv = () => {
    if (!trendData) return;
    const rows: Array<Array<string | number>> = [
      [
        'Keyword',
        'Source',
        'Buyer Intent',
        'Momentum',
        'Signal',
        'Demand Score (0-100)',
        'Competition Level',
        'Opportunity Score (0-100)',
      ],
      ...filteredSortedKeywords.map((row) => [
        row.keyword,
        row.source,
        row.intent,
        row.momentum,
        row.growthLabel,
        row.demandScore,
        row.competitionLevel,
        row.opportunityScore,
      ]),
    ];
    downloadCsvFile(
      `etsy-keywords-${trendData.keyword.replace(/\s+/g, '-')}-${trendData.geo}.csv`,
      rows
    );
  };

  const handleOpenFeeCalculator = (targetKeyword?: string, targetPrice?: number) => {
    const chosenPrice =
      typeof targetPrice === 'number' && Number.isFinite(targetPrice) && targetPrice > 0
        ? targetPrice
        : trendData?.competition.medianPriceUsd;
    const chosenKeyword = (targetKeyword || trendData?.keyword || queryInput || '')
      .trim()
      .slice(0, 80);

    const qs = new URLSearchParams();
    if (chosenPrice && chosenPrice > 0) {
      qs.set('price', chosenPrice.toFixed(2));
    }
    if (chosenKeyword.length >= 2) {
      qs.set('item', chosenKeyword);
    }
    const querySuffix = qs.toString() ? `?${qs.toString()}` : '';

    if (chosenPrice && typeof window !== 'undefined') {
      try {
        sessionStorage.setItem(
          'evonix_etsy_prefill',
          JSON.stringify({
            price: chosenPrice,
            keyword: chosenKeyword,
          })
        );
      } catch {
        // Ignore storage errors
      }
    }
    if (onNavigatePage) {
      onNavigatePage('etsy-fee-calculator', querySuffix || undefined);
    } else if (typeof window !== 'undefined') {
      const base =
        window.location.hostname.endsWith('evonixtec.com')
          ? 'https://www.evonixtec.com'
          : '';
      window.location.href = `${base}/tools/etsy-fee-calculator${querySuffix}`;
    }
  };

  // Filtered + Sorted Keyword Rows
  const filteredSortedKeywords = useMemo(() => {
    const list = trendData?.keywords || [];
    const term = tableFilter.trim().toLowerCase();

    const filtered = list.filter((row) => {
      if (term && !row.keyword.toLowerCase().includes(term)) return false;
      if (sourceFilter === 'etsy') return row.source === 'Etsy Autocomplete';
      if (sourceFilter === 'trends')
        return (
          row.source === 'Google Trends Rising' || row.source === 'Google Trends Top'
        );
      if (sourceFilter === 'gift-custom')
        return row.intent === 'Gift' || row.intent === 'Custom / Personalized';
      if (sourceFilter === 'digital') return row.intent === 'Digital / Printable';
      return true;
    });

    return [...filtered].sort((a, b) => {
      const mult = sortDir === 'desc' ? -1 : 1;
      if (sortBy === 'keyword') return a.keyword.localeCompare(b.keyword) * mult;
      return (a[sortBy] - b[sortBy]) * mult;
    });
  }, [trendData, tableFilter, sourceFilter, sortBy, sortDir]);

  const toggleSort = (col: 'opportunityScore' | 'demandScore' | 'keyword') => {
    if (sortBy === col) {
      setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortBy(col);
      setSortDir(col === 'keyword' ? 'asc' : 'desc');
    }
  };

  // Dynamic 60-90 Day Etsy Holiday Radar computed from current date
  const upcomingHolidays = useMemo(() => {
    const now = new Date();
    const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());

    return ETSY_HOLIDAY_CALENDAR.map((ev) => {
      let targetYear = now.getUTCFullYear();
      let eventUtc = Date.UTC(targetYear, ev.month - 1, ev.day);
      if (eventUtc < todayUtc) {
        targetYear += 1;
        eventUtc = Date.UTC(targetYear, ev.month - 1, ev.day);
      }
      const daysUntil = Math.round((eventUtc - todayUtc) / (1000 * 60 * 60 * 24));
      const status =
        daysUntil <= 45
          ? 'Rush / Digital Window'
          : daysUntil <= 95
          ? 'Peak 60–90 Day Listing Window'
          : 'Early Prep Window';
      const dateLabel = new Date(eventUtc).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
      });
      return { ...ev, daysUntil, status, dateLabel };
    })
      .sort((a, b) => a.daysUntil - b.daysUntil)
      .slice(0, 6);
  }, []);

  // SVG Chart Geometry
  const chartGeometry = useMemo(() => {
    const pts = trendData?.interestOverTime || [];
    const width = 760;
    const height = 240;
    const padL = 36;
    const padR = 16;
    const padT = 18;
    const padB = 34;
    const innerW = width - padL - padR;
    const innerH = height - padT - padB;

    if (pts.length === 0) {
      return { width, height, padL, padR, padT, padB, coords: [], linePath: '', areaPath: '' };
    }

    const coords = pts.map((pt, i) => {
      const x =
        padL + (pts.length === 1 ? innerW / 2 : (i / (pts.length - 1)) * innerW);
      const y = padT + innerH - (Math.max(0, Math.min(100, pt.value)) / 100) * innerH;
      return { x, y, ...pt };
    });

    const linePath = coords
      .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ');
    const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(
      padT + innerH
    ).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padT + innerH).toFixed(1)} Z`;

    return { width, height, padL, padR, padT, padB, coords, linePath, areaPath };
  }, [trendData]);

  const momentumTone = trendData ? getMomentumTone(trendData.momentum) : null;
  const activeHoverPoint =
    hoveredIdx !== null && chartGeometry.coords[hoveredIdx]
      ? chartGeometry.coords[hoveredIdx]
      : null;

  return (
    <div className="w-full text-slate-100 space-y-6 text-left">
      {/* Companion Suite Switcher Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-lg">
          <button
            type="button"
            onClick={() => handleSwitchTab('trends')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === 'trends'
                ? 'bg-white text-slate-950'
                : 'text-slate-300 hover:text-white font-medium'
            }`}
          >
            Etsy Trend &amp; Niche Finder
          </button>
          <button
            type="button"
            onClick={() => handleSwitchTab('grader')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === 'grader'
                ? 'bg-white text-slate-950'
                : 'text-slate-300 hover:text-white font-medium'
            }`}
          >
            <ClipboardCheck
              className={`w-3.5 h-3.5 ${activeTab === 'grader' ? 'text-[#C81E1E]' : 'text-teal-400'}`}
            />
            <span>Listing SEO Grader</span>
          </button>
          <button
            type="button"
            onClick={() => handleOpenFeeCalculator()}
            className="px-3.5 py-1.5 rounded-md text-slate-300 hover:text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Calculator className="w-3.5 h-3.5 text-orange-400" />
            <span>Etsy Fee &amp; Profit Calculator</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 font-mono tabular-nums">
          <button
            type="button"
            onClick={handleCopyShareLink}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-sans text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            {shareCopied ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Link2 className="w-3.5 h-3.5 text-slate-300" />
            )}
            <span>{shareCopied ? 'Share Link Copied' : 'Copy Share Link'}</span>
          </button>
          <span aria-hidden="true">·</span>
          <span>Zero Login Required</span>
          {trendData && activeTab === 'trends' && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-400">
                {trendData.cached ? 'Cache Hit' : 'Live Sync'} ({trendData.responseTimeMs}ms)
              </span>
            </>
          )}
        </div>
      </div>

      {/* LISTING SEO GRADER TAB WORKSPACE */}
      {activeTab === 'grader' && (
        <section className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left: Paste Existing Listing Inputs (6 cols) */}
            <div className="lg:col-span-6 bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
                <div>
                  <h2 className="text-base font-semibold text-white">
                    Audit Your Existing Etsy Title &amp; 13 Tags
                  </h2>
                  <p className="text-xs text-slate-400">
                    Instant check for 140-char titles, 20-char tags, duplicate words &amp; long-tail quality.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleLoadSampleListing}
                  className="px-2.5 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 cursor-pointer whitespace-nowrap"
                >
                  Load Sample Listing
                </button>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="etsy-grader-target-kw"
                  className="block text-xs font-medium text-slate-300"
                >
                  Target Main Keyword (optional — checks front-loading)
                </label>
                <input
                  id="etsy-grader-target-kw"
                  type="text"
                  value={graderTargetKw}
                  onChange={(e) => setGraderTargetKw(e.target.value)}
                  placeholder="e.g. custom pet portrait"
                  className="w-full h-10 px-3 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="etsy-grader-title" className="font-medium text-slate-300">
                    Current Etsy Listing Title
                  </label>
                  <span
                    className={`font-mono tabular-nums ${
                      listingAudit.overTitleLimit
                        ? 'text-red-400 font-semibold'
                        : listingAudit.titleLength >= 95
                        ? 'text-emerald-400'
                        : 'text-slate-400'
                    }`}
                  >
                    {listingAudit.titleLength} / 140 chars
                  </span>
                </div>
                <textarea
                  id="etsy-grader-title"
                  rows={3}
                  value={graderTitle}
                  onChange={(e) => setGraderTitle(e.target.value)}
                  placeholder="Paste your live Etsy listing title here..."
                  className="w-full p-3 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-red-500 leading-relaxed"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="etsy-grader-tags" className="font-medium text-slate-300">
                    Current Etsy Tags (comma or line separated)
                  </label>
                  <span
                    className={`font-mono tabular-nums ${
                      listingAudit.tagCount === 13
                        ? 'text-emerald-400'
                        : listingAudit.tagCount > 13
                        ? 'text-red-400'
                        : 'text-amber-300'
                    }`}
                  >
                    {listingAudit.tagCount} / 13 tags
                  </span>
                </div>
                <textarea
                  id="etsy-grader-tags"
                  rows={4}
                  value={graderTagsInput}
                  onChange={(e) => setGraderTagsInput(e.target.value)}
                  placeholder="pet portrait, dog watercolor, custom cat art, memorial gift..."
                  className="w-full p-3 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-red-500 leading-relaxed"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={isRewriting || !listingAudit.hasInput}
                  onClick={handleAiAuditRewrite}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] disabled:opacity-50 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  {isRewriting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Rewriting with AI...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Rewrite with AI (1-Click Fix)</span>
                    </>
                  )}
                </button>
                {listingAudit.hasInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setGraderTitle('');
                      setGraderTagsInput('');
                      setGraderTargetKw('');
                      setRewriteResult(null);
                      setRewriteError(null);
                    }}
                    className="px-3 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-300 cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Right: Live Rule-by-Rule SEO Scorecard (6 cols) */}
            <div className="lg:col-span-6 bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
              {!listingAudit.hasInput ? (
                <div className="py-12 text-center space-y-3">
                  <ClipboardCheck className="w-8 h-8 text-slate-500 mx-auto" />
                  <h3 className="text-sm font-semibold text-white">
                    Paste a Title or Tags to Run an Instant Etsy SEO Audit
                  </h3>
                  <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                    Every check runs instantly in your browser—character counts, missing tag slots, single-word tag flags, and duplicate root-word detection.
                  </p>
                  <button
                    type="button"
                    onClick={handleLoadSampleListing}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-white cursor-pointer"
                  >
                    Try with Sample Etsy Listing
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-800">
                    <div>
                      <span className="text-xs text-slate-400 block">Etsy Listing SEO Score</span>
                      <div className="flex items-baseline gap-2.5 mt-0.5">
                        <span
                          className={`font-mono text-3xl font-bold tabular-nums ${
                            listingAudit.score >= 85
                              ? 'text-emerald-400'
                              : listingAudit.score >= 70
                              ? 'text-teal-300'
                              : listingAudit.score >= 50
                              ? 'text-amber-300'
                              : 'text-red-400'
                          }`}
                        >
                          {listingAudit.score}
                        </span>
                        <span className="font-mono text-xs text-slate-400">/ 100</span>
                        <span className="text-xs font-semibold text-white">
                          · Grade {listingAudit.grade} ({listingAudit.gradeLabel})
                        </span>
                      </div>
                    </div>
                    <div className="text-right font-mono text-xs text-slate-400 tabular-nums">
                      <div>{listingAudit.uniqueRootWords} unique tag words</div>
                      <div>{listingAudit.tagCount}/13 slots used</div>
                    </div>
                  </div>

                  {/* 5 Concrete Audit Checks */}
                  <div className="space-y-2.5 text-xs">
                    {/* Check 1: Title Length */}
                    <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 flex items-start gap-2.5">
                      {!listingAudit.overTitleLimit && !listingAudit.shortTitle && listingAudit.titleLength > 0 ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-0.5">
                        <div className="font-semibold text-white">
                          Title Length &amp; Formatting ({listingAudit.titleLength}/140 chars)
                        </div>
                        <p className="text-slate-400 leading-relaxed">
                          {listingAudit.overTitleLimit
                            ? `Over Etsy's 140-character limit by ${listingAudit.titleLength - 140} characters.`
                            : listingAudit.hasAllCapsShout
                            ? 'Avoid ALL CAPS wording—natural title case converts better in mobile search.'
                            : listingAudit.shortTitle
                            ? 'Under 70 characters—you have room to include secondary gift or material keywords.'
                            : listingAudit.titleLength === 0
                            ? 'No title pasted yet.'
                            : 'Clean length inside Etsy’s 140-character limit.'}
                        </p>
                      </div>
                    </div>

                    {/* Check 2: Front-loading */}
                    <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 flex items-start gap-2.5">
                      {listingAudit.isFrontLoaded ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-0.5">
                        <div className="font-semibold text-white">
                          Front-Loaded Main Keyword (First 40 Chars)
                        </div>
                        <p className="text-slate-400 leading-relaxed">
                          {graderTargetKw.trim()
                            ? listingAudit.isFrontLoaded
                              ? `Main keyword "${graderTargetKw.trim()}" appears cleanly at the start of your title.`
                              : `Move "${graderTargetKw.trim()}" into the first 40 characters so mobile shoppers see it immediately.`
                            : 'Add a Target Main Keyword on the left to verify front-loaded placement.'}
                        </p>
                      </div>
                    </div>

                    {/* Check 3: 13 Tag Slots */}
                    <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 flex items-start gap-2.5">
                      {listingAudit.tagCount === 13 ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-0.5">
                        <div className="font-semibold text-white">
                          13-Tag Slot Coverage ({listingAudit.tagCount} / 13 used)
                        </div>
                        <p className="text-slate-400 leading-relaxed">
                          {listingAudit.tagCount === 13
                            ? 'All 13 Etsy tag slots are filled.'
                            : listingAudit.tagCount < 13
                            ? `You are leaving ${13 - listingAudit.tagCount} free Etsy search tag slot(s) empty.`
                            : `You entered ${listingAudit.tagCount} tags—Etsy accepts a maximum of 13.`}
                        </p>
                      </div>
                    </div>

                    {/* Check 4: 20-Char Limit & Multi-Word Ratio */}
                    <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 flex items-start gap-2.5">
                      {listingAudit.overLimitTags.length === 0 && listingAudit.singleWordTags.length === 0 && listingAudit.tagCount > 0 ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-1">
                        <div className="font-semibold text-white">
                          20-Char Limit &amp; Multi-Word Long-Tail Check
                        </div>
                        <p className="text-slate-400 leading-relaxed">
                          {listingAudit.overLimitTags.length > 0
                            ? `${listingAudit.overLimitTags.length} tag(s) exceed 20 chars: ${listingAudit.overLimitTags.map((t) => `"${t}" (${t.length})`).join(', ')}. `
                            : 'All tags are within Etsy’s 20-character limit. '}
                          {listingAudit.singleWordTags.length > 0
                            ? `${listingAudit.singleWordTags.length} single-word tag(s) (${listingAudit.singleWordTags.slice(0, 4).join(', ')}) should become 2–3 word buyer phrases.`
                            : listingAudit.tagCount > 0
                            ? 'Strong multi-word long-tail phrase coverage.'
                            : ''}
                        </p>
                      </div>
                    </div>

                    {/* Check 5: Duplicate Word Waste */}
                    <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 flex items-start gap-2.5">
                      {listingAudit.duplicateWords.length === 0 && listingAudit.tagCount > 0 ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-0.5">
                        <div className="font-semibold text-white">
                          Duplicate Root Words Across Tags ({listingAudit.duplicateWords.length} repeated)
                        </div>
                        <p className="text-slate-400 leading-relaxed">
                          {listingAudit.duplicateWords.length > 0
                            ? `Repeated words reduce total search reach: ${listingAudit.duplicateWords
                                .slice(0, 6)
                                .map(([w, c]) => `"${w}" (${c}×)`)
                                .join(', ')}. Etsy cross-matches words automatically across all 13 tags.`
                            : listingAudit.tagCount > 0
                            ? 'Zero duplicate root words detected—strong tag diversity.'
                            : 'Paste tags to check for duplicate words.'}
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* AI Rewrite Error or Output Panel */}
          {rewriteError && (
            <div
              role="alert"
              className="bg-red-950/40 border border-red-500/40 rounded-xl p-4 flex items-start gap-3 text-sm text-red-200"
            >
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <span>{rewriteError}</span>
            </div>
          )}

          {rewriteResult && (
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div>
                  <span className="text-xs text-emerald-400 font-semibold">
                    AI-Rewritten Etsy Listing Ready
                  </span>
                  <h3 className="text-base sm:text-lg font-semibold text-white mt-0.5">
                    Optimized SEO Title &amp; 13 Zero-Duplicate Tags
                  </h3>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCheckRewriteDemand}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>Check Live Demand &rarr;</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyRewrite('all')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
                  >
                    {rewriteCopied === 'all' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{rewriteCopied === 'all' ? 'Copied All' : 'Copy All'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportRewriteCsv}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-300">Rewritten Etsy SEO Title</span>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-emerald-400 tabular-nums">
                      {rewriteResult.seoTitleLength} / 140 chars
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyRewrite('title')}
                      className="text-slate-300 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                    >
                      {rewriteCopied === 'title' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{rewriteCopied === 'title' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
                <p className="text-sm sm:text-base font-medium text-white leading-snug">
                  {rewriteResult.seoTitle}
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-300">
                    13 Rewritten Multi-Word Tags ({rewriteResult.uniqueWordCount} unique root words)
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyRewrite('tags')}
                    className="text-teal-300 hover:text-teal-200 font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    {rewriteCopied === 'tags' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {rewriteCopied === 'tags' ? 'Copied 13 Tags' : 'Copy All 13 Tags'}
                    </span>
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                  {rewriteResult.tags.map((tag, idx) => (
                    <div
                      key={`${tag}-${idx}`}
                      className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="text-white font-medium truncate">
                        <span className="font-mono text-slate-500 mr-1.5 tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        {tag}
                      </span>
                      <span className="font-mono text-[11px] text-emerald-400 tabular-nums shrink-0">
                        {tag.length}/20
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {rewriteResult.improvements.length > 0 && (
                <div className="bg-slate-900/70 border border-slate-800 rounded-lg p-4 space-y-2">
                  <span className="text-xs font-semibold text-slate-300 block">
                    What Improved in This Rewrite
                  </span>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {rewriteResult.improvements.map((imp, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{imp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* 1. Search Controls Bar (Trends Tab) */}
      {activeTab === 'trends' && (
      <form
        onSubmit={handleFormSubmit}
        className="bg-slate-950 border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
          {/* Keyword Input */}
          <div className="lg:col-span-6 relative">
            <label htmlFor="etsy-trend-query" className="sr-only">
              Enter Etsy product keyword or niche
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="etsy-trend-query"
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Enter niche keyword (e.g. custom pet portrait, linen apron)"
              className="w-full h-11 pl-10 pr-4 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
            />
          </div>

          {/* Country Selector */}
          <div className="lg:col-span-2 relative">
            <label htmlFor="etsy-trend-geo" className="sr-only">
              Target Country
            </label>
            <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="etsy-trend-geo"
              value={geo}
              onChange={(e) => handleGeoChange(e.target.value as TrendGeo)}
              className="w-full h-11 pl-9 pr-3 rounded-lg bg-slate-900 border border-slate-700 text-xs sm:text-sm font-medium text-white focus:outline-none focus:border-red-500 cursor-pointer"
            >
              {GEO_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-slate-900 text-white">
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Timeframe Toggle */}
          <div className="lg:col-span-2 flex items-center p-1 bg-slate-900 border border-slate-700 rounded-lg h-11">
            {(['90d', '12m', '5y'] as TrendTimeframe[]).map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => handleTimeframeChange(tf)}
                className={`flex-1 h-full rounded-md text-xs font-mono font-semibold uppercase transition-colors cursor-pointer whitespace-nowrap ${
                  timeframe === tf
                    ? 'bg-white text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          {/* Analyze Submit */}
          <div className="lg:col-span-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 px-4 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <span>Analyze Niche</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Interactive Starter Niches */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400 font-medium">Try a niche:</span>
          {QUICK_NICHES.map((seed) => (
            <button
              key={seed}
              type="button"
              onClick={() => handleQuickNiche(seed)}
              className={`px-2.5 py-1 rounded-md border text-xs transition-colors cursor-pointer whitespace-nowrap ${
                trendData?.keyword.toLowerCase() === seed.toLowerCase()
                  ? 'bg-slate-800 border-slate-500 text-white font-semibold'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600 hover:text-white'
              }`}
            >
              {seed}
            </button>
          ))}
        </div>
      </form>
      )}

      {/* Error State */}
      {activeTab === 'trends' && errorMsg && (
        <div
          role="alert"
          className="bg-red-950/40 border border-red-500/40 rounded-xl p-4 flex items-start gap-3 text-sm text-red-200"
        >
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Loading Skeleton */}
      {activeTab === 'trends' && isLoading && !trendData && (
        <div className="space-y-4 animate-pulse">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 rounded-xl bg-slate-950 border border-slate-800" />
            ))}
          </div>
          <div className="h-72 rounded-xl bg-slate-950 border border-slate-800" />
        </div>
      )}

      {/* 2. 4 KPI Summary Cards */}
      {activeTab === 'trends' && trendData && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* KPI 1: Trend Score */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
                  <span>Trend Score (0–100)</span>
                  <MetricInfoTooltip
                    label="Trend Score"
                    content="Measured directly from Google Trends relative search interest (0–100 scale) and live search demand signals for your chosen market and timeframe. Never AI-generated."
                  />
                </span>
                {trendData.momentum === 'Declining' ? (
                  <TrendingDown className="w-4 h-4 text-red-400" />
                ) : trendData.momentum === 'Breakout (+200%+)' ? (
                  <Flame className="w-4 h-4 text-emerald-400" />
                ) : trendData.momentum === 'Steady' ? (
                  <Minus className="w-4 h-4 text-slate-400" />
                ) : (
                  <TrendingUp className="w-4 h-4 text-teal-400" />
                )}
              </div>
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono text-3xl font-bold text-white tabular-nums">
                  {trendData.trendScore}
                </span>
                <span className="font-mono text-xs text-slate-400 tabular-nums">/ 100</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className={`font-semibold ${momentumTone?.textClass}`}>
                  {trendData.momentum}
                </span>
                <span className="font-mono text-slate-400 tabular-nums">
                  {trendData.momentumDeltaPercent >= 0 ? '+' : ''}
                  {trendData.momentumDeltaPercent}% vs prior
                </span>
              </div>
            </div>

            {/* KPI 2: Est. Competition */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
                  <span>Est. Competition</span>
                  <MetricInfoTooltip
                    label="Estimated Competition"
                    content="Derived from live Etsy Page-1 public listing metrics (or live autocomplete breadth signals when Etsy rate-limits). Never fabricated by Gemini AI."
                  />
                </span>
                <span className="font-mono text-[11px] text-slate-500">
                  {trendData.competition.source === 'live_etsy_page1' ? 'Live Page-1' : 'Est. Signal'}
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span
                  className={`font-mono text-2xl sm:text-3xl font-bold tabular-nums ${
                    trendData.competition.competitionLevel === 'Low'
                      ? 'text-emerald-400'
                      : trendData.competition.competitionLevel === 'Medium'
                      ? 'text-amber-300'
                      : 'text-red-400'
                  }`}
                >
                  {trendData.competition.competitionLevel}
                </span>
                <span className="font-mono text-xs text-slate-400 tabular-nums">
                  ~{trendData.competition.estimatedListings.toLocaleString()} listings
                </span>
              </div>
              <div className="text-xs text-slate-400 font-mono tabular-nums">
                Bestsellers {trendData.competition.bestsellerDensityPercent}% · Star Sellers{' '}
                {trendData.competition.starSellerDensityPercent}%
              </div>
            </div>

            {/* KPI 3: Avg Market Price */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
                  <span>Avg Market Price</span>
                  <MetricInfoTooltip
                    label="Average Market Price"
                    content="Calculated from Etsy Page-1 public listing price medians (min–max range in USD) or deterministic category price benchmarks—never generated by AI."
                  />
                </span>
                <span className="font-mono text-[11px] text-slate-500">USD Median</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-3xl font-bold text-white tabular-nums">
                  ${trendData.competition.medianPriceUsd.toFixed(2)}
                </span>
                <span className="font-mono text-xs text-slate-400 tabular-nums">
                  ${trendData.competition.minPriceUsd.toFixed(0)}–$
                  {trendData.competition.maxPriceUsd.toFixed(0)}
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleOpenFeeCalculator(
                    trendData.keyword,
                    trendData.competition.medianPriceUsd
                  )
                }
                className="text-left text-xs font-semibold text-orange-400 hover:text-orange-300 inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>Calculate Profit Margin &rarr;</span>
              </button>
            </div>

            {/* KPI 4: Opportunity Score */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
                  <span>Opportunity Score</span>
                  <MetricInfoTooltip
                    label="Opportunity Score"
                    content="Deterministic 0–100 formula combining Trend Score demand, growth momentum, and Est. Competition level. Gemini AI is used strictly for 13-tag and title text generation."
                  />
                </span>
                <span className="font-mono text-[11px] text-slate-500">0–100 Index</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span
                  className={`font-mono text-3xl font-bold tabular-nums ${
                    trendData.opportunityScore >= 70
                      ? 'text-emerald-400'
                      : trendData.opportunityScore >= 55
                      ? 'text-teal-300'
                      : 'text-amber-300'
                  }`}
                >
                  {trendData.opportunityScore}
                </span>
                <span className="font-mono text-xs text-slate-400 tabular-nums">/ 100</span>
              </div>
              <div className="text-xs font-semibold text-slate-200 truncate">
                {trendData.opportunityFlag}
              </div>
            </div>
          </div>

          {/* 3. Interactive Trend Line Chart + Regional Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Trend Line Chart (8 Cols) */}
            <div className="lg:col-span-8 bg-slate-950 border border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm sm:text-base font-semibold text-white">
                    Search Demand Trajectory: <span className="text-red-400">{trendData.keyword}</span>
                  </h2>
                  <p className="text-xs text-slate-400">
                    Relative search interest (0–100) · {trendData.geo} · {trendData.timeframe.toUpperCase()}
                  </p>
                </div>

                {activeHoverPoint ? (
                  <div className="font-mono text-xs text-white bg-slate-900 border border-slate-700 px-3 py-1.5 rounded-lg tabular-nums">
                    {activeHoverPoint.label}: <strong>{activeHoverPoint.value}</strong> / 100
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleGenerateListingKit(trendData.keyword)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-red-400" />
                    <span>Generate 13-Tag SEO Kit</span>
                  </button>
                )}
              </div>

              <div className="w-full overflow-x-auto">
                <svg
                  viewBox={`0 0 ${chartGeometry.width} ${chartGeometry.height}`}
                  className="w-full h-auto min-w-[460px] select-none"
                  role="img"
                  aria-label={`Search demand chart for ${trendData.keyword}`}
                  onMouseLeave={() => setHoveredIdx(null)}
                >
                  <defs>
                    <linearGradient id="etsyTrendFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#EF4444" stopOpacity="0.34" />
                      <stop offset="100%" stopColor="#EF4444" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Reference Grid Lines */}
                  {[0, 25, 50, 75, 100].map((tick) => {
                    const innerH =
                      chartGeometry.height - chartGeometry.padT - chartGeometry.padB;
                    const y = chartGeometry.padT + innerH - (tick / 100) * innerH;
                    return (
                      <g key={tick}>
                        <line
                          x1={chartGeometry.padL}
                          y1={y}
                          x2={chartGeometry.width - chartGeometry.padR}
                          y2={y}
                          stroke="#1E293B"
                          strokeDasharray={tick === 0 ? undefined : '4 4'}
                          strokeWidth="1"
                        />
                        <text
                          x={chartGeometry.padL - 8}
                          y={y + 4}
                          textAnchor="end"
                          fill="#64748B"
                          fontSize="10"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {tick}
                        </text>
                      </g>
                    );
                  })}

                  {/* Area + Line */}
                  {chartGeometry.areaPath && (
                    <path d={chartGeometry.areaPath} fill="url(#etsyTrendFill)" />
                  )}
                  {chartGeometry.linePath && (
                    <path
                      d={chartGeometry.linePath}
                      fill="none"
                      stroke="#EF4444"
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />
                  )}

                  {/* Active Crosshair */}
                  {activeHoverPoint && (
                    <line
                      x1={activeHoverPoint.x}
                      y1={chartGeometry.padT}
                      x2={activeHoverPoint.x}
                      y2={chartGeometry.height - chartGeometry.padB}
                      stroke="#94A3B8"
                      strokeDasharray="3 3"
                      strokeWidth="1"
                    />
                  )}

                  {/* Interactive Points & X-Axis Labels */}
                  {chartGeometry.coords.map((pt, idx) => {
                    const step = Math.max(1, Math.ceil(chartGeometry.coords.length / 7));
                    const showLabel =
                      idx === 0 ||
                      idx === chartGeometry.coords.length - 1 ||
                      idx % step === 0;
                    const isHovered = hoveredIdx === idx;
                    return (
                      <g key={`${pt.dateIso}-${idx}`}>
                        {showLabel && (
                          <text
                            x={pt.x}
                            y={chartGeometry.height - 10}
                            textAnchor="middle"
                            fill="#94A3B8"
                            fontSize="10"
                            fontFamily="JetBrains Mono, monospace"
                          >
                            {pt.label}
                          </text>
                        )}
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isHovered ? 5.5 : 3}
                          fill={isHovered ? '#FFFFFF' : '#EF4444'}
                          stroke={isHovered ? '#EF4444' : '#0F172A'}
                          strokeWidth="2"
                        />
                        {/* Larger hit target for smooth hover */}
                        <rect
                          x={pt.x - 14}
                          y={chartGeometry.padT}
                          width={28}
                          height={chartGeometry.height - chartGeometry.padT - chartGeometry.padB}
                          fill="transparent"
                          className="cursor-crosshair"
                          onMouseEnter={() => setHoveredIdx(idx)}
                        />
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Regional Demand Breakdown (4 Cols) */}
            <div className="lg:col-span-4 bg-slate-950 border border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4">
              <div>
                <h2 className="text-sm sm:text-base font-semibold text-white">
                  Regional Buyer Interest
                </h2>
                <p className="text-xs text-slate-400">
                  Top sub-regions searching &ldquo;{trendData.keyword}&rdquo;
                </p>
              </div>

              <div className="space-y-3 flex-1">
                {trendData.regionalInterest.slice(0, 6).map((reg) => (
                  <div key={reg.region} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-200 font-medium truncate">{reg.region}</span>
                      <span className="font-mono text-slate-400 tabular-nums">{reg.score}</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-red-500 rounded-full"
                        style={{ width: `${Math.max(8, Math.min(100, reg.score))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-800 text-[11px] text-slate-400">
                Geo Focus: <span className="text-slate-200 font-mono">{trendData.geo}</span> · Indexed 0–100
              </div>
            </div>
          </div>

          {/* 4. One-Click AI Etsy Listing & 13-Tag SEO Kit Panel */}
          <section
            id="etsy-ai-listing-kit"
            className="bg-slate-950 border border-slate-800 rounded-xl p-5 sm:p-6 space-y-5 scroll-mt-24"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Tag className="w-3.5 h-3.5 text-red-400" />
                  <span>One-Click AI Etsy Listing &amp; 13-Tag SEO Kit</span>
                  <span aria-hidden="true">·</span>
                  <span>Title ≤ 140 chars · 13 Unique Tags ≤ 20 chars</span>
                </div>
                <h2 className="text-base sm:text-lg font-semibold text-white">
                  {kitKeyword
                    ? `Listing SEO Kit for "${kitKeyword}"`
                    : `Generate a 13-Tag SEO Kit for "${trendData.keyword}"`}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={isGeneratingKit}
                  onClick={() => handleGenerateListingKit(kitKeyword || trendData.keyword)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  {isGeneratingKit ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Generating Kit...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>
                        {listingKit ? 'Regenerate Kit' : 'Generate Title & 13 Tags'}
                      </span>
                    </>
                  )}
                </button>

                {listingKit && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleCopyKit('all')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 cursor-pointer whitespace-nowrap"
                    >
                      {copiedMode === 'all' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedMode === 'all' ? 'Copied All' : 'Copy All'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleExportKitCsv}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 cursor-pointer whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export CSV</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSendKitToGrader}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-teal-300 cursor-pointer whitespace-nowrap"
                    >
                      <ClipboardCheck className="w-3.5 h-3.5" />
                      <span>Check in SEO Grader</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {kitError && (
              <div
                role="alert"
                className="bg-red-950/40 border border-red-500/40 rounded-lg p-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-red-200"
              >
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{kitError}</span>
              </div>
            )}

            {isGeneratingKit && (
              <div className="space-y-3 animate-pulse">
                <div className="h-14 rounded-lg bg-slate-900 border border-slate-800" />
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                  {Array.from({ length: 13 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="h-9 rounded-lg bg-slate-900 border border-slate-800"
                    />
                  ))}
                </div>
              </div>
            )}

            {!isGeneratingKit && !listingKit && !kitError && (
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Click <strong className="text-white">Generate Title &amp; 13 Tags</strong> above — or select{' '}
                <strong className="text-white">13-Tag Kit</strong> on any keyword row in the table below — to build a front-loaded Etsy SEO title (≤140 characters) and 13 multi-word tags (≤20 characters each, zero duplicate words).
              </p>
            )}

            {!isGeneratingKit && listingKit && (
              <div className="space-y-5">
                {/* SEO Title Block */}
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-300">
                      Front-Loaded Etsy SEO Title
                    </span>
                    <div className="flex items-center gap-3">
                      <span
                        className={`font-mono tabular-nums ${
                          listingKit.seoTitleLength <= 140
                            ? 'text-emerald-400'
                            : 'text-amber-400'
                        }`}
                      >
                        {listingKit.seoTitleLength} / 140 chars
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyKit('title')}
                        className="text-slate-300 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                      >
                        {copiedMode === 'title' ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copiedMode === 'title' ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  </div>
                  <p className="text-sm sm:text-base font-medium text-white leading-snug">
                    {listingKit.seoTitle}
                  </p>
                </div>

                {/* 13 Multi-Word Tags Grid */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-300">
                      13 Multi-Word Etsy Tags ({listingKit.tags.length} tags ·{' '}
                      {listingKit.uniqueWordCount} unique root words)
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyKit('tags')}
                      className="text-teal-300 hover:text-teal-200 font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      {copiedMode === 'tags' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {copiedMode === 'tags'
                          ? 'Copied Comma-Separated Tags'
                          : 'Copy All 13 Tags'}
                      </span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                    {listingKit.tags.map((tag, idx) => (
                      <div
                        key={`${tag}-${idx}`}
                        className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="text-white font-medium truncate">
                          <span className="font-mono text-slate-500 mr-1.5 tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          {tag}
                        </span>
                        <span className="font-mono text-[11px] text-emerald-400 tabular-nums shrink-0">
                          {tag.length}/20
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Buyer Angle & Pricing Note */}
                {(listingKit.buyerAngle || listingKit.pricingNote) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                    {listingKit.buyerAngle && (
                      <div className="bg-slate-900/70 border border-slate-800 rounded-lg p-3.5 space-y-1">
                        <span className="text-[11px] font-semibold text-slate-400 block">
                          Page-1 Conversion Angle
                        </span>
                        <p className="text-xs text-slate-200 leading-relaxed">
                          {listingKit.buyerAngle}
                        </p>
                      </div>
                    )}
                    {listingKit.pricingNote && (
                      <div className="bg-slate-900/70 border border-slate-800 rounded-lg p-3.5 space-y-1">
                        <span className="text-[11px] font-semibold text-slate-400 block">
                          Pricing &amp; Bundle Tip
                        </span>
                        <p className="text-xs text-slate-200 leading-relaxed">
                          {listingKit.pricingNote}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* 5. Sortable Buyer Keyword & Autocomplete Table */}
          <section className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm sm:text-base font-semibold text-white">
                  Mined Etsy Buyer Keywords &amp; Related Queries (
                  <span className="font-mono tabular-nums">{filteredSortedKeywords.length}</span>)
                </h2>
                <p className="text-xs text-slate-400">
                  Real autocomplete expansions (gift, custom, personalized, printable, a–z) + search demand signals
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={tableFilter}
                  onChange={(e) => setTableFilter(e.target.value)}
                  placeholder="Filter keywords..."
                  aria-label="Filter mined keywords"
                  className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-red-500 w-40 sm:w-48"
                />
                <button
                  type="button"
                  onClick={handleExportKeywordsCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {/* Interactive Source/Intent Filter Segmented Bar */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'All Signals' },
                  { id: 'etsy', label: 'Etsy Autocomplete' },
                  { id: 'trends', label: 'Google Trends' },
                  { id: 'gift-custom', label: 'Gift & Custom' },
                  { id: 'digital', label: 'Digital / Printable' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSourceFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    sourceFilter === tab.id
                      ? 'bg-white text-slate-950 font-semibold'
                      : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-800">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-slate-900 text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">
                      <button
                        type="button"
                        onClick={() => toggleSort('keyword')}
                        className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                      >
                        <span>Buyer Keyword</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-2.5 px-3 font-semibold">Source &amp; Intent</th>
                    <th className="py-2.5 px-3 font-semibold">Momentum</th>
                    <th className="py-2.5 px-3 font-semibold text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort('demandScore')}
                        className="inline-flex items-center gap-1 hover:text-white cursor-pointer ml-auto"
                      >
                        <span>Demand</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-2.5 px-3 font-semibold text-right">Competition</th>
                    <th className="py-2.5 px-3 font-semibold text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort('opportunityScore')}
                        className="inline-flex items-center gap-1 hover:text-white cursor-pointer ml-auto"
                      >
                        <span>Opportunity</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-2.5 px-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {filteredSortedKeywords.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400">
                        No keywords match your filter. Clear the filter to view all mined buyer phrases.
                      </td>
                    </tr>
                  ) : (
                    filteredSortedKeywords.map((row) => {
                      const tone = getMomentumTone(row.momentum);
                      return (
                        <tr
                          key={row.keyword}
                          className="hover:bg-slate-900/70 transition-colors"
                        >
                          <td className="py-2.5 px-3 font-medium text-white">
                            {row.keyword}
                          </td>
                          <td className="py-2.5 px-3 text-slate-400 whitespace-nowrap">
                            <span>{row.source}</span>
                            <span aria-hidden="true"> · </span>
                            <span className="text-slate-300">{row.intent}</span>
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <span className={`font-semibold ${tone.textClass}`}>
                              {row.momentum}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-slate-200 tabular-nums">
                            {row.demandScore}
                          </td>
                          <td
                            className={`py-2.5 px-3 text-right font-medium ${
                              row.competitionLevel === 'Low'
                                ? 'text-emerald-400'
                                : row.competitionLevel === 'Medium'
                                ? 'text-amber-300'
                                : 'text-red-400'
                            }`}
                          >
                            {row.competitionLevel}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-white tabular-nums">
                            {row.opportunityScore}/100
                          </td>
                          <td className="py-2.5 px-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleGenerateListingKit(row.keyword)}
                                className="px-2.5 py-1 rounded bg-slate-900 hover:bg-[#C81E1E] border border-slate-700 hover:border-[#C81E1E] text-white text-[11px] font-semibold transition-colors cursor-pointer"
                              >
                                13-Tag Kit
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleOpenFeeCalculator(
                                    row.keyword,
                                    trendData.competition.medianPriceUsd
                                  )
                                }
                                className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-orange-300 hover:text-orange-200 text-[11px] font-semibold transition-colors cursor-pointer"
                              >
                                Calculate Profit Margin &rarr;
                              </button>
                              <button
                                type="button"
                                onClick={() => handleQuickNiche(row.keyword)}
                                className="text-[11px] font-medium text-slate-400 hover:text-white cursor-pointer"
                              >
                                Drill In
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* 6. Upcoming Etsy Holiday Radar (60-90 Day Countdown) */}
          <section className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <h2 className="text-sm sm:text-base font-semibold text-white flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-red-400" />
                  <span>Upcoming Etsy Holiday Radar (60–90 Day Listing Countdown)</span>
                </h2>
                <p className="text-xs text-slate-400">
                  Etsy search indexing peaks 60–90 days before major gifting holidays. Click any event to analyze its lead niche.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {upcomingHolidays.map((ev) => (
                <div
                  key={ev.name}
                  className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-slate-400">{ev.dateLabel}</span>
                      <span
                        className={`font-mono font-bold tabular-nums ${
                          ev.daysUntil <= 95 ? 'text-emerald-400' : 'text-amber-300'
                        }`}
                      >
                        {ev.daysUntil} days left
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-white">{ev.name}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">{ev.note}</p>
                  </div>

                  <div className="pt-2.5 border-t border-slate-800 flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-300 font-medium truncate">{ev.status}</span>
                    <button
                      type="button"
                      onClick={() => handleQuickNiche(ev.seedNiche)}
                      className="text-red-400 hover:text-red-300 font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <span>Research</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Dynamic Niche-Aware B2B Store & Automation CTA Strip */}
          <section
            aria-label="Scale This Etsy Niche on Your Own Store"
            className="bg-slate-950 border border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="space-y-1 max-w-2xl">
              <span className="text-xs font-semibold text-[#C81E1E]">
                Scaling &ldquo;{trendData.keyword}&rdquo; Beyond Etsy?
              </span>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Keep repeat buyers on your own domain with zero marketplace transaction cuts. Evonix Technologies builds custom e-commerce storefronts and inventory systems tailored to your product line.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() =>
                  handleOpenFeeCalculator(
                    trendData.keyword,
                    trendData.competition.medianPriceUsd
                  )
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-orange-300 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>Calculate Profit Margin &rarr;</span>
              </button>
              <a
                href={`https://wa.me/${COMPANY_INFO.contact.whatsapp}?text=${encodeURIComponent(
                  `Hi Evonix Technologies, I'm researching the "${trendData.keyword}" niche (${trendData.geo} market) on your Etsy Trend Finder. I'd like a quote for building my own independent e-commerce store.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp Store Quote</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </section>

          {/* Transparent Data Methodology Note */}
          <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-slate-400 leading-relaxed">
            <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <span>
              <strong className="text-slate-200">Data Transparency:</strong> {trendData.dataNotes} Gemini AI is used strictly for text tasks (13-tag generation and SEO title rewriting) and never for competition counts or product prices.
            </span>
          </div>
        </>
      )}
    </div>
  );
};

export default EtsyTrendFinder;
