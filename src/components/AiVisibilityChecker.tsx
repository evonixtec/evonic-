import React, { useMemo, useState } from 'react';
import {
  Search,
  Check,
  Copy,
  Download,
  ExternalLink,
  Code2,
  ArrowRight,
  RotateCcw,
  TrendingUp,
  Globe,
  CheckSquare,
  Square,
  Info,
} from 'lucide-react';
import {
  FAN_OUT_DIMENSIONS,
  FAN_OUT_REGIONS,
  QUERY_FAN_OUT_PRESETS,
  buildDynamicFanOut,
  buildFaqPageSchemaJson,
  buildGoogleSearchUrl,
  buildGoogleTrendsUrl,
  type FanOutDimensionId,
  type FanOutQueryItem,
} from '../data/queryFanOutPresets';
import { ToolArticleGuideSection } from './common/ToolArticleGuideSection';

interface AiVisibilityCheckerProps {
  onOpenQuote?: (serviceType?: string) => void;
}

export default function AiVisibilityChecker({ onOpenQuote }: AiVisibilityCheckerProps) {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(QUERY_FAN_OUT_PRESETS[0].id);
  const [customTopic, setCustomTopic] = useState<string>('');
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false);
  const [regionId, setRegionId] = useState<string>('PK');
  const [activeDimension, setActiveDimension] = useState<'all' | FanOutDimensionId>('all');
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [copiedAction, setCopiedAction] = useState<'all' | 'schema' | null>(null);

  const selectedRegion = useMemo(
    () => FAN_OUT_REGIONS.find((r) => r.id === regionId) || FAN_OUT_REGIONS[0],
    [regionId]
  );

  const activePreset = useMemo(
    () => QUERY_FAN_OUT_PRESETS.find((p) => p.id === selectedPresetId) || QUERY_FAN_OUT_PRESETS[0],
    [selectedPresetId]
  );

  const currentTopicLabel = isCustomMode && customTopic.trim()
    ? customTopic.trim()
    : activePreset.topic;

  const fanOutQueries: FanOutQueryItem[] = useMemo(() => {
    if (isCustomMode && customTopic.trim()) {
      return buildDynamicFanOut(customTopic, selectedRegion);
    }
    return activePreset.queries;
  }, [isCustomMode, customTopic, selectedRegion, activePreset]);

  const visibleQueries = useMemo(() => {
    if (activeDimension === 'all') return fanOutQueries;
    return fanOutQueries.filter((q) => q.dimension === activeDimension);
  }, [fanOutQueries, activeDimension]);

  const checkedCount = useMemo(
    () => fanOutQueries.filter((q) => checkedIds[q.id]).length,
    [fanOutQueries, checkedIds]
  );

  const coveragePercent = fanOutQueries.length > 0
    ? Math.round((checkedCount / fanOutQueries.length) * 100)
    : 0;

  const handleSelectPreset = (presetId: string) => {
    setSelectedPresetId(presetId);
    setIsCustomMode(false);
    setActiveDimension('all');
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customTopic.trim()) {
      setIsCustomMode(true);
      setActiveDimension('all');
    }
  };

  const toggleChecked = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleToggleAllVisible = () => {
    const allChecked = visibleQueries.every((q) => checkedIds[q.id]);
    setCheckedIds((prev) => {
      const next = { ...prev };
      visibleQueries.forEach((q) => {
        next[q.id] = !allChecked;
      });
      return next;
    });
  };

  const handleResetChecks = () => {
    setCheckedIds((prev) => {
      const next = { ...prev };
      fanOutQueries.forEach((q) => {
        delete next[q.id];
      });
      return next;
    });
  };

  const copyText = async (text: string, action: 'all' | 'schema') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopiedAction(action);
    window.setTimeout(() => setCopiedAction(null), 2000);
  };

  const handleCopyAll = () => {
    const lines = fanOutQueries.map((item, idx) => {
      const dim = FAN_OUT_DIMENSIONS.find((d) => d.id === item.dimension)?.shortLabel || item.dimension;
      return `${idx + 1}. [${dim}] ${item.query}\n   Answer outline: ${item.suggestedAnswer}`;
    });
    copyText(`Topic: ${currentTopicLabel} (${selectedRegion.label})\n\n${lines.join('\n\n')}`, 'all');
  };

  const handleCopySchema = () => {
    const targetItems = checkedCount > 0
      ? fanOutQueries.filter((q) => checkedIds[q.id])
      : fanOutQueries;
    copyText(buildFaqPageSchemaJson(targetItems), 'schema');
  };

  const handleDownloadCsv = () => {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const rows = [
      ['Dimension', 'Sub-Query', 'Covered', 'Recommended Answer Outline', 'Google Search URL', 'Google Trends URL'].map(esc).join(','),
      ...fanOutQueries.map((item) => {
        const dimLabel = FAN_OUT_DIMENSIONS.find((d) => d.id === item.dimension)?.label || item.dimension;
        return [
          dimLabel,
          item.query,
          checkedIds[item.id] ? 'Yes' : 'No',
          item.suggestedAnswer,
          buildGoogleSearchUrl(item.query, selectedRegion),
          buildGoogleTrendsUrl(item.query, selectedRegion),
        ]
          .map(esc)
          .join(',');
      }),
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `query-fan-out-${(isCustomMode ? customTopic : activePreset.id).toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleConsultation = () => {
    const serviceLabel = `Semantic SEO & Query Fan-Out Optimization for: ${currentTopicLabel} (${selectedRegion.label})`;
    if (onOpenQuote) {
      onOpenQuote(serviceLabel);
    } else {
      window.location.href = `/contact?service=${encodeURIComponent(serviceLabel)}`;
    }
  };

  return (
    <div className="w-full min-h-screen py-10 sm:py-14 bg-[#FAFAF9] text-[#111827]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Clean Editorial Header */}
        <header className="bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C81E1E]">
              Semantic SEO &amp; AI Search Planning
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#111827]">
              Google Query Fan-Out &amp; AI Search Explorer
            </h2>
            <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">
              Map the sub-queries users explore across Google Search, AI Overviews, and AI Mode—covering definitions, comparisons, costs, setup steps, compliance, and regional intent. Check off what your page already answers, verify live trends on Google, and export ready-to-use FAQPage JSON-LD schema.
            </p>
          </div>
        </header>

        {/* Main Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Controls */}
          <aside className="lg:col-span-4 space-y-5">
            {/* Custom Topic Input + Region */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm space-y-4">
              <form onSubmit={handleCustomSubmit} className="space-y-3">
                <div>
                  <label htmlFor="fanout-topic-input" className="block text-xs font-semibold uppercase tracking-wider text-[#374151] mb-1.5">
                    Explore Any Topic or Service
                  </label>
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="fanout-topic-input"
                      type="text"
                      value={customTopic}
                      onChange={(e) => setCustomTopic(e.target.value)}
                      placeholder="e.g. surgical ERP software, Shopify store..."
                      className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-[#D1D5DB] bg-white text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#C81E1E]/20 focus:border-[#C81E1E]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="fanout-region-select" className="block text-xs font-semibold uppercase tracking-wider text-[#374151] mb-1.5">
                    Target Region (Search &amp; Trends)
                  </label>
                  <div className="relative">
                    <Globe className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      id="fanout-region-select"
                      value={regionId}
                      onChange={(e) => setRegionId(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-[#D1D5DB] bg-white text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#C81E1E]/20 focus:border-[#C81E1E]"
                    >
                      {FAN_OUT_REGIONS.map((reg) => (
                        <option key={reg.id} value={reg.id}>
                          {reg.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-lg bg-[#C81E1E] hover:bg-[#A61717] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  Generate Sub-Query Plan
                </button>
              </form>

              <div className="pt-3 border-t border-[#F3F4F6] space-y-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                  Curated Evonix Topic Presets
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  {QUERY_FAN_OUT_PRESETS.map((preset) => {
                    const isSelected = !isCustomMode && selectedPresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectPreset(preset.id)}
                        className={`w-full text-left px-3 py-2 rounded-lg border text-xs font-medium transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                          isSelected
                            ? 'bg-[#FEF2F2] border-[#C81E1E]/40 text-[#991B1B]'
                            : 'bg-white border-[#E5E7EB] text-[#374151] hover:bg-[#F9FAFB]'
                        }`}
                      >
                        <span className="truncate">{preset.label}</span>
                        <span className="text-[10px] text-[#6B7280] whitespace-nowrap shrink-0">
                          {preset.queries.length} Qs
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Honest Transparency Note */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 shadow-sm flex items-start gap-2.5">
              <Info className="w-4 h-4 text-[#6B7280] shrink-0 mt-0.5" />
              <p className="text-xs text-[#4B5563] leading-relaxed">
                Google’s internal AI Mode fan-out queries are proprietary and session-dependent. This tool runs 100% in your browser to structure intent coverage—use the direct <strong>Google</strong> and <strong>Trends</strong> links beside every row to verify real questions and demand live.
              </p>
            </div>
          </aside>

          {/* Right Explorer Results */}
          <section className="lg:col-span-8 space-y-5">
            {/* Summary & Export Bar */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                    Active Topic &bull; {selectedRegion.label}
                  </p>
                  <h3 className="text-lg sm:text-xl font-bold text-[#111827] mt-0.5 break-words">
                    {currentTopicLabel}
                  </h3>
                </div>

                <div className="shrink-0 sm:text-right">
                  <p className="text-xs font-medium text-[#6B7280]">Checklist Coverage</p>
                  <p className="text-2xl font-bold tabular-nums text-[#111827]">
                    {coveragePercent}%
                    <span className="text-xs font-medium text-[#6B7280] ml-1.5">
                      ({checkedCount}/{fanOutQueries.length})
                    </span>
                  </p>
                </div>
              </div>

              {/* Real Progress Bar derived solely from checked boxes */}
              <div className="w-full h-2 rounded-full bg-[#F3F4F6] overflow-hidden">
                <div
                  className="h-full bg-[#C81E1E] transition-all duration-300"
                  style={{ width: `${coveragePercent}%` }}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleCopyAll}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D1D5DB] bg-white hover:bg-[#F9FAFB] text-xs font-semibold text-[#111827] whitespace-nowrap cursor-pointer transition-colors"
                >
                  {copiedAction === 'all' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedAction === 'all' ? 'Copied Queries' : 'Copy All Queries'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopySchema}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D1D5DB] bg-white hover:bg-[#F9FAFB] text-xs font-semibold text-[#111827] whitespace-nowrap cursor-pointer transition-colors"
                >
                  {copiedAction === 'schema' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Code2 className="w-3.5 h-3.5" />}
                  <span>
                    {copiedAction === 'schema'
                      ? 'Copied JSON-LD'
                      : checkedCount > 0
                        ? `Copy Checked FAQ JSON-LD (${checkedCount})`
                        : 'Copy FAQPage JSON-LD'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D1D5DB] bg-white hover:bg-[#F9FAFB] text-xs font-semibold text-[#111827] whitespace-nowrap cursor-pointer transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download CSV</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleAllVisible}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] hover:bg-[#F3F4F6] text-xs font-medium text-[#374151] whitespace-nowrap cursor-pointer transition-colors"
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                  <span>{visibleQueries.every((q) => checkedIds[q.id]) ? 'Uncheck Visible' : 'Check Visible'}</span>
                </button>

                {checkedCount > 0 && (
                  <button
                    type="button"
                    onClick={handleResetChecks}
                    className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-[#6B7280] hover:text-[#111827] whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                )}
              </div>

              {/* Dimension Filter Row */}
              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#F3F4F6]">
                <button
                  type="button"
                  onClick={() => setActiveDimension('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                    activeDimension === 'all'
                      ? 'bg-[#111827] text-white border-[#111827]'
                      : 'bg-white text-[#4B5563] border-[#E5E7EB] hover:bg-[#F9FAFB]'
                  }`}
                >
                  All ({fanOutQueries.length})
                </button>
                {FAN_OUT_DIMENSIONS.map((dim) => {
                  const count = fanOutQueries.filter((q) => q.dimension === dim.id).length;
                  if (count === 0) return null;
                  return (
                    <button
                      key={dim.id}
                      type="button"
                      onClick={() => setActiveDimension(dim.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                        activeDimension === dim.id
                          ? 'bg-[#111827] text-white border-[#111827]'
                          : 'bg-white text-[#4B5563] border-[#E5E7EB] hover:bg-[#F9FAFB]'
                      }`}
                    >
                      {dim.shortLabel} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sub-Query Checklist Cards */}
            <div className="space-y-3">
              {visibleQueries.map((item) => {
                const isChecked = !!checkedIds[item.id];
                const dim = FAN_OUT_DIMENSIONS.find((d) => d.id === item.dimension);
                return (
                  <article
                    key={item.id}
                    className={`bg-white border rounded-xl p-4 sm:p-5 transition-colors ${
                      isChecked ? 'border-emerald-300 bg-emerald-50/30' : 'border-[#E5E7EB]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => toggleChecked(item.id)}
                        aria-label={isChecked ? `Mark "${item.query}" as uncovered` : `Mark "${item.query}" as covered`}
                        className="mt-0.5 text-[#6B7280] hover:text-[#111827] shrink-0 cursor-pointer"
                      >
                        {isChecked ? (
                          <CheckSquare className="w-5 h-5 text-emerald-600" />
                        ) : (
                          <Square className="w-5 h-5" />
                        )}
                      </button>

                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#C81E1E]">
                            {dim?.label || item.dimension}
                          </span>
                          <div className="flex items-center gap-3">
                            <a
                              href={buildGoogleSearchUrl(item.query, selectedRegion)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-[#374151] hover:text-[#C81E1E] whitespace-nowrap"
                            >
                              <Search className="w-3.5 h-3.5" />
                              <span>Google</span>
                              <ExternalLink className="w-3 h-3 opacity-60" />
                            </a>
                            <a
                              href={buildGoogleTrendsUrl(item.query, selectedRegion)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-[#374151] hover:text-[#C81E1E] whitespace-nowrap"
                            >
                              <TrendingUp className="w-3.5 h-3.5" />
                              <span>Trends</span>
                              <ExternalLink className="w-3 h-3 opacity-60" />
                            </a>
                          </div>
                        </div>

                        <h4 className="text-sm sm:text-base font-semibold text-[#111827] leading-snug">
                          {item.query}
                        </h4>

                        <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                          {item.suggestedAnswer}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Contextual Related Resource + Consultation Strip */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-sm font-bold text-[#111827]">
                  Need semantic SEO, schema, or a fast page for this topic?
                </p>
                <p className="text-xs text-[#4B5563]">
                  Explore our matching resource or request a structured SEO &amp; content audit for your website.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {!isCustomMode && (
                  <a
                    href={activePreset.relatedPath}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D1D5DB] bg-white hover:bg-[#F9FAFB] text-xs font-semibold text-[#111827] whitespace-nowrap transition-colors"
                  >
                    <span>{activePreset.relatedLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={handleConsultation}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#111827] hover:bg-[#1F2937] text-white text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors"
                >
                  <span>Request SEO Audit</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* SEO Technical Guide & Registry-Synced FAQs */}
        <ToolArticleGuideSection toolId="ai-visibility-checker" onOpenQuote={onOpenQuote} />
      </div>
    </div>
  );
}

export { AiVisibilityChecker };
