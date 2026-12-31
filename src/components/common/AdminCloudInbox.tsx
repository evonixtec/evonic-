import React, { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  Cloud,
  LogIn,
  LogOut,
  Trash2,
  Mail,
  Phone,
  MapPin,
  Wrench,
  FileText,
  Sparkles,
  AlertCircle,
  Search,
  Download,
  Plus,
  MessageSquare,
  Save,
  X,
  UserCheck,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Bell,
} from 'lucide-react';
import { auth, googleProvider, BOOTSTRAP_ADMIN_EMAIL } from '../../lib/firebase';
import {
  subscribeQuotesAdmin,
  subscribeTrialsAdmin,
  subscribeRepairsAdmin,
  getRepairContactAdmin,
  createRepairTicketAtomic,
  updateQuoteStatusAdmin,
  updateTrialStatusAdmin,
  updateRepairTicketAdmin,
  deleteLeadAdmin,
  type StoredQuoteDoc,
  type StoredTrialDoc,
  type StoredRepairTicketDoc,
  type StoredRepairContactDoc,
  type QuoteStatus,
  type TrialStatus,
  type RepairStatus,
} from '../../lib/leadsRepository';

function toWhatsAppDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('03') && digits.length === 11) {
    return `92${digits.slice(1)}`;
  }
  return digits;
}

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  return `"${str.replace(/"/g, '""')}"`;
}

function downloadCsv(filename: string, headers: string[], rows: unknown[][]): void {
  const content = [headers.join(','), ...rows.map((r) => r.map(escapeCsvCell).join(','))].join('\n');
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export const AdminCloudInbox: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [subTab, setSubTab] = useState<'quotes' | 'trials' | 'repairs'>('quotes');
  const [quotes, setQuotes] = useState<StoredQuoteDoc[]>([]);
  const [trials, setTrials] = useState<StoredTrialDoc[]>([]);
  const [repairs, setRepairs] = useState<StoredRepairTicketDoc[]>([]);
  const [contactsCache, setContactsCache] = useState<Record<string, StoredRepairContactDoc | null>>({});
  const [loadingContacts, setLoadingContacts] = useState<Record<string, boolean>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Filters & search
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Expanded rows & inline editors
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [repairDrafts, setRepairDrafts] = useState<
    Record<
      string,
      {
        status: RepairStatus;
        benchCurrent: string;
        voltageRails: string;
        warranty: string;
        technicianNotes: string;
      }
    >
  >({});

  // Create repair ticket modal
  const [createRepairOpen, setCreateRepairOpen] = useState(false);
  const [newRepair, setNewRepair] = useState({
    customerName: '',
    phone: '',
    deviceModel: '',
    locationArea: '',
    issueDescription: '',
    benchCurrent: '',
    voltageRails: '',
    warranty: '90-Day Parts & Labor',
    technicianNotes: '',
  });
  const [creatingRepair, setCreatingRepair] = useState(false);

  // Authorized staff info drawer
  const [staffInfoOpen, setStaffInfoOpen] = useState(false);

  const initialCountsRef = useRef<{ q: number; t: number; r: number } | null>(null);

  const flashToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3500);
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Real-time Firestore listeners
  useEffect(() => {
    if (!authReady || !user) {
      setQuotes([]);
      setTrials([]);
      setRepairs([]);
      initialCountsRef.current = null;
      return;
    }

    setErrorMsg(null);
    const onErr = () => {
      setErrorMsg(
        `Access denied or network error. Sign in with the verified admin Google account (${BOOTSTRAP_ADMIN_EMAIL}) or an authorized staff account in Firestore /admins.`
      );
    };

    const unsubQ = subscribeQuotesAdmin((rows) => {
      if (initialCountsRef.current && rows.length > initialCountsRef.current.q) {
        flashToast('New quote request received live!');
      }
      if (!initialCountsRef.current) {
        initialCountsRef.current = { q: rows.length, t: 0, r: 0 };
      } else {
        initialCountsRef.current.q = rows.length;
      }
      setQuotes(rows);
    }, onErr);

    const unsubT = subscribeTrialsAdmin((rows) => {
      if (initialCountsRef.current && rows.length > initialCountsRef.current.t && initialCountsRef.current.t > 0) {
        flashToast('New 15-day trial request received live!');
      }
      if (initialCountsRef.current) initialCountsRef.current.t = rows.length;
      setTrials(rows);
    }, onErr);

    const unsubR = subscribeRepairsAdmin((rows) => {
      if (initialCountsRef.current && rows.length > initialCountsRef.current.r && initialCountsRef.current.r > 0) {
        flashToast('New repair ticket logged live!');
      }
      if (initialCountsRef.current) initialCountsRef.current.r = rows.length;
      setRepairs(rows);
    }, onErr);

    return () => {
      unsubQ();
      unsubT();
      unsubR();
    };
  }, [authReady, user?.uid]);

  useEffect(() => {
    setStatusFilter('all');
    setExpandedId(null);
  }, [subTab]);

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setErrorMsg('Google sign-in popup was closed or blocked.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const loadRepairContact = async (ticketId: string) => {
    if (contactsCache[ticketId] !== undefined || loadingContacts[ticketId]) return;
    setLoadingContacts((prev) => ({ ...prev, [ticketId]: true }));
    try {
      const contact = await getRepairContactAdmin(ticketId);
      setContactsCache((prev) => ({ ...prev, [ticketId]: contact }));
    } catch {
      setErrorMsg(`Could not load private customer contact for ${ticketId}.`);
    } finally {
      setLoadingContacts((prev) => ({ ...prev, [ticketId]: false }));
    }
  };

  const toggleExpandRepair = async (r: StoredRepairTicketDoc) => {
    const next = expandedId === r.ticketId ? null : r.ticketId;
    setExpandedId(next);
    if (next) {
      setRepairDrafts((prev) => ({
        ...prev,
        [r.ticketId]: {
          status: r.status,
          benchCurrent: r.benchCurrent || '',
          voltageRails: r.voltageRails || '',
          warranty: r.warranty || '90-Day Parts & Labor',
          technicianNotes: r.technicianNotes || '',
        },
      }));
      await loadRepairContact(r.ticketId);
    }
  };

  const handleSaveQuote = async (q: StoredQuoteDoc, nextStatus?: QuoteStatus) => {
    try {
      const status = nextStatus || q.status;
      const notes = noteDrafts[q.referenceId] ?? q.adminNotes ?? '';
      await updateQuoteStatusAdmin(q.referenceId, status, notes);
      flashToast(`Updated quote ${q.referenceId}`);
    } catch {
      setErrorMsg('Failed to update quote.');
    }
  };

  const handleSaveTrial = async (t: StoredTrialDoc, nextStatus?: TrialStatus) => {
    try {
      const status = nextStatus || t.status;
      const notes = noteDrafts[t.referenceId] ?? t.adminNotes ?? '';
      await updateTrialStatusAdmin(t.referenceId, status, notes);
      flashToast(`Updated trial ${t.referenceId}`);
    } catch {
      setErrorMsg('Failed to update trial request.');
    }
  };

  const handleSaveRepair = async (ticketId: string) => {
    const draft = repairDrafts[ticketId];
    if (!draft) return;
    try {
      await updateRepairTicketAdmin(ticketId, draft);
      flashToast(`Saved bench diagnostics for ${ticketId}`);
    } catch {
      setErrorMsg('Failed to update repair ticket.');
    }
  };

  const handleQuickRepairStatus = async (r: StoredRepairTicketDoc, status: RepairStatus) => {
    try {
      await updateRepairTicketAdmin(r.ticketId, {
        status,
        benchCurrent: r.benchCurrent,
        voltageRails: r.voltageRails,
        warranty: r.warranty,
        technicianNotes: r.technicianNotes,
      });
      setRepairDrafts((prev) =>
        prev[r.ticketId] ? { ...prev, [r.ticketId]: { ...prev[r.ticketId], status } } : prev
      );
      flashToast(`Updated ${r.ticketId} → ${status}`);
    } catch {
      setErrorMsg('Failed to update repair ticket status.');
    }
  };

  const handleCreateRepairSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRepair.customerName.trim() || !newRepair.phone.trim() || !newRepair.deviceModel.trim()) {
      return;
    }
    setCreatingRepair(true);
    setErrorMsg(null);
    try {
      const ticketId = await createRepairTicketAtomic(newRepair);
      setCreateRepairOpen(false);
      setNewRepair({
        customerName: '',
        phone: '',
        deviceModel: '',
        locationArea: '',
        issueDescription: '',
        benchCurrent: '',
        voltageRails: '',
        warranty: '90-Day Parts & Labor',
        technicianNotes: '',
      });
      setSubTab('repairs');
      flashToast(`Created repair ticket ${ticketId}`);
    } catch {
      setErrorMsg('Failed to create repair ticket. Verify admin permissions and fields.');
    } finally {
      setCreatingRepair(false);
    }
  };

  const handleDelete = async (
    col: 'quote_requests' | 'trial_requests' | 'repair_tickets',
    id: string
  ) => {
    if (
      !window.confirm(
        `Delete ${id} permanently?${
          col === 'repair_tickets'
            ? ' This also deletes its private customer contact record.'
            : col === 'quote_requests'
              ? ' This also deletes its public status projection.'
              : ''
        }`
      )
    ) {
      return;
    }
    try {
      await deleteLeadAdmin(col, id);
      if (expandedId === id) setExpandedId(null);
      flashToast(`Deleted ${id}`);
    } catch {
      setErrorMsg('Failed to delete record.');
    }
  };

  const normalizedQuery = searchTerm.trim().toLowerCase();

  const filteredQuotes = useMemo(
    () =>
      quotes.filter((q) => {
        if (statusFilter !== 'all' && q.status !== statusFilter) return false;
        if (!normalizedQuery) return true;
        return (
          q.referenceId.toLowerCase().includes(normalizedQuery) ||
          q.fullName.toLowerCase().includes(normalizedQuery) ||
          q.phone.toLowerCase().includes(normalizedQuery) ||
          (q.email || '').toLowerCase().includes(normalizedQuery) ||
          q.serviceType.toLowerCase().includes(normalizedQuery) ||
          (q.locationArea || '').toLowerCase().includes(normalizedQuery)
        );
      }),
    [quotes, statusFilter, normalizedQuery]
  );

  const filteredTrials = useMemo(
    () =>
      trials.filter((t) => {
        if (statusFilter !== 'all' && t.status !== statusFilter) return false;
        if (!normalizedQuery) return true;
        return (
          t.referenceId.toLowerCase().includes(normalizedQuery) ||
          t.fullName.toLowerCase().includes(normalizedQuery) ||
          t.whatsappNumber.toLowerCase().includes(normalizedQuery) ||
          t.software.toLowerCase().includes(normalizedQuery) ||
          (t.businessName || '').toLowerCase().includes(normalizedQuery) ||
          t.cityCountry.toLowerCase().includes(normalizedQuery)
        );
      }),
    [trials, statusFilter, normalizedQuery]
  );

  const filteredRepairs = useMemo(
    () =>
      repairs.filter((r) => {
        if (statusFilter !== 'all' && r.status !== statusFilter) return false;
        if (!normalizedQuery) return true;
        const contact = contactsCache[r.ticketId];
        return (
          r.ticketId.toLowerCase().includes(normalizedQuery) ||
          r.deviceModel.toLowerCase().includes(normalizedQuery) ||
          (r.technicianNotes || '').toLowerCase().includes(normalizedQuery) ||
          (contact?.customerName || '').toLowerCase().includes(normalizedQuery) ||
          (contact?.phone || '').toLowerCase().includes(normalizedQuery)
        );
      }),
    [repairs, statusFilter, normalizedQuery, contactsCache]
  );

  const handleExportCurrentCsv = () => {
    const dateTag = new Date().toISOString().slice(0, 10);
    if (subTab === 'quotes') {
      downloadCsv(
        `evonix_cloud_quotes_${dateTag}.csv`,
        ['Ref ID', 'Status', 'Name', 'Phone', 'Email', 'Service', 'Location', 'Budget', 'Details', 'Admin Notes', 'Created'],
        filteredQuotes.map((q) => [
          q.referenceId,
          q.status,
          q.fullName,
          `${q.countryCode || ''} ${q.phone}`.trim(),
          q.email || '',
          q.serviceType,
          q.locationArea || '',
          q.budget || '',
          q.details || '',
          q.adminNotes || '',
          q.createdAt?.toDate ? q.createdAt.toDate().toISOString() : '',
        ])
      );
      return;
    }
    if (subTab === 'trials') {
      downloadCsv(
        `evonix_cloud_trials_${dateTag}.csv`,
        ['Ref ID', 'Status', 'Name', 'Business', 'WhatsApp', 'Software', 'City/Country', 'Admin Notes', 'Created'],
        filteredTrials.map((t) => [
          t.referenceId,
          t.status,
          t.fullName,
          t.businessName || '',
          t.whatsappNumber,
          t.software,
          t.cityCountry,
          t.adminNotes || '',
          t.createdAt?.toDate ? t.createdAt.toDate().toISOString() : '',
        ])
      );
      return;
    }
    downloadCsv(
      `evonix_cloud_repairs_${dateTag}.csv`,
      ['Ticket ID', 'Status', 'Device', 'Bench Current', 'Voltage Rails', 'Warranty', 'Technician Notes', 'Created'],
      filteredRepairs.map((r) => [
        r.ticketId,
        r.status,
        r.deviceModel,
        r.benchCurrent || '',
        r.voltageRails || '',
        r.warranty || '',
        r.technicianNotes || '',
        r.createdAt?.toDate ? r.createdAt.toDate().toISOString() : '',
      ])
    );
  };

  const newQuotesCount = quotes.filter((q) => q.status === 'new').length;
  const newTrialsCount = trials.filter((t) => t.status === 'new').length;
  const openRepairsCount = repairs.filter((r) => r.status !== 'delivered').length;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
            <Cloud className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white">Live Firestore CRM &amp; Repair Desk</h3>
              {user && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-bold text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live Sync
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400">
              {user
                ? `Verified Google admin: ${user.email}`
                : `Sign in with Google (${BOOTSTRAP_ADMIN_EMAIL}) to manage live quotes, trials & repairs`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!user ? (
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Admin Google Sign-In</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setStaffInfoOpen((p) => !p)}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Staff Access</span>
              </button>
              <button
                type="button"
                onClick={() => setCreateRepairOpen(true)}
                className="px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Repair Ticket</span>
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Authorized Staff Access Panel */}
      {staffInfoOpen && user && (
        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-700/80 text-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-white flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-emerald-400" />
              Authorized Staff Access (Firebase Auth + /admins Registry)
            </span>
            <button
              type="button"
              onClick={() => setStaffInfoOpen(false)}
              className="text-slate-400 hover:text-white cursor-pointer"
              aria-label="Close staff access panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-slate-400 leading-relaxed">
            Primary Owner Email: <strong className="text-emerald-300 font-mono">{BOOTSTRAP_ADMIN_EMAIL}</strong>.
            Your current Firebase Auth UID is{' '}
            <code className="px-1.5 py-0.5 rounded bg-slate-800 text-sky-300 font-mono">{user.uid}</code>.
          </p>
          <p className="text-slate-400 leading-relaxed">
            To grant a second verified staff member access without exposing rules in client code, have them sign in once with Google, copy their Firebase Auth UID from the Firebase Console, and create an empty document at <code className="px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 font-mono">admins/{'{staffUid}'}</code> in Firestore.
          </p>
        </div>
      )}

      {toastMsg && (
        <div className="p-3 rounded-xl bg-emerald-950/70 border border-emerald-700/60 text-emerald-200 text-xs font-semibold flex items-center gap-2">
          <Bell className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 rounded-xl bg-red-950/60 border border-red-800/60 text-red-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {user && (
        <>
          {/* Sub-tabs */}
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
            <button
              type="button"
              onClick={() => setSubTab('quotes')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                subTab === 'quotes'
                  ? 'bg-red-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Quotes ({quotes.length})</span>
              {newQuotesCount > 0 && (
                <span className="px-1.5 py-0.2 rounded bg-white/20 text-[10px] font-mono">
                  {newQuotesCount} new
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setSubTab('trials')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                subTab === 'trials'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>15-Day Trials ({trials.length})</span>
              {newTrialsCount > 0 && (
                <span className="px-1.5 py-0.2 rounded bg-white/20 text-[10px] font-mono">
                  {newTrialsCount} new
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setSubTab('repairs')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                subTab === 'repairs'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>Repair Tickets ({repairs.length})</span>
              {openRepairsCount > 0 && (
                <span className="px-1.5 py-0.2 rounded bg-white/20 text-[10px] font-mono">
                  {openRepairsCount} open
                </span>
              )}
            </button>
          </div>

          {/* Search, Filter & CSV Toolbar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-1">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search ID, name, phone, device, service..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
              >
                <option value="all">All Statuses</option>
                {subTab === 'quotes' && (
                  <>
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="quoted">Quoted</option>
                    <option value="won">Won</option>
                    <option value="closed">Closed</option>
                  </>
                )}
                {subTab === 'trials' && (
                  <>
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="trial_sent">Trial Sent</option>
                    <option value="converted">Converted</option>
                    <option value="closed">Closed</option>
                  </>
                )}
                {subTab === 'repairs' && (
                  <>
                    <option value="received">Received</option>
                    <option value="diagnosing">Diagnosing</option>
                    <option value="repairing">Repairing</option>
                    <option value="ready">Ready</option>
                    <option value="delivered">Delivered</option>
                  </>
                )}
              </select>
            </div>

            <button
              type="button"
              onClick={handleExportCurrentCsv}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>

          {/* QUOTES TABLE */}
          {subTab === 'quotes' && (
            <div className="space-y-2">
              {filteredQuotes.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center bg-slate-950/60 rounded-2xl border border-slate-800">
                  No quote requests match your current filter.
                </p>
              ) : (
                filteredQuotes.map((q) => {
                  const isOpen = expandedId === q.referenceId;
                  const fullPhone = `${q.countryCode || ''}${q.phone}`;
                  const waText = encodeURIComponent(
                    `Assalam-o-Alaikum ${q.fullName}, thank you for contacting Evonix Technologies regarding "${q.serviceType}" (Ref: ${q.referenceId}). How can we assist you further?`
                  );
                  return (
                    <div
                      key={q.referenceId}
                      className="rounded-2xl bg-slate-950/80 border border-slate-800 overflow-hidden"
                    >
                      <div className="p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono font-bold text-red-400">{q.referenceId}</span>
                            <span className="font-bold text-white">{q.fullName}</span>
                            <span className="text-slate-400">· {q.serviceType}</span>
                          </div>
                          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                            <span className="inline-flex items-center gap-1 font-mono">
                              <Phone className="w-3 h-3" />
                              {fullPhone}
                            </span>
                            {q.email && (
                              <span className="inline-flex items-center gap-1">
                                <Mail className="w-3 h-3" />
                                {q.email}
                              </span>
                            )}
                            {q.locationArea && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {q.locationArea}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            aria-label={`Status for ${q.referenceId}`}
                            value={q.status}
                            onChange={(e) => handleSaveQuote(q, e.target.value as QuoteStatus)}
                            className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-white"
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="quoted">Quoted</option>
                            <option value="won">Won</option>
                            <option value="closed">Closed</option>
                          </select>
                          <a
                            href={`https://wa.me/${toWhatsAppDigits(fullPhone)}?text=${waText}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Reply on WhatsApp"
                            className="p-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-600/30"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                          </a>
                          {q.email && (
                            <a
                              href={`mailto:${q.email}?subject=${encodeURIComponent(
                                `Re: Quote Request ${q.referenceId} — ${q.serviceType}`
                              )}&body=${encodeURIComponent(
                                `Hello ${q.fullName},\n\nThank you for requesting a quote for ${q.serviceType} (Reference: ${q.referenceId}).\n\nBest regards,\nEvonix Technologies`
                              )}`}
                              title="Send Email Reply"
                              className="p-1.5 rounded-lg bg-blue-600/20 border border-blue-500/40 text-blue-300 hover:bg-blue-600/30"
                            >
                              <Mail className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => setExpandedId(isOpen ? null : q.referenceId)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                            title="Details & Admin Notes"
                          >
                            {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete('quote_requests', q.referenceId)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-red-950 text-slate-400 hover:text-red-300 cursor-pointer"
                            title="Delete quote"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {isOpen && (
                        <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-800 space-y-2.5 text-xs">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-slate-300">
                            <div>Budget: <strong>{q.budget || 'Flexible'}</strong></div>
                            <div>Country: <strong>{q.country || '—'}</strong></div>
                            <div>Source: <strong className="font-mono">{q.sourcePage || 'Website'}</strong></div>
                          </div>
                          {q.details && (
                            <p className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 whitespace-pre-wrap">
                              {q.details}
                            </p>
                          )}
                          <div className="space-y-1.5">
                            <label className="text-[11px] font-bold text-slate-400 block">Internal Admin Notes</label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={noteDrafts[q.referenceId] ?? q.adminNotes ?? ''}
                                onChange={(e) =>
                                  setNoteDrafts((prev) => ({ ...prev, [q.referenceId]: e.target.value }))
                                }
                                placeholder="Add follow-up notes, quoted amount, or call summary..."
                                className="flex-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-blue-500"
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveQuote(q)}
                                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold flex items-center gap-1 cursor-pointer"
                              >
                                <Save className="w-3.5 h-3.5" />
                                <span>Save</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* TRIALS TABLE */}
          {subTab === 'trials' && (
            <div className="space-y-2">
              {filteredTrials.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center bg-slate-950/60 rounded-2xl border border-slate-800">
                  No 15-day trial requests match your current filter.
                </p>
              ) : (
                filteredTrials.map((t) => {
                  const isOpen = expandedId === t.referenceId;
                  const waText = encodeURIComponent(
                    `Assalam-o-Alaikum ${t.fullName}, here is your 15-day trial activation for ${t.software} (Ref: ${t.referenceId}) from Evonix Technologies.`
                  );
                  return (
                    <div
                      key={t.referenceId}
                      className="rounded-2xl bg-slate-950/80 border border-slate-800 overflow-hidden"
                    >
                      <div className="p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono font-bold text-emerald-400">{t.referenceId}</span>
                            <span className="font-bold text-white">{t.fullName}</span>
                            {t.businessName && <span className="text-slate-400">({t.businessName})</span>}
                          </div>
                          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                            <span>{t.software}</span>
                            <span className="font-mono">{t.whatsappNumber}</span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {t.cityCountry}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            aria-label={`Status for ${t.referenceId}`}
                            value={t.status}
                            onChange={(e) => handleSaveTrial(t, e.target.value as TrialStatus)}
                            className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-white"
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="trial_sent">Trial Sent</option>
                            <option value="converted">Converted</option>
                            <option value="closed">Closed</option>
                          </select>
                          <a
                            href={`https://wa.me/${toWhatsAppDigits(t.whatsappNumber)}?text=${waText}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Send Trial on WhatsApp"
                            className="p-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-600/30"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => setExpandedId(isOpen ? null : t.referenceId)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                            title="Admin Notes"
                          >
                            {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete('trial_requests', t.referenceId)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-red-950 text-slate-400 hover:text-red-300 cursor-pointer"
                            title="Delete trial request"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {isOpen && (
                        <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-800 space-y-1.5 text-xs">
                          <label className="text-[11px] font-bold text-slate-400 block">Internal Admin Notes</label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={noteDrafts[t.referenceId] ?? t.adminNotes ?? ''}
                              onChange={(e) =>
                                setNoteDrafts((prev) => ({ ...prev, [t.referenceId]: e.target.value }))
                              }
                              placeholder="HWID key issued, installer link sent, follow-up date..."
                              className="flex-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-emerald-500"
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveTrial(t)}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <Save className="w-3.5 h-3.5" />
                              <span>Save</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* REPAIRS TABLE WITH PRIVATE CONTACT VIEWER & BENCH EDITOR */}
          {subTab === 'repairs' && (
            <div className="space-y-2">
              {filteredRepairs.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center bg-slate-950/60 rounded-2xl border border-slate-800">
                  No repair tickets match your current filter.
                </p>
              ) : (
                filteredRepairs.map((r) => {
                  const isOpen = expandedId === r.ticketId;
                  const contact = contactsCache[r.ticketId];
                  const draft = repairDrafts[r.ticketId] || {
                    status: r.status,
                    benchCurrent: r.benchCurrent || '',
                    voltageRails: r.voltageRails || '',
                    warranty: r.warranty || '90-Day Parts & Labor',
                    technicianNotes: r.technicianNotes || '',
                  };
                  return (
                    <div
                      key={r.ticketId}
                      className="rounded-2xl bg-slate-950/80 border border-slate-800 overflow-hidden"
                    >
                      <div className="p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono font-bold text-sky-400">{r.ticketId}</span>
                            <span className="font-bold text-white">{r.deviceModel}</span>
                          </div>
                          <p className="text-[11px] text-slate-400 line-clamp-1">
                            {r.technicianNotes || 'Awaiting bench diagnostics'}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            aria-label={`Status for ${r.ticketId}`}
                            value={r.status}
                            onChange={(e) => handleQuickRepairStatus(r, e.target.value as RepairStatus)}
                            className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-white"
                          >
                            <option value="received">Received</option>
                            <option value="diagnosing">Diagnosing</option>
                            <option value="repairing">Repairing</option>
                            <option value="ready">Ready</option>
                            <option value="delivered">Delivered</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => toggleExpandRepair(r)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <span>{isOpen ? 'Hide Lab' : 'Contact & Lab'}</span>
                            {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete('repair_tickets', r.ticketId)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-red-950 text-slate-400 hover:text-red-300 cursor-pointer"
                            title="Delete repair ticket and PII"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {isOpen && (
                        <div className="px-3.5 pb-4 pt-3 border-t border-slate-800 space-y-3 text-xs">
                          {/* Private Customer Contact PII */}
                          <div className="p-3 rounded-xl bg-slate-900 border border-slate-700/80 space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                                Private Customer Contact (Admin-Only Subcollection)
                              </span>
                              {contact?.phone && (
                                <a
                                  href={`https://wa.me/${toWhatsAppDigits(contact.phone)}?text=${encodeURIComponent(
                                    `Assalam-o-Alaikum ${contact.customerName}, update on your Evonix repair ticket ${r.ticketId} (${r.deviceModel}): Current status is "${draft.status}". ${draft.technicianNotes}`
                                  )}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-2.5 py-1 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold flex items-center gap-1"
                                >
                                  <MessageSquare className="w-3 h-3" />
                                  <span>WhatsApp Customer</span>
                                </a>
                              )}
                            </div>
                            {loadingContacts[r.ticketId] ? (
                              <p className="text-slate-400 text-[11px]">Loading private contact...</p>
                            ) : contact ? (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-slate-300">
                                <div>Customer: <strong className="text-white">{contact.customerName}</strong></div>
                                <div>Phone: <strong className="font-mono text-white">{contact.phone}</strong></div>
                                {contact.locationArea && <div>Area: <strong>{contact.locationArea}</strong></div>}
                                {contact.issueDescription && (
                                  <div className="sm:col-span-2 text-slate-400">
                                    Reported Issue: <span className="text-slate-200">{contact.issueDescription}</span>
                                  </div>
                                )}
                              </div>
                            ) : (
                              <p className="text-slate-500 text-[11px]">No private contact record found for this ticket.</p>
                            )}
                          </div>

                          {/* Bench Diagnostics Editor */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            <label className="space-y-1">
                              <span className="text-[11px] text-slate-400 font-semibold">Bench Current</span>
                              <input
                                type="text"
                                value={draft.benchCurrent}
                                onChange={(e) =>
                                  setRepairDrafts((prev) => ({
                                    ...prev,
                                    [r.ticketId]: { ...draft, benchCurrent: e.target.value },
                                  }))
                                }
                                placeholder="e.g. 19.5V / 0.42A"
                                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-white"
                              />
                            </label>
                            <label className="space-y-1">
                              <span className="text-[11px] text-slate-400 font-semibold">Voltage Rails</span>
                              <input
                                type="text"
                                value={draft.voltageRails}
                                onChange={(e) =>
                                  setRepairDrafts((prev) => ({
                                    ...prev,
                                    [r.ticketId]: { ...draft, voltageRails: e.target.value },
                                  }))
                                }
                                placeholder="e.g. 3.3V / 5V OK"
                                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-white"
                              />
                            </label>
                            <label className="space-y-1">
                              <span className="text-[11px] text-slate-400 font-semibold">Warranty Terms</span>
                              <input
                                type="text"
                                value={draft.warranty}
                                onChange={(e) =>
                                  setRepairDrafts((prev) => ({
                                    ...prev,
                                    [r.ticketId]: { ...draft, warranty: e.target.value },
                                  }))
                                }
                                placeholder="90-Day Parts & Labor"
                                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                              />
                            </label>
                          </div>

                          <label className="block space-y-1">
                            <span className="text-[11px] text-slate-400 font-semibold">
                              Public Technician Notes (visible on Live Repair Tracker)
                            </span>
                            <textarea
                              rows={2}
                              value={draft.technicianNotes}
                              onChange={(e) =>
                                setRepairDrafts((prev) => ({
                                  ...prev,
                                  [r.ticketId]: { ...draft, technicianNotes: e.target.value },
                                }))
                              }
                              className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                            />
                          </label>

                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() => handleSaveRepair(r.ticketId)}
                              className="px-4 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold flex items-center gap-1.5 cursor-pointer"
                            >
                              <Save className="w-3.5 h-3.5" />
                              <span>Save Diagnostics</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </>
      )}

      {/* Create New Repair Ticket Modal */}
      {createRepairOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateRepairSubmit}
            className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-base font-bold text-white">Create Walk-In Repair Ticket</h4>
              <button
                type="button"
                onClick={() => setCreateRepairOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
                aria-label="Close new ticket modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <input
                required
                placeholder="Customer Name *"
                value={newRepair.customerName}
                onChange={(e) => setNewRepair({ ...newRepair, customerName: e.target.value })}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
              />
              <input
                required
                placeholder="Phone / WhatsApp *"
                value={newRepair.phone}
                onChange={(e) => setNewRepair({ ...newRepair, phone: e.target.value })}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono"
              />
              <input
                required
                placeholder="Device Model (e.g. HP EliteBook 840 G5) *"
                value={newRepair.deviceModel}
                onChange={(e) => setNewRepair({ ...newRepair, deviceModel: e.target.value })}
                className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
              />
              <input
                placeholder="Area / Address (Optional)"
                value={newRepair.locationArea}
                onChange={(e) => setNewRepair({ ...newRepair, locationArea: e.target.value })}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
              />
              <input
                placeholder="Bench Current (e.g. 19V 0.35A)"
                value={newRepair.benchCurrent}
                onChange={(e) => setNewRepair({ ...newRepair, benchCurrent: e.target.value })}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono"
              />
              <textarea
                rows={2}
                placeholder="Private issue description..."
                value={newRepair.issueDescription}
                onChange={(e) => setNewRepair({ ...newRepair, issueDescription: e.target.value })}
                className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
              />
              <textarea
                rows={2}
                placeholder="Public technician intake notes..."
                value={newRepair.technicianNotes}
                onChange={(e) => setNewRepair({ ...newRepair, technicianNotes: e.target.value })}
                className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
              />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setCreateRepairOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creatingRepair}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {creatingRepair ? 'Creating...' : 'Create Ticket'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
