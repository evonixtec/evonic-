import React from 'react';
import { ExternalLink, RefreshCw, ShieldCheck } from 'lucide-react';
import { MARKETPLACE_FEES, MarketplaceFeeId } from '../../data/marketplaceFees';

interface MarketplaceFeeStatusBarProps {
  marketplaceId: MarketplaceFeeId;
}

export const MarketplaceFeeStatusBar: React.FC<MarketplaceFeeStatusBarProps> = ({
  marketplaceId,
}) => {
  const cfg = MARKETPLACE_FEES[marketplaceId];
  if (!cfg) return null;

  return (
    <div className="rounded-xl bg-slate-950/70 border border-slate-800 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs text-slate-300">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          <span>Official Schedule Checked: {cfg.lastVerified}</span>
        </span>
        <span className="text-slate-600 hidden sm:inline" aria-hidden="true">|</span>
        <span className="inline-flex items-center gap-1.5 text-slate-400">
          <RefreshCw className="w-3 h-3 shrink-0" />
          <span>Monitored weekly · {cfg.regionLabel}</span>
        </span>
      </div>
      <a
        href={cfg.officialFeeUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 font-semibold text-teal-400 hover:text-teal-300 transition-colors whitespace-nowrap shrink-0"
      >
        <span>Verify on {cfg.name} Official Page</span>
        <ExternalLink className="w-3 h-3 shrink-0" />
      </a>
    </div>
  );
};

export default MarketplaceFeeStatusBar;
