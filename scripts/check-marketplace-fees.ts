import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { ALL_MONITORED_MARKETPLACES, MarketplaceFeeConfig } from '../src/data/marketplaceFees';

type CheckStatus =
  | 'OK'
  | 'BASELINE_UPDATED'
  | 'DRIFT_DETECTED'
  | 'NEEDS_MANUAL_REVIEW';

interface SnapshotEntry {
  status: string;
  lastVerified: string;
  httpStatus: number | null;
  contentHash: string | null;
  missingTokens: string[];
  note?: string;
}

interface SnapshotFile {
  lastCheckedAt: string;
  schedule: string;
  note: string;
  marketplaces: Record<string, SnapshotEntry>;
}

const SNAPSHOT_PATH = path.resolve(process.cwd(), 'src/data/marketplaceFeeSnapshot.json');
const REPORT_DIR = path.resolve(process.cwd(), 'reports');
const REPORT_PATH = path.join(REPORT_DIR, 'fee-check-report.md');

const UPDATE_BASELINE = process.argv.includes('--update-baseline');
const FAIL_ON_DRIFT = process.argv.includes('--fail-on-drift');

function stripHtmlToText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractFeeLinesHash(text: string): string {
  // Hash only lines/snippets containing numbers, %, $, £, or € so minor nav edits cause fewer false positives.
  const tokens =
    text.match(/[^.!?]{0,60}(?:\d+(?:\.\d+)?%|\$\d+(?:\.\d+)?|£\d+(?:\.\d+)?|€\d+(?:\.\d+)?)[^.!?]{0,60}/g) ||
    [];
  const normalized = tokens.slice(0, 80).join('|').toLowerCase();
  return crypto.createHash('sha256').update(normalized || text.slice(0, 4000)).digest('hex').slice(0, 16);
}

async function fetchWithTimeout(url: string, timeoutMs = 15000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (compatible; EvonixFeeMonitor/1.0; +https://www.evonixtec.com/tools)',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

async function checkMarketplace(
  cfg: MarketplaceFeeConfig,
  prev?: SnapshotEntry
): Promise<{ status: CheckStatus; entry: SnapshotEntry; details: string }> {
  try {
    const res = await fetchWithTimeout(cfg.officialFeeUrl);
    if (!res.ok) {
      return {
        status: 'NEEDS_MANUAL_REVIEW',
        entry: {
          status: 'NEEDS_MANUAL_REVIEW',
          lastVerified: prev?.lastVerified || cfg.lastVerified,
          httpStatus: res.status,
          contentHash: prev?.contentHash || null,
          missingTokens: prev?.missingTokens || [],
          note: `HTTP ${res.status} (site may block automated checks — verify manually)`,
        },
        details: `HTTP ${res.status} returned — open official page to verify manually.`,
      };
    }

    const html = await res.text();
    const text = stripHtmlToText(html);
    const lower = text.toLowerCase();
    const missingTokens = cfg.watchTokens.filter((t) => !lower.includes(t.toLowerCase()));
    const contentHash = extractFeeLinesHash(text);

    const hashChanged = Boolean(prev?.contentHash && prev.contentHash !== contentHash);
    const missingChanged = missingTokens.length > 0;

    if (UPDATE_BASELINE) {
      return {
        status: 'BASELINE_UPDATED',
        entry: {
          status: missingTokens.length === 0 ? 'OK' : 'NEEDS_MANUAL_REVIEW',
          lastVerified: new Date().toISOString().split('T')[0],
          httpStatus: res.status,
          contentHash,
          missingTokens,
        },
        details:
          missingTokens.length === 0
            ? `Baseline saved (all ${cfg.watchTokens.length} watch tokens matched).`
            : `Baseline saved, but missing tokens: ${missingTokens.join(', ')}.`,
      };
    }

    if (missingChanged || hashChanged) {
      const reasons: string[] = [];
      if (missingChanged) reasons.push(`missing watch tokens: ${missingTokens.join(', ')}`);
      if (hashChanged) reasons.push(`fee-snippet hash changed (${prev?.contentHash} -> ${contentHash})`);
      return {
        status: 'DRIFT_DETECTED',
        entry: {
          status: 'DRIFT_DETECTED',
          lastVerified: prev?.lastVerified || cfg.lastVerified,
          httpStatus: res.status,
          contentHash,
          missingTokens,
          note: reasons.join('; '),
        },
        details: reasons.join('; '),
      };
    }

    return {
      status: 'OK',
      entry: {
        status: 'OK',
        lastVerified: new Date().toISOString().split('T')[0],
        httpStatus: res.status,
        contentHash,
        missingTokens: [],
      },
      details: `All ${cfg.watchTokens.length} fee tokens matched official page.`,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      status: 'NEEDS_MANUAL_REVIEW',
      entry: {
        status: 'NEEDS_MANUAL_REVIEW',
        lastVerified: prev?.lastVerified || cfg.lastVerified,
        httpStatus: null,
        contentHash: prev?.contentHash || null,
        missingTokens: prev?.missingTokens || [],
        note: `Fetch error: ${msg}`,
      },
      details: `Could not reach page (${msg}). Check manually.`,
    };
  }
}

async function main() {
  const existing: SnapshotFile = fs.existsSync(SNAPSHOT_PATH)
    ? JSON.parse(fs.readFileSync(SNAPSHOT_PATH, 'utf8'))
    : {
        lastCheckedAt: '',
        schedule: 'Weekly (Every Monday 06:00 UTC via GitHub Actions)',
        note: 'Generated by scripts/check-marketplace-fees.ts',
        marketplaces: {},
      };

  const results: { cfg: MarketplaceFeeConfig; status: CheckStatus; details: string; httpStatus: number | null }[] = [];
  let driftCount = 0;
  let manualReviewCount = 0;

  for (const cfg of ALL_MONITORED_MARKETPLACES) {
    const outcome = await checkMarketplace(cfg, existing.marketplaces[cfg.id]);
    results.push({
      cfg,
      status: outcome.status,
      details: outcome.details,
      httpStatus: outcome.entry.httpStatus,
    });
    if (outcome.status === 'DRIFT_DETECTED') driftCount++;
    if (outcome.status === 'NEEDS_MANUAL_REVIEW') manualReviewCount++;
    if (UPDATE_BASELINE) {
      existing.marketplaces[cfg.id] = outcome.entry;
    }
  }

  const nowIso = new Date().toISOString();
  if (UPDATE_BASELINE) {
    existing.lastCheckedAt = nowIso;
    fs.writeFileSync(SNAPSHOT_PATH, JSON.stringify(existing, null, 2) + '\n', 'utf8');
  }

  fs.mkdirSync(REPORT_DIR, { recursive: true });
  const reportLines = [
    `# Weekly Marketplace Fee Check Report`,
    ``,
    `- **Checked At:** ${nowIso}`,
    `- **Total Marketplaces Monitored:** ${results.length}`,
    `- **Drift Detected:** ${driftCount}`,
    `- **Needs Manual Review (Blocked/Error):** ${manualReviewCount}`,
    ``,
    `> **Safety Rule:** Never blindly overwrite live calculator rates from scraped HTML. Review any \`DRIFT_DETECTED\` or \`NEEDS_MANUAL_REVIEW\` row on the official help-center page, update \`src/data/marketplaceFees.ts\`, then run \`npm run check-fees -- --update-baseline\`.`,
    ``,
    `| Marketplace | Status | HTTP | Official URL | Details |`,
    `| --- | --- | --- | --- | --- |`,
    ...results.map(
      (r) =>
        `| ${r.cfg.name} | \`${r.status}\` | ${r.httpStatus ?? '—'} | [Official Policy](${r.cfg.officialFeeUrl}) | ${r.details.replace(/\|/g, '/')} |`
    ),
    ``,
  ];
  fs.writeFileSync(REPORT_PATH, reportLines.join('\n'), 'utf8');

  console.log(reportLines.join('\n'));
  console.log(`Report written to reports/fee-check-report.md`);

  if (FAIL_ON_DRIFT && driftCount > 0) {
    process.exitCode = 2;
  }
}

main().catch((err) => {
  console.error('Fee check script failed:', err);
  process.exit(1);
});
