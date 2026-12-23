// ============================================================================
// SINGLE SOURCE OF TRUTH: SITE COPYRIGHT & LAST UPDATED METADATA
// Automatically stamped at build time via Vite `define.__SITE_BUILD_ISO__`
// and Node build scripts so the footer always displays the real build date/time.
// ============================================================================

declare const __SITE_BUILD_ISO__: string | undefined;

export const SITE_FALLBACK_LAST_UPDATED_ISO = '2026-12-20T19:47:27.000Z';

export const SITE_LAST_UPDATED_ISO: string =
  typeof __SITE_BUILD_ISO__ === 'string' && __SITE_BUILD_ISO__.length > 0
    ? __SITE_BUILD_ISO__
    : SITE_FALLBACK_LAST_UPDATED_ISO;

export function getSiteCopyrightYear(iso: string = SITE_LAST_UPDATED_ISO): number {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? new Date().getUTCFullYear() : d.getUTCFullYear();
}

export function formatSiteLastUpdatedDate(iso: string = SITE_LAST_UPDATED_ISO): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '2026-12-20';
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Karachi',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d);
}

/**
 * Formats an ISO timestamp into a clean date & time label
 * in Pakistan Standard Time (Asia/Karachi).
 */
export function formatSiteLastUpdated(iso: string = SITE_LAST_UPDATED_ISO): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Dec 23, 2026, 12:00 PM PKT';

  const formatted = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Karachi',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(d);
  return `${formatted} PKT`;
}
