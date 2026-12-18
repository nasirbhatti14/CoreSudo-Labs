import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

// Blueprint-synchronized validation constants
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MAX_CV_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB client limit
export const MAX_STORED_CV_BYTES = 650 * 1024; // 650 KB stored inline in private subcollection
export const MAX_CV_DATA_URL_LEN = 920000;

export const ALLOWED_CV_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
] as const;

export const INTERNSHIP_TRACK_OPTIONS = [
  'Python Development',
  'AI / Machine Learning',
  'Web Development',
  'Data Analysis',
  'UI/UX Design',
  'Cybersecurity Basics',
] as const;

export const INTERNSHIP_STATUS_OPTIONS = [
  'new',
  'reviewing',
  'shortlisted',
  'accepted',
  'rejected',
] as const;

export type InternshipStatus = (typeof INTERNSHIP_STATUS_OPTIONS)[number];

export const SERVICE_STATUS_OPTIONS = [
  'new',
  'contacted',
  'in_progress',
  'closed',
] as const;

export type ServiceStatus = (typeof SERVICE_STATUS_OPTIONS)[number];

export interface InternshipApplicationRecord {
  id: string;
  refId: string;
  fullName: string;
  email: string;
  phone: string;
  university: string;
  track: string;
  message: string;
  cvFileName: string;
  cvFileSize: number;
  cvMimeType: string;
  hasCvFile: boolean;
  status: InternshipStatus;
  adminNotes: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface ServiceInquiryRecord {
  id: string;
  name: string;
  email: string;
  message: string;
  status: ServiceStatus;
  adminNotes: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface StoredCvPayload {
  fileName: string;
  mimeType: string;
  size: number;
  dataUrl: string;
}

const REF_ID_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateInternshipRefId(): string {
  const bytes = new Uint8Array(7);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
    const suffix = Array.from(
      bytes,
      (b) => REF_ID_ALPHABET[b % REF_ID_ALPHABET.length]
    ).join('');
    return `CSL${suffix}`;
  }
  const fallback = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(-7)
    .padStart(7, 'X');
  return `CSL${fallback}`;
}

export function formatInternshipRefId(docId: string): string {
  if (/^CSL[A-Z0-9]+$/.test(docId)) return docId;
  if (docId.startsWith('CSL-')) return `CSL${docId.slice(4).toUpperCase()}`;
  return `CSL${docId.slice(0, 7).toUpperCase()}`;
}

function generateSafeDocId(): string {
  const bytes = new Uint8Array(12);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return `doc_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function resolveCvMimeType(file: File): (typeof ALLOWED_CV_MIME_TYPES)[number] | null {
  if ((ALLOWED_CV_MIME_TYPES as readonly string[]).includes(file.type)) {
    return file.type as (typeof ALLOWED_CV_MIME_TYPES)[number];
  }
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.pdf')) return 'application/pdf';
  if (lower.endsWith('.doc')) return 'application/msword';
  if (lower.endsWith('.docx')) {
    return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  }
  return null;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read file contents.'));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error('Failed to read CV file.'));
    reader.readAsDataURL(file);
  });
}

export interface SubmitInternshipInput {
  fullName: string;
  email: string;
  phone: string;
  university: string;
  track: string;
  message: string;
  cvFile: File;
}

export async function submitInternshipApplication(
  input: SubmitInternshipInput
): Promise<{ id: string; refId: string; cvStoredInCloud: boolean }> {
  const applicationId = generateInternshipRefId();
  const appPath = `internshipApplications/${applicationId}`;
  const mimeType = resolveCvMimeType(input.cvFile) ?? 'application/pdf';

  let cvDataUrl: string | null = null;
  if (input.cvFile.size <= MAX_STORED_CV_BYTES) {
    const encoded = await readFileAsDataUrl(input.cvFile);
    if (encoded.length <= MAX_CV_DATA_URL_LEN && encoded.startsWith('data:')) {
      cvDataUrl = encoded;
    }
  }

  const hasCvFile = cvDataUrl !== null;

  const applicationPayload = {
    fullName: input.fullName.trim().slice(0, 120),
    email: input.email.trim().slice(0, 160),
    phone: input.phone.trim().slice(0, 40),
    university: input.university.trim().slice(0, 160),
    track: input.track,
    message: input.message.trim().slice(0, 2000),
    cvFileName: input.cvFile.name.trim().slice(0, 255) || 'resume.pdf',
    cvFileSize: Math.min(Math.max(1, Math.round(input.cvFile.size)), MAX_CV_UPLOAD_BYTES),
    cvMimeType: mimeType,
    hasCvFile,
    status: 'new' as const,
    adminNotes: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'internshipApplications', applicationId), applicationPayload);

    if (hasCvFile && cvDataUrl) {
      batch.set(doc(db, 'internshipApplications', applicationId, 'files', 'cv'), {
        fileName: applicationPayload.cvFileName,
        mimeType,
        size: applicationPayload.cvFileSize,
        dataUrl: cvDataUrl,
        createdAt: serverTimestamp(),
      });
    }

    await batch.commit();
    return { id: applicationId, refId: applicationId, cvStoredInCloud: hasCvFile };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, appPath);
  }
}

export interface SubmitServiceInquiryInput {
  name: string;
  email: string;
  message: string;
}

export async function submitServiceInquiry(
  input: SubmitServiceInquiryInput
): Promise<{ id: string }> {
  const inquiryId = generateSafeDocId();
  const path = `serviceInquiries/${inquiryId}`;

  try {
    await setDoc(doc(db, 'serviceInquiries', inquiryId), {
      name: input.name.trim().slice(0, 120),
      email: input.email.trim().slice(0, 160),
      message: input.message.trim().slice(0, 3000),
      status: 'new' as const,
      adminNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id: inquiryId };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ------------------------------------------------------------------
// Admin Operations (Require verified admin auth)
// ------------------------------------------------------------------
export async function fetchInternshipApplications(): Promise<InternshipApplicationRecord[]> {
  const path = 'internshipApplications';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        refId: formatInternshipRefId(d.id),
        fullName: String(data.fullName ?? ''),
        email: String(data.email ?? ''),
        phone: String(data.phone ?? ''),
        university: String(data.university ?? ''),
        track: String(data.track ?? ''),
        message: String(data.message ?? ''),
        cvFileName: String(data.cvFileName ?? ''),
        cvFileSize: Number(data.cvFileSize ?? 0),
        cvMimeType: String(data.cvMimeType ?? 'application/pdf'),
        hasCvFile: Boolean(data.hasCvFile),
        status: (data.status as InternshipStatus) ?? 'new',
        adminNotes: String(data.adminNotes ?? ''),
        createdAt: (data.createdAt as Timestamp | null) ?? null,
        updatedAt: (data.updatedAt as Timestamp | null) ?? null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchServiceInquiries(): Promise<ServiceInquiryRecord[]> {
  const path = 'serviceInquiries';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name ?? ''),
        email: String(data.email ?? ''),
        message: String(data.message ?? ''),
        status: (data.status as ServiceStatus) ?? 'new',
        adminNotes: String(data.adminNotes ?? ''),
        createdAt: (data.createdAt as Timestamp | null) ?? null,
        updatedAt: (data.updatedAt as Timestamp | null) ?? null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchInternshipCv(applicationId: string): Promise<StoredCvPayload | null> {
  const path = `internshipApplications/${applicationId}/files/cv`;
  try {
    const snap = await getDoc(doc(db, 'internshipApplications', applicationId, 'files', 'cv'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      fileName: String(data.fileName ?? 'cv.pdf'),
      mimeType: String(data.mimeType ?? 'application/pdf'),
      size: Number(data.size ?? 0),
      dataUrl: String(data.dataUrl ?? ''),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function updateInternshipApplication(
  applicationId: string,
  updates: { status?: InternshipStatus; adminNotes?: string }
): Promise<void> {
  const path = `internshipApplications/${applicationId}`;
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.status !== undefined) payload.status = updates.status;
    if (updates.adminNotes !== undefined) {
      payload.adminNotes = updates.adminNotes.trim().slice(0, 1000);
    }
    await updateDoc(doc(db, 'internshipApplications', applicationId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateServiceInquiry(
  inquiryId: string,
  updates: { status?: ServiceStatus; adminNotes?: string }
): Promise<void> {
  const path = `serviceInquiries/${inquiryId}`;
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.status !== undefined) payload.status = updates.status;
    if (updates.adminNotes !== undefined) {
      payload.adminNotes = updates.adminNotes.trim().slice(0, 1000);
    }
    await updateDoc(doc(db, 'serviceInquiries', inquiryId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInternshipApplication(
  applicationId: string,
  hasCvFile: boolean
): Promise<void> {
  const path = `internshipApplications/${applicationId}`;
  try {
    const batch = writeBatch(db);
    if (hasCvFile) {
      batch.delete(doc(db, 'internshipApplications', applicationId, 'files', 'cv'));
    }
    batch.delete(doc(db, 'internshipApplications', applicationId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteServiceInquiry(inquiryId: string): Promise<void> {
  const path = `serviceInquiries/${inquiryId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'serviceInquiries', inquiryId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
