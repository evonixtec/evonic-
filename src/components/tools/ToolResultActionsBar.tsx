import React, { useEffect, useState } from 'react';
import { Bookmark, History, Share2, Printer, Check, Trash2, Copy, X } from 'lucide-react';

interface SavedSnapshot {
  id: string;
  savedAt: string;
  summary: string;
  lines: string[];
  url: string;
}

interface ToolResultActionsBarProps {
  toolSlug: string;
  toolName: string;
  canonicalUrl: string;
  workspaceRef: React.RefObject<HTMLDivElement | null>;
}

const MAX_SAVED_ITEMS = 15;

function getStorageKey(slug: string): string {
  return `evonix_calc_history_${slug}`;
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
    const cleanLabel = label.replace(/\s+/g, ' ').trim().slice(0, 40);
    if (cleanLabel) {
      lines.push(`${cleanLabel}: ${val}`);
    }
  });

  const text = (container.innerText || '')
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter((l) => l.length > 2 && l.length < 90 && /[$£€¥]|PKR|AED|%|Total|Profit|VAT|Fee|Net|Margin/i.test(l));

  const seen = new Set<string>(lines);
  for (const line of text) {
    if (!seen.has(line)) {
      seen.add(line);
      lines.push(line);
    }
    if (lines.length >= 16) break;
  }

  return lines.slice(0, 16);
}

/**
 * Shared client-side Save, Saved History, Share Link, and PDF Print toolbar
 * mounted automatically across every calculator/tool workspace.
 */
export const ToolResultActionsBar: React.FC<ToolResultActionsBarProps> = ({
  toolSlug,
  toolName,
  canonicalUrl,
  workspaceRef,
}) => {
  const [historyOpen, setHistoryOpen] = useState(false);
  const [snapshots, setSnapshots] = useState<SavedSnapshot[]>([]);
  const [feedback, setFeedback] = useState<'saved' | 'shared' | 'copied-id' | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setSnapshots(readSnapshots(toolSlug));
    setHistoryOpen(false);
  }, [toolSlug]);

  const flash = (type: 'saved' | 'shared') => {
    setFeedback(type);
    window.setTimeout(() => setFeedback(null), 2000);
  };

  const handleSave = () => {
    const lines = captureWorkspaceLines(workspaceRef.current);
    const summary =
      lines.slice(0, 3).join(' · ') || `${toolName} snapshot saved from workspace`;
    const entry: SavedSnapshot = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      savedAt: new Date().toISOString(),
      summary,
      lines,
      url: canonicalUrl,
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

  const handleShare = async () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.href : canonicalUrl;
    try {
      if (navigator.share) {
        await navigator.share({
          title: toolName,
          text: `${toolName} — Free calculator by Evonix Technologies`,
          url: shareUrl,
        });
        flash('shared');
        return;
      }
    } catch {
      // Fall back to clipboard copy if user cancels or share fails
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      flash('shared');
    } catch {
      // Graceful fallback
    }
  };

  const handleCopySnapshot = async (snap: SavedSnapshot) => {
    const payload = [
      `${toolName} (${new Date(snap.savedAt).toLocaleString()})`,
      ...snap.lines,
      `Source: ${snap.url}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(payload);
      setCopiedId(snap.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failures gracefully
    }
  };

  const handlePrintPdf = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <div className="print:hidden space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
        <span className="text-[11px] font-medium text-slate-400">
          Saved locally in this browser · No account required
        </span>

        <div className="flex flex-wrap items-center gap-1.5">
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
                <span>Save Result</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setHistoryOpen((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
              historyOpen
                ? 'bg-blue-600/20 border-blue-500/60 text-blue-300'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-100'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Saved ({snapshots.length})</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-semibold transition-colors cursor-pointer"
          >
            {feedback === 'shared' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Link Copied</span>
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
              No saved snapshots yet. Adjust your inputs and click &ldquo;Save Result&rdquo; to store a copy in this browser.
            </p>
          ) : (
            <ul className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {snapshots.map((snap) => (
                <li
                  key={snap.id}
                  className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-2.5 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="text-[11px] font-mono text-slate-400">
                      {new Date(snap.savedAt).toLocaleString()}
                    </div>
                    <p className="text-xs text-slate-200 break-words line-clamp-2">
                      {snap.summary}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopySnapshot(snap)}
                      title="Copy snapshot"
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
