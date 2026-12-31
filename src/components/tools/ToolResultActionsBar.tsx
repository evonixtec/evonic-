import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Bookmark,
  History,
  Share2,
  Printer,
  Check,
  Trash2,
  Copy,
  X,
  FileText,
  Download,
  UserCheck,
  QrCode,
} from 'lucide-react';

export interface BrandedReportMeta {
  clientName: string;
  preparedBy: string;
  referenceCode: string;
  notes: string;
  includeBrandHeader: boolean;
}

export const DEFAULT_REPORT_META: BrandedReportMeta = {
  clientName: '',
  preparedBy: 'Evonix Technologies',
  referenceCode: '',
  notes: '',
  includeBrandHeader: true,
};

interface SavedSnapshot {
  id: string;
  savedAt: string;
  clientName?: string;
  referenceCode?: string;
  notes?: string;
  summary: string;
  lines: string[];
  url: string;
}

interface SharedReportPayload {
  t: string; // toolName
  c?: string; // clientName
  b?: string; // preparedBy
  r?: string; // referenceCode
  n?: string; // notes
  l: string[]; // lines
  d: string; // ISO date
}

interface ToolResultActionsBarProps {
  toolSlug: string;
  toolName: string;
  canonicalUrl: string;
  workspaceRef: React.RefObject<HTMLDivElement | null>;
  reportMeta: BrandedReportMeta;
  onReportMetaChange: (next: BrandedReportMeta) => void;
  onQrDataUrlChange?: (dataUrl: string | null) => void;
}

const MAX_SAVED_ITEMS = 15;
const BRANDING_STORAGE_KEY = 'evonix_pdf_branding';

function getStorageKey(slug: string): string {
  return `evonix_calc_history_${slug}`;
}

export function loadSavedReportMeta(): BrandedReportMeta {
  if (typeof window === 'undefined') return DEFAULT_REPORT_META;
  try {
    const raw = localStorage.getItem(BRANDING_STORAGE_KEY);
    if (!raw) return DEFAULT_REPORT_META;
    const parsed = JSON.parse(raw);
    return {
      clientName: typeof parsed.clientName === 'string' ? parsed.clientName.slice(0, 100) : '',
      preparedBy:
        typeof parsed.preparedBy === 'string' && parsed.preparedBy.trim()
          ? parsed.preparedBy.slice(0, 100)
          : 'Evonix Technologies',
      referenceCode:
        typeof parsed.referenceCode === 'string' ? parsed.referenceCode.slice(0, 40) : '',
      notes: typeof parsed.notes === 'string' ? parsed.notes.slice(0, 600) : '',
      includeBrandHeader: parsed.includeBrandHeader !== false,
    };
  } catch {
    return DEFAULT_REPORT_META;
  }
}

function saveReportMeta(meta: BrandedReportMeta): void {
  try {
    localStorage.setItem(BRANDING_STORAGE_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage quota errors
  }
}

function readSnapshots(slug: string): SavedSnapshot[] {
  try {
    const raw = localStorage.getItem(getStorageKey(slug));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_SAVED_ITEMS) : [];
  } catch {
    return [];
  }
}

function encodeSharePayload(payload: SharedReportPayload): string {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeSharePayload(encoded: string): SharedReportPayload | null {
  try {
    const padded = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json);
    if (parsed && typeof parsed.t === 'string' && Array.isArray(parsed.l)) {
      return parsed as SharedReportPayload;
    }
    return null;
  } catch {
    return null;
  }
}

function captureWorkspaceLines(container: HTMLDivElement | null): string[] {
  if (!container) return [];
  const lines: string[] = [];

  const inputs = container.querySelectorAll<HTMLInputElement | HTMLSelectElement>(
    'input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]), select'
  );
  inputs.forEach((el) => {
    const val = el.value?.trim();
    if (!val) return;
    const label =
      el.getAttribute('aria-label') ||
      (el.id ? container.querySelector(`label[for="${el.id}"]`)?.textContent : null) ||
      el.closest('label')?.textContent ||
      el.getAttribute('placeholder') ||
      '';
    const cleanLabel = label.replace(/\s+/g, ' ').trim().slice(0, 44);
    if (cleanLabel) {
      lines.push(`${cleanLabel}: ${val}`);
    }
  });

  const text = (container.innerText || '')
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(
      (l) =>
        l.length > 2 &&
        l.length < 100 &&
        /[$£€¥]|PKR|AED|SAR|%|Total|Profit|VAT|Fee|Net|Margin|Tax|Cost|CBM|Duty/i.test(l)
    );

  const seen = new Set<string>(lines);
  for (const line of text) {
    if (!seen.has(line)) {
      seen.add(line);
      lines.push(line);
    }
    if (lines.length >= 20) break;
  }

  return lines.slice(0, 20);
}

function buildTextReport(params: {
  toolName: string;
  canonicalUrl: string;
  reportMeta: BrandedReportMeta;
  lines: string[];
  timestamp?: string;
}): string {
  const headerLines = [
    '================================================',
    `${params.reportMeta.preparedBy || 'Evonix Technologies'} — Calculation Report`,
    `Tool: ${params.toolName}`,
    `Generated: ${params.timestamp || new Date().toLocaleString()}`,
  ];
  if (params.reportMeta.clientName.trim()) {
    headerLines.push(`Prepared For: ${params.reportMeta.clientName.trim()}`);
  }
  if (params.reportMeta.referenceCode.trim()) {
    headerLines.push(`Reference: ${params.reportMeta.referenceCode.trim()}`);
  }
  headerLines.push(`Source: ${params.canonicalUrl}`);
  headerLines.push('================================================');
  headerLines.push('');

  const bodyLines =
    params.lines.length > 0
      ? params.lines
      : ['(No numeric fields captured — review PDF export for full visual breakdown.)'];

  const footerLines: string[] = [''];
  if (params.reportMeta.notes.trim()) {
    footerLines.push('Notes & Assumptions:');
    footerLines.push(params.reportMeta.notes.trim());
    footerLines.push('');
  }
  footerLines.push('Prepared with Evonix Technologies Free Business Tools');
  footerLines.push('www.evonixtec.com · info@evonixtec.com · +92 326 3240002');

  return [...headerLines, ...bodyLines, ...footerLines].join('\n');
}

/**
 * Shared client-side Branded PDF Report Builder, Save History, Download TXT,
 * Shareable Snapshot Link + Scannable QR Code, and Print PDF toolbar.
 */
export const ToolResultActionsBar: React.FC<ToolResultActionsBarProps> = ({
  toolSlug,
  toolName,
  canonicalUrl,
  workspaceRef,
  reportMeta,
  onReportMetaChange,
  onQrDataUrlChange,
}) => {
  const [historyOpen, setHistoryOpen] = useState(false);
  const [brandingOpen, setBrandingOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState(canonicalUrl);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [sharedReport, setSharedReport] = useState<SharedReportPayload | null>(null);
  const [snapshots, setSnapshots] = useState<SavedSnapshot[]>([]);
  const [feedback, setFeedback] = useState<'saved' | 'shared' | 'downloaded' | 'qr-copied' | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setSnapshots(readSnapshots(toolSlug));
    setHistoryOpen(false);
    setQrOpen(false);
    if (typeof window !== 'undefined') {
      const param = new URLSearchParams(window.location.search).get('evx_report');
      if (param) {
        const decoded = decodeSharePayload(param);
        setSharedReport(decoded);
      } else {
        setSharedReport(null);
      }
    }
  }, [toolSlug]);

  // Keep a valid baseline QR ready for PDF printing
  useEffect(() => {
    let active = true;
    QRCode.toDataURL(canonicalUrl, { width: 140, margin: 1, errorCorrectionLevel: 'M' })
      .then((url) => {
        if (!active) return;
        onQrDataUrlChange?.(url);
      })
      .catch(() => {
        if (active) onQrDataUrlChange?.(null);
      });
    return () => {
      active = false;
    };
  }, [canonicalUrl, onQrDataUrlChange]);

  const flash = (type: 'saved' | 'shared' | 'downloaded' | 'qr-copied') => {
    setFeedback(type);
    window.setTimeout(() => setFeedback(null), 2000);
  };

  const updateMeta = <K extends keyof BrandedReportMeta>(key: K, value: BrandedReportMeta[K]) => {
    const next = { ...reportMeta, [key]: value };
    onReportMetaChange(next);
    saveReportMeta(next);
  };

  const buildCurrentShareUrl = (): string => {
    const lines = captureWorkspaceLines(workspaceRef.current).slice(0, 12);
    const payload: SharedReportPayload = {
      t: toolName,
      c: reportMeta.clientName.trim() || undefined,
      b: reportMeta.preparedBy.trim() || undefined,
      r: reportMeta.referenceCode.trim() || undefined,
      n: reportMeta.notes.trim().slice(0, 240) || undefined,
      l: lines,
      d: new Date().toISOString(),
    };
    const encoded = encodeSharePayload(payload);
    // Keep URL compact enough for reliable QR scanning (< 1800 chars)
    if (encoded.length > 1400) {
      return canonicalUrl;
    }
    const base = typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : canonicalUrl;
    return `${base}?evx_report=${encoded}`;
  };

  const handleOpenQr = async () => {
    const nextOpen = !qrOpen;
    setQrOpen(nextOpen);
    setBrandingOpen(false);
    setHistoryOpen(false);
    if (nextOpen) {
      const url = buildCurrentShareUrl();
      setShareUrl(url);
      try {
        const dataUrl = await QRCode.toDataURL(url, {
          width: 240,
          margin: 2,
          color: { dark: '#0f172a', light: '#ffffff' },
          errorCorrectionLevel: 'M',
        });
        setQrDataUrl(dataUrl);
        onQrDataUrlChange?.(dataUrl);
      } catch {
        setQrDataUrl(null);
      }
    }
  };

  const handleSave = () => {
    const lines = captureWorkspaceLines(workspaceRef.current);
    const summary =
      lines.slice(0, 3).join(' · ') || `${toolName} snapshot saved from workspace`;
    const entry: SavedSnapshot = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      savedAt: new Date().toISOString(),
      clientName: reportMeta.clientName.trim() || undefined,
      referenceCode: reportMeta.referenceCode.trim() || undefined,
      notes: reportMeta.notes.trim() || undefined,
      summary,
      lines,
      url: buildCurrentShareUrl(),
    };
    const next = [entry, ...snapshots].slice(0, MAX_SAVED_ITEMS);
    setSnapshots(next);
    try {
      localStorage.setItem(getStorageKey(toolSlug), JSON.stringify(next));
    } catch {
      // Ignore storage quota errors gracefully
    }
    flash('saved');
  };

  const handleDelete = (id: string) => {
    const next = snapshots.filter((s) => s.id !== id);
    setSnapshots(next);
    try {
      localStorage.setItem(getStorageKey(toolSlug), JSON.stringify(next));
    } catch {
      // Ignore storage quota errors gracefully
    }
  };

  const handleClearAll = () => {
    setSnapshots([]);
    try {
      localStorage.removeItem(getStorageKey(toolSlug));
    } catch {
      // Ignore storage errors gracefully
    }
  };

  const handleDownloadTxt = () => {
    const lines = captureWorkspaceLines(workspaceRef.current);
    const reportText = buildTextReport({
      toolName,
      canonicalUrl,
      reportMeta,
      lines,
    });
    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeClient = reportMeta.clientName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    a.href = url;
    a.download = `${toolSlug}${safeClient ? `-${safeClient}` : ''}-report.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    flash('downloaded');
  };

  const handleShare = async () => {
    const url = buildCurrentShareUrl();
    setShareUrl(url);
    const shareTitle = reportMeta.clientName.trim()
      ? `${toolName} — ${reportMeta.clientName.trim()}`
      : toolName;
    try {
      if (navigator.share) {
        await navigator.share({
          title: shareTitle,
          text: `${shareTitle} — Calculation report by ${reportMeta.preparedBy || 'Evonix Technologies'}`,
          url,
        });
        flash('shared');
        return;
      }
    } catch {
      // Fall back to clipboard copy
    }

    try {
      await navigator.clipboard.writeText(url);
      flash('shared');
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleCopyQrLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      flash('qr-copied');
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleCopySnapshot = async (snap: SavedSnapshot) => {
    const payload = buildTextReport({
      toolName,
      canonicalUrl: snap.url,
      reportMeta: {
        clientName: snap.clientName || reportMeta.clientName,
        preparedBy: reportMeta.preparedBy,
        referenceCode: snap.referenceCode || reportMeta.referenceCode,
        notes: snap.notes || reportMeta.notes,
        includeBrandHeader: true,
      },
      lines: snap.lines,
      timestamp: new Date(snap.savedAt).toLocaleString(),
    });
    try {
      await navigator.clipboard.writeText(payload);
      setCopiedId(snap.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failures gracefully
    }
  };

  const handlePrintPdf = async () => {
    let nextMeta = reportMeta;
    if (!reportMeta.referenceCode.trim()) {
      const autoRef = `EVX-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${Math.floor(
        100 + Math.random() * 900
      )}`;
      nextMeta = { ...reportMeta, referenceCode: autoRef };
      onReportMetaChange(nextMeta);
      saveReportMeta(nextMeta);
    }
    try {
      const url = buildCurrentShareUrl();
      const qr = await QRCode.toDataURL(url, { width: 140, margin: 1, errorCorrectionLevel: 'M' });
      onQrDataUrlChange?.(qr);
    } catch {
      // Ignore QR error during print
    }
    window.setTimeout(() => window.print(), 80);
  };

  const hasClientDetails = Boolean(
    reportMeta.clientName.trim() || reportMeta.notes.trim() || reportMeta.referenceCode.trim()
  );

  return (
    <div className="print:hidden space-y-3">
      {/* Shared Snapshot Banner when opened via QR / Share Link */}
      {sharedReport && (
        <div className="rounded-xl bg-sky-950/70 border border-sky-500/40 p-4 space-y-2 text-left">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                Shared Report Snapshot Loaded
              </div>
              <p className="text-xs text-slate-200 mt-0.5">
                {sharedReport.b || 'Evonix Technologies'}
                {sharedReport.c ? ` · Prepared for ${sharedReport.c}` : ''}
                {sharedReport.r ? ` · Ref: ${sharedReport.r}` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSharedReport(null)}
              aria-label="Dismiss shared snapshot"
              className="p-1 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {sharedReport.l.length > 0 && (
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] font-mono text-slate-200 pt-1">
              {sharedReport.l.map((line, i) => (
                <li key={i} className="px-2.5 py-1 rounded bg-slate-900/70 border border-slate-700/60 truncate">
                  {line}
                </li>
              ))}
            </ul>
          )}
          {sharedReport.n && (
            <p className="text-[11px] text-slate-300 italic">Note: {sharedReport.n}</p>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
        <div className="flex items-center gap-2 text-[11px] font-medium text-slate-400">
          <span>Saved locally · Shareable QR &amp; PDF ready</span>
          {hasClientDetails && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-semibold">
              <UserCheck className="w-3 h-3" />
              <span>{reportMeta.clientName.trim() || 'Report Notes Added'}</span>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setBrandingOpen((prev) => !prev);
              setHistoryOpen(false);
              setQrOpen(false);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
              brandingOpen
                ? 'bg-red-600/20 border-red-500/60 text-red-200'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-100'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-red-400" />
            <span>Branding</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-semibold transition-colors cursor-pointer"
          >
            {feedback === 'saved' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Saved</span>
              </>
            ) : (
              <>
                <Bookmark className="w-3.5 h-3.5 text-amber-400" />
                <span>Save</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setHistoryOpen((prev) => !prev);
              setBrandingOpen(false);
              setQrOpen(false);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
              historyOpen
                ? 'bg-blue-600/20 border-blue-500/60 text-blue-300'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-100'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>({snapshots.length})</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadTxt}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-semibold transition-colors cursor-pointer"
          >
            {feedback === 'downloaded' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Done</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5 text-teal-400" />
                <span>TXT</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleOpenQr}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
              qrOpen
                ? 'bg-indigo-600/20 border-indigo-500/60 text-indigo-200'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-100'
            }`}
          >
            <QrCode className="w-3.5 h-3.5 text-indigo-400" />
            <span>QR</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-semibold transition-colors cursor-pointer"
          >
            {feedback === 'shared' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5 text-sky-400" />
                <span>Share</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* QR Code Share Panel */}
      {qrOpen && (
        <div className="rounded-xl bg-slate-950 border border-slate-700/80 p-4 flex flex-col sm:flex-row items-center gap-4 text-left">
          <div className="p-2 bg-white rounded-xl shrink-0">
            {qrDataUrl ? (
              <img src={qrDataUrl} alt={`QR code for ${toolName}`} className="w-36 h-36 block" />
            ) : (
              <div className="w-36 h-36 flex items-center justify-center text-xs text-slate-500">
                Generating...
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                  Scannable Report QR Code
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Scan on any phone to view this calculation snapshot instantly. This QR code also prints on your exported PDF footer.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQrOpen(false)}
                aria-label="Close QR panel"
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopyQrLink}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer"
              >
                {feedback === 'qr-copied' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{feedback === 'qr-copied' ? 'Share Link Copied' : 'Copy Snapshot URL'}</span>
              </button>
              {qrDataUrl && (
                <a
                  href={qrDataUrl}
                  download={`${toolSlug}-qr.png`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PNG</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Branded PDF Report Options Panel */}
      {brandingOpen && (
        <div className="rounded-xl bg-slate-950 border border-slate-700/80 p-4 space-y-3 text-left">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                Branded PDF Report Details
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Customize client name, reference number, and notes printed on your PDF &amp; TXT exports.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setBrandingOpen(false)}
              aria-label="Close branding options"
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-slate-300">Client / Business Name</span>
              <input
                type="text"
                maxLength={100}
                value={reportMeta.clientName}
                onChange={(e) => updateMeta('clientName', e.target.value)}
                placeholder="e.g. Apex Sports Exports"
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#C81E1E]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-slate-300">Prepared By (Header Brand)</span>
              <input
                type="text"
                maxLength={100}
                value={reportMeta.preparedBy}
                onChange={(e) => updateMeta('preparedBy', e.target.value)}
                placeholder="Evonix Technologies"
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#C81E1E]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-slate-300">Report / Quote Reference</span>
              <input
                type="text"
                maxLength={40}
                value={reportMeta.referenceCode}
                onChange={(e) => updateMeta('referenceCode', e.target.value)}
                placeholder="Auto-generated if blank"
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-[#C81E1E]"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-[11px] font-semibold text-slate-300">Notes, Terms &amp; Assumptions</span>
            <textarea
              rows={2}
              maxLength={600}
              value={reportMeta.notes}
              onChange={(e) => updateMeta('notes', e.target.value)}
              placeholder="e.g. Rates verified for Q4 2026. Final landed freight excludes local customs clearance."
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#C81E1E]"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={reportMeta.includeBrandHeader}
                onChange={(e) => updateMeta('includeBrandHeader', e.target.checked)}
                className="rounded border-slate-600 bg-slate-900 text-[#C81E1E] focus:ring-[#C81E1E]"
              />
              <span>Include Evonix logo, QR code &amp; contact footer on PDF</span>
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onReportMetaChange(DEFAULT_REPORT_META);
                  saveReportMeta(DEFAULT_REPORT_META);
                }}
                className="text-[11px] font-semibold text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={handlePrintPdf}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white text-xs font-semibold cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / Save as PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Saved Snapshots Panel */}
      {historyOpen && (
        <div className="rounded-xl bg-slate-950 border border-slate-700/80 p-4 space-y-3 text-left">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Saved Snapshots — {toolName}
            </h3>
            <div className="flex items-center gap-2">
              {snapshots.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="text-[11px] font-semibold text-red-400 hover:text-red-300 cursor-pointer"
                >
                  Clear All
                </button>
              )}
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                aria-label="Close saved snapshots"
                className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {snapshots.length === 0 ? (
            <p className="text-xs text-slate-400 py-2">
              No saved snapshots yet. Add your inputs (and optional client details) then click &ldquo;Save&rdquo;.
            </p>
          ) : (
            <ul className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {snapshots.map((snap) => (
                <li
                  key={snap.id}
                  className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-2.5 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-400">
                      <span>{new Date(snap.savedAt).toLocaleString()}</span>
                      {snap.clientName && (
                        <span className="font-sans font-semibold text-emerald-300">
                          · {snap.clientName}
                        </span>
                      )}
                      {snap.referenceCode && (
                        <span className="text-amber-300">({snap.referenceCode})</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-200 break-words line-clamp-2">
                      {snap.summary}
                    </p>
                    {snap.notes && (
                      <p className="text-[11px] text-slate-400 italic line-clamp-1">
                        Note: {snap.notes}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopySnapshot(snap)}
                      title="Copy full branded report"
                      className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                    >
                      {copiedId === snap.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(snap.id)}
                      title="Delete snapshot"
                      className="p-1.5 rounded-md bg-slate-800 hover:bg-red-950 text-slate-300 hover:text-red-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export default ToolResultActionsBar;
