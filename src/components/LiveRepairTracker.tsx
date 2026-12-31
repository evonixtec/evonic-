import React, { useState } from 'react';
import { Clock, Search, AlertCircle, Wrench, FileCheck2 } from 'lucide-react';
import { ToolArticleGuideSection } from './common/ToolArticleGuideSection';
import {
  lookupPublicRepairTicket,
  lookupPublicQuoteStatus,
  type StoredRepairTicketDoc,
  type StoredQuoteStatusDoc,
} from '../lib/leadsRepository';

export interface LiveRepairTrackerProps {
  onOpenQuote?: (serviceType?: string) => void;
}

const REPAIR_STATUS_BADGE: Record<string, { label: string; className: string }> = {
  received: {
    label: 'Received at Bench',
    className: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  diagnosing: {
    label: 'Diagnosing',
    className: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  repairing: {
    label: 'In Micro-Soldering / Repair',
    className: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  ready: {
    label: 'Ready for Pickup / Dispatch',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  delivered: {
    label: 'Delivered & Closed',
    className: 'bg-slate-100 text-slate-700 border-slate-300',
  },
};

const QUOTE_STATUS_BADGE: Record<string, { label: string; step: number; className: string }> = {
  new: {
    label: 'Received — Under Review',
    step: 1,
    className: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  contacted: {
    label: 'Engineer Assigned / Contacted',
    step: 2,
    className: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  quoted: {
    label: 'Proposal & Quote Issued',
    step: 3,
    className: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  won: {
    label: 'Approved & In Delivery',
    step: 4,
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  closed: {
    label: 'Closed / Completed',
    step: 4,
    className: 'bg-slate-100 text-slate-700 border-slate-300',
  },
};

export const LiveRepairTracker: React.FC<LiveRepairTrackerProps> = ({ onOpenQuote }) => {
  const [mode, setMode] = useState<'repair' | 'quote'>('repair');
  const [codeInput, setCodeInput] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [ticket, setTicket] = useState<StoredRepairTicketDoc | null>(null);
  const [quoteStatus, setQuoteStatus] = useState<StoredQuoteStatusDoc | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const switchMode = (nextMode: 'repair' | 'quote') => {
    setMode(nextMode);
    setTicket(null);
    setQuoteStatus(null);
    setNotFound(false);
    setSearchError(null);
  };

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = codeInput.trim().toUpperCase();
    if (!cleaned) return;
    setIsSearching(true);
    setNotFound(false);
    setSearchError(null);
    setTicket(null);
    setQuoteStatus(null);

    try {
      if (mode === 'repair') {
        const result = await lookupPublicRepairTicket(cleaned);
        if (!result) setNotFound(true);
        else setTicket(result);
      } else {
        const result = await lookupPublicQuoteStatus(cleaned);
        if (!result) setNotFound(true);
        else setQuoteStatus(result);
      }
    } catch {
      setSearchError('Could not retrieve status right now. Please check your reference code and try again.');
    } finally {
      setIsSearching(false);
    }
  };

  const repairBadge = ticket ? REPAIR_STATUS_BADGE[ticket.status] || REPAIR_STATUS_BADGE.received : null;
  const quoteBadge = quoteStatus
    ? QUOTE_STATUS_BADGE[quoteStatus.status] || QUOTE_STATUS_BADGE.new
    : null;

  return (
    <div className="py-12 bg-[#f5f5f7] min-h-screen text-[#1d1d1f] font-[-apple-system,BlinkMacSystemFont,'SF_Pro_Text','Helvetica_Neue',sans-serif]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="apple-glass-box p-6 space-y-3">
          <div className="apple-badge">
            <Clock className="w-3.5 h-3.5 text-[#0071e3]" />
            <span>Live Status Desk · Privacy-Safe Lookup</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1d1d1f]">
            {mode === 'repair' ? 'Live RMA Bench Repair Tracker' : 'Live Quote Request Status Tracker'}
          </h2>
          <p className="text-xs sm:text-sm text-[#86868b]">
            {mode === 'repair'
              ? 'Enter the exact RMA ticket ID sent when you booked your device to check bench status, current readings, and technician notes.'
              : 'Enter the exact Quote Reference ID you received after submitting a quote request to track engineering review progress.'}
          </p>

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={() => switchMode('repair')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                mode === 'repair'
                  ? 'bg-[#0071e3] text-white border-[#0071e3]'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>Repair Ticket (RMA)</span>
            </button>
            <button
              type="button"
              onClick={() => switchMode('quote')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                mode === 'quote'
                  ? 'bg-[#C81E1E] text-white border-[#C81E1E]'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <FileCheck2 className="w-3.5 h-3.5" />
              <span>Quote Reference Status</span>
            </button>
          </div>
        </div>

        <div className="apple-glass-box p-6 space-y-6">
          <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              aria-label={mode === 'repair' ? 'Enter RMA Ticket Number' : 'Enter Quote Reference Number'}
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder={
                mode === 'repair'
                  ? 'Enter exact RMA Ticket # (e.g. EVX-4821-ABC)'
                  : 'Enter exact Quote Ref # (e.g. EVX-2026-1234)'
              }
              className="apple-input flex-1 font-mono text-xs uppercase"
            />
            <button
              type="submit"
              disabled={isSearching}
              className="apple-calculate-btn w-full sm:w-auto px-6 py-2.5 cursor-pointer disabled:opacity-60"
            >
              <Search className="w-4 h-4" />
              <span>{isSearching ? 'Checking...' : mode === 'repair' ? 'Track Ticket' : 'Check Quote'}</span>
            </button>
          </form>

          {searchError && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{searchError}</span>
            </div>
          )}

          {notFound && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>
                No {mode === 'repair' ? 'repair ticket' : 'quote status'} matched{' '}
                <strong className="font-mono">{codeInput.trim().toUpperCase()}</strong>. Please check the exact code from your confirmation message or contact us on WhatsApp.
              </span>
            </div>
          )}

          {ticket && repairBadge && (
            <div className="apple-result-box p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-black/6 pb-3 gap-2">
                <div>
                  <span className="text-xs text-[#86868b]">Ticket:</span>
                  <span className="font-mono font-bold text-[#1d1d1f] ml-1">{ticket.ticketId}</span>
                  <span className="text-xs text-[#86868b] ml-4">
                    Device: <strong className="text-[#1d1d1f]">{ticket.deviceModel}</strong>
                  </span>
                </div>
                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border self-start sm:self-auto ${repairBadge.className}`}
                >
                  {repairBadge.label}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-white/80 border border-slate-200/80 rounded-xl">
                  <span className="text-[#86868b] block text-[10px] font-medium">Bench Current</span>
                  <span className="font-mono text-slate-900 font-bold">
                    {ticket.benchCurrent || 'Pending Inspection'}
                  </span>
                </div>
                <div className="p-3 bg-white/80 border border-slate-200/80 rounded-xl">
                  <span className="text-[#86868b] block text-[10px] font-medium">Voltage Rails</span>
                  <span className="font-mono text-slate-900 font-bold">
                    {ticket.voltageRails || 'Pending Inspection'}
                  </span>
                </div>
                <div className="p-3 bg-white/80 border border-slate-200/80 rounded-xl">
                  <span className="text-[#86868b] block text-[10px] font-medium">Certified Warranty</span>
                  <span className="font-mono text-emerald-700 font-bold">
                    {ticket.warranty || '90-Day Parts & Labor'}
                  </span>
                </div>
              </div>

              <p className="text-xs text-[#1d1d1f] bg-white/60 p-3.5 rounded-xl border border-black/6 leading-relaxed">
                <strong>Technician Notes:</strong>{' '}
                {ticket.technicianNotes ||
                  'Device logged in lab queue. Technician notes will appear here after inspection.'}
              </p>
            </div>
          )}

          {quoteStatus && quoteBadge && (
            <div className="apple-result-box p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-black/6 pb-3 gap-2">
                <div>
                  <span className="text-xs text-[#86868b]">Reference:</span>
                  <span className="font-mono font-bold text-[#1d1d1f] ml-1">
                    {quoteStatus.referenceId}
                  </span>
                  <span className="text-xs text-[#86868b] ml-4">
                    Service: <strong className="text-[#1d1d1f]">{quoteStatus.serviceType}</strong>
                  </span>
                </div>
                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border self-start sm:self-auto ${quoteBadge.className}`}
                >
                  {quoteBadge.label}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2 text-[10px] font-bold text-center">
                {['Received', 'Contacted', 'Quoted', 'Approved'].map((label, idx) => {
                  const active = quoteBadge.step >= idx + 1;
                  return (
                    <div
                      key={label}
                      className={`py-2 px-1 rounded-lg border ${
                        active
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-white/60 border-slate-200 text-slate-400'
                      }`}
                    >
                      {label}
                    </div>
                  );
                })}
              </div>

              {quoteStatus.updatedAt?.toDate && (
                <p className="text-[11px] text-[#64748b]">
                  Last updated: {quoteStatus.updatedAt.toDate().toLocaleString()}
                </p>
              )}
            </div>
          )}

          {!ticket && !quoteStatus && !notFound && !searchError && (
            <div className="p-4 rounded-xl bg-white/70 border border-slate-200/80 text-xs text-[#64748b] text-center">
              All lookups are private and require your exact reference ID. No personal phone numbers, emails, or customer names are ever displayed publicly.
            </div>
          )}
        </div>

        <ToolArticleGuideSection toolId="live-repair-tracker" onOpenQuote={onOpenQuote} />
      </div>
    </div>
  );
};
