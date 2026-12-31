import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

export type QuoteStatus = 'new' | 'contacted' | 'quoted' | 'won' | 'closed';
export type TrialStatus = 'new' | 'contacted' | 'trial_sent' | 'converted' | 'closed';
export type RepairStatus = 'received' | 'diagnosing' | 'repairing' | 'ready' | 'delivered';

export interface StoredQuoteDoc {
  referenceId: string;
  fullName: string;
  phone: string;
  countryCode?: string;
  country?: string;
  email?: string;
  serviceType: string;
  locationArea?: string;
  currency?: string;
  budget?: string;
  preferredContactMethod?: string;
  timeZone?: string;
  isHomeService: boolean;
  details?: string;
  sourcePage?: string;
  status: QuoteStatus;
  adminNotes?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface StoredQuoteStatusDoc {
  referenceId: string;
  serviceType: string;
  status: QuoteStatus;
  updatedAt?: Timestamp;
}

export interface StoredTrialDoc {
  referenceId: string;
  software: string;
  fullName: string;
  whatsappNumber: string;
  businessName?: string;
  cityCountry: string;
  status: TrialStatus;
  adminNotes?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface StoredRepairTicketDoc {
  ticketId: string;
  deviceModel: string;
  status: RepairStatus;
  benchCurrent?: string;
  voltageRails?: string;
  warranty?: string;
  technicianNotes?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface StoredRepairContactDoc {
  ticketId: string;
  customerName: string;
  phone: string;
  locationArea?: string;
  issueDescription?: string;
  createdAt?: Timestamp;
}

function clamp(val: string | undefined, max: number): string {
  return (val || '').trim().slice(0, max);
}

function sanitizeId(raw: string): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 40);
  return cleaned.length >= 4 ? cleaned : `EVX-${Date.now().toString(36).toUpperCase()}`;
}

/**
 * Atomic write to quote_requests (PII, admin-only read) + quote_status (non-PII projection).
 */
export async function saveQuoteToFirestore(input: {
  referenceId: string;
  fullName: string;
  phone: string;
  countryCode?: string;
  country?: string;
  email?: string;
  serviceType: string;
  locationArea?: string;
  currency?: string;
  budget?: string;
  preferredContactMethod?: string;
  timeZone?: string;
  isHomeService: boolean;
  details?: string;
  sourcePage?: string;
}): Promise<string> {
  const referenceId = sanitizeId(input.referenceId);
  const serviceType = clamp(input.serviceType, 160) || 'General Inquiry';
  const quoteRef = doc(db, 'quote_requests', referenceId);
  const statusRef = doc(db, 'quote_status', referenceId);

  const payload: Record<string, unknown> = {
    referenceId,
    fullName: clamp(input.fullName, 120) || 'Valued Client',
    phone: clamp(input.phone, 40) || 'Not provided',
    serviceType,
    isHomeService: Boolean(input.isHomeService),
    status: 'new',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (input.countryCode) payload.countryCode = clamp(input.countryCode, 10);
  if (input.country) payload.country = clamp(input.country, 80);
  if (input.email) payload.email = clamp(input.email, 120);
  if (input.locationArea) payload.locationArea = clamp(input.locationArea, 160);
  if (input.currency) payload.currency = clamp(input.currency, 12);
  if (input.budget) payload.budget = clamp(input.budget, 120);
  if (input.preferredContactMethod)
    payload.preferredContactMethod = clamp(input.preferredContactMethod, 80);
  if (input.timeZone) payload.timeZone = clamp(input.timeZone, 80);
  if (input.details) payload.details = clamp(input.details, 1200);
  if (input.sourcePage) payload.sourcePage = clamp(input.sourcePage, 160);

  const statusPayload: Record<string, unknown> = {
    referenceId,
    serviceType,
    status: 'new',
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(quoteRef, payload);
    batch.set(statusRef, statusPayload);
    await batch.commit();
    return referenceId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `quote_requests/${referenceId}`);
  }
}

export async function saveTrialToFirestore(input: {
  software: string;
  fullName: string;
  whatsappNumber: string;
  businessName?: string;
  cityCountry: string;
}): Promise<string> {
  const referenceId = `TRL-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const path = `trial_requests/${referenceId}`;
  const payload: Record<string, unknown> = {
    referenceId,
    software: clamp(input.software, 160) || 'Evonix Hisaab Pro ERP',
    fullName: clamp(input.fullName, 120) || 'Client',
    whatsappNumber: clamp(input.whatsappNumber, 40),
    cityCountry: clamp(input.cityCountry, 120),
    status: 'new',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (input.businessName && input.businessName.trim()) {
    payload.businessName = clamp(input.businessName, 120);
  }

  try {
    await setDoc(doc(db, 'trial_requests', referenceId), payload);
    return referenceId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function createRepairTicketAtomic(input: {
  customerName: string;
  phone: string;
  deviceModel: string;
  locationArea?: string;
  issueDescription?: string;
  benchCurrent?: string;
  voltageRails?: string;
  warranty?: string;
  technicianNotes?: string;
}): Promise<string> {
  const ticketId = `EVX-${Math.floor(1000 + Math.random() * 9000)}-${Math.random()
    .toString(36)
    .slice(2, 5)
    .toUpperCase()}`;
  const ticketRef = doc(db, 'repair_tickets', ticketId);
  const contactRef = doc(db, 'repair_tickets', ticketId, 'private', 'contact');

  const ticketPayload: Record<string, unknown> = {
    ticketId,
    deviceModel: clamp(input.deviceModel, 120) || 'Laptop / Desktop / Printer',
    status: 'received',
    warranty: clamp(input.warranty, 80) || '90-Day Parts & Labor (On Approved Repair)',
    technicianNotes:
      clamp(input.technicianNotes, 1000) ||
      'Booking received. Awaiting bench intake inspection.',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (input.benchCurrent) ticketPayload.benchCurrent = clamp(input.benchCurrent, 80);
  if (input.voltageRails) ticketPayload.voltageRails = clamp(input.voltageRails, 80);

  const contactPayload: Record<string, unknown> = {
    ticketId,
    customerName: clamp(input.customerName, 120) || 'Customer',
    phone: clamp(input.phone, 40),
    createdAt: serverTimestamp(),
  };
  if (input.locationArea) contactPayload.locationArea = clamp(input.locationArea, 160);
  if (input.issueDescription) contactPayload.issueDescription = clamp(input.issueDescription, 1000);

  try {
    const batch = writeBatch(db);
    batch.set(ticketRef, ticketPayload);
    batch.set(contactRef, contactPayload);
    await batch.commit();
    return ticketId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `repair_tickets/${ticketId}`);
  }
}

export async function lookupPublicRepairTicket(
  rawTicketId: string
): Promise<StoredRepairTicketDoc | null> {
  const ticketId = rawTicketId.trim().toUpperCase();
  if (!/^[A-Za-z0-9_-]{4,40}$/.test(ticketId)) return null;
  const path = `repair_tickets/${ticketId}`;
  try {
    const snap = await getDoc(doc(db, 'repair_tickets', ticketId));
    if (!snap.exists()) return null;
    return snap.data() as StoredRepairTicketDoc;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function lookupPublicQuoteStatus(
  rawReferenceId: string
): Promise<StoredQuoteStatusDoc | null> {
  const referenceId = rawReferenceId.trim().toUpperCase();
  if (!/^[A-Za-z0-9_-]{4,40}$/.test(referenceId)) return null;
  const path = `quote_status/${referenceId}`;
  try {
    const snap = await getDoc(doc(db, 'quote_status', referenceId));
    if (!snap.exists()) return null;
    return snap.data() as StoredQuoteStatusDoc;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

// ------------------------------------------------------------------
// Admin CRM Queries & Real-Time Listeners (require verified admin)
// ------------------------------------------------------------------
export function subscribeQuotesAdmin(
  onData: (rows: StoredQuoteDoc[]) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const q = query(collection(db, 'quote_requests'), orderBy('createdAt', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => d.data() as StoredQuoteDoc)),
    (err) => onError(err)
  );
}

export function subscribeTrialsAdmin(
  onData: (rows: StoredTrialDoc[]) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const q = query(collection(db, 'trial_requests'), orderBy('createdAt', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => d.data() as StoredTrialDoc)),
    (err) => onError(err)
  );
}

export function subscribeRepairsAdmin(
  onData: (rows: StoredRepairTicketDoc[]) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const q = query(collection(db, 'repair_tickets'), orderBy('createdAt', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => d.data() as StoredRepairTicketDoc)),
    (err) => onError(err)
  );
}

export async function listQuotesAdmin(): Promise<StoredQuoteDoc[]> {
  const path = 'quote_requests';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as StoredQuoteDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listTrialsAdmin(): Promise<StoredTrialDoc[]> {
  const path = 'trial_requests';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as StoredTrialDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listRepairsAdmin(): Promise<StoredRepairTicketDoc[]> {
  const path = 'repair_tickets';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as StoredRepairTicketDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getRepairContactAdmin(
  ticketId: string
): Promise<StoredRepairContactDoc | null> {
  const path = `repair_tickets/${ticketId}/private/contact`;
  try {
    const snap = await getDoc(doc(db, 'repair_tickets', ticketId, 'private', 'contact'));
    if (!snap.exists()) return null;
    return snap.data() as StoredRepairContactDoc;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function updateQuoteStatusAdmin(
  referenceId: string,
  status: QuoteStatus,
  adminNotes?: string
): Promise<void> {
  const path = `quote_requests/${referenceId}`;
  try {
    const batch = writeBatch(db);
    const quoteRef = doc(db, 'quote_requests', referenceId);
    const statusRef = doc(db, 'quote_status', referenceId);
    batch.update(quoteRef, {
      status,
      ...(adminNotes !== undefined ? { adminNotes: clamp(adminNotes, 1000) } : {}),
      updatedAt: serverTimestamp(),
    });
    const statusSnap = await getDoc(statusRef);
    if (statusSnap.exists()) {
      batch.update(statusRef, {
        status,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateTrialStatusAdmin(
  referenceId: string,
  status: TrialStatus,
  adminNotes?: string
): Promise<void> {
  const path = `trial_requests/${referenceId}`;
  try {
    await updateDoc(doc(db, 'trial_requests', referenceId), {
      status,
      ...(adminNotes !== undefined ? { adminNotes: clamp(adminNotes, 1000) } : {}),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateRepairTicketAdmin(
  ticketId: string,
  patch: {
    status: RepairStatus;
    benchCurrent?: string;
    voltageRails?: string;
    warranty?: string;
    technicianNotes?: string;
  }
): Promise<void> {
  const path = `repair_tickets/${ticketId}`;
  try {
    const updateData: Record<string, unknown> = {
      status: patch.status,
      updatedAt: serverTimestamp(),
    };
    if (patch.benchCurrent !== undefined) updateData.benchCurrent = clamp(patch.benchCurrent, 80);
    if (patch.voltageRails !== undefined) updateData.voltageRails = clamp(patch.voltageRails, 80);
    if (patch.warranty !== undefined) updateData.warranty = clamp(patch.warranty, 80);
    if (patch.technicianNotes !== undefined)
      updateData.technicianNotes = clamp(patch.technicianNotes, 1000);
    await updateDoc(doc(db, 'repair_tickets', ticketId), updateData);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/**
 * Deletes a lead/ticket cleanly including its split-PII or public-status projection.
 */
export async function deleteLeadAdmin(
  collectionName: 'quote_requests' | 'trial_requests' | 'repair_tickets',
  docId: string
): Promise<void> {
  const path = `${collectionName}/${docId}`;
  try {
    if (collectionName === 'repair_tickets') {
      const batch = writeBatch(db);
      const contactRef = doc(db, 'repair_tickets', docId, 'private', 'contact');
      const contactSnap = await getDoc(contactRef);
      if (contactSnap.exists()) {
        batch.delete(contactRef);
      }
      batch.delete(doc(db, 'repair_tickets', docId));
      await batch.commit();
      return;
    }

    if (collectionName === 'quote_requests') {
      const batch = writeBatch(db);
      const statusRef = doc(db, 'quote_status', docId);
      const statusSnap = await getDoc(statusRef);
      if (statusSnap.exists()) {
        batch.delete(statusRef);
      }
      batch.delete(doc(db, 'quote_requests', docId));
      await batch.commit();
      return;
    }

    await deleteDoc(doc(db, collectionName, docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
