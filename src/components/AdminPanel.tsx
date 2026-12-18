import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  Lock,
  LogOut,
  ArrowLeft,
  RefreshCw,
  Search,
  Download,
  Mail,
  MessageSquare,
  FileText,
  Trash2,
  Eye,
  X,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
  Save,
  GraduationCap,
  Briefcase,
} from 'lucide-react';
import { auth, googleProvider, ADMIN_EMAIL } from '../lib/firebase';
import {
  InternshipApplicationRecord,
  ServiceInquiryRecord,
  InternshipStatus,
  ServiceStatus,
  INTERNSHIP_STATUS_OPTIONS,
  SERVICE_STATUS_OPTIONS,
  INTERNSHIP_TRACK_OPTIONS,
  fetchInternshipApplications,
  fetchServiceInquiries,
  fetchInternshipCv,
  updateInternshipApplication,
  updateServiceInquiry,
  deleteInternshipApplication,
  deleteServiceInquiry,
} from '../lib/submissions';
import { Logo } from './Logo';
import { Timestamp } from 'firebase/firestore';

interface AdminPanelProps {
  onBackToSite: () => void;
}

type AdminTab = 'internships' | 'services';

const INTERNSHIP_STATUS_LABELS: Record<InternshipStatus, string> = {
  new: 'New',
  reviewing: 'Reviewing',
  shortlisted: 'Shortlisted',
  accepted: 'Accepted',
  rejected: 'Rejected',
};

const SERVICE_STATUS_LABELS: Record<ServiceStatus, string> = {
  new: 'New',
  contacted: 'Contacted',
  in_progress: 'In Progress',
  closed: 'Closed',
};

function formatDate(ts: Timestamp | null): string {
  if (!ts) return '—';
  try {
    return ts.toDate().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return '—';
  }
}

function formatDateTime(ts: Timestamp | null): string {
  if (!ts) return '—';
  try {
    return ts.toDate().toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function normalizeWhatsAppPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0') && digits.length === 11) {
    return `92${digits.slice(1)}`;
  }
  return digits;
}

function escapeCsvCell(value: unknown): string {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

function triggerCsvDownload(filename: string, headers: string[], rows: unknown[][]): void {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function downloadDataUrlSafely(dataUrl: string, fileName: string): boolean {
  const allowedPrefixes = [
    'data:application/pdf;base64,',
    'data:application/msword;base64,',
    'data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,',
  ];
  const matchedPrefix = allowedPrefixes.find((p) => dataUrl.startsWith(p));
  if (!matchedPrefix) return false;

  const mime = matchedPrefix.slice(5, matchedPrefix.indexOf(';'));
  const base64 = dataUrl.slice(matchedPrefix.length);
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mime });
  const url = URL.createObjectURL(blob);
  const safeName = fileName.replace(/[^a-zA-Z0-9._\- ]/g, '_').slice(0, 120) || 'cv.pdf';
  const link = document.createElement('a');
  link.href = url;
  link.download = safeName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ onBackToSite }) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string>('');
  const [signingIn, setSigningIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('internships');
  const [internships, setInternships] = useState<InternshipApplicationRecord[]>([]);
  const [services, setServices] = useState<ServiceInquiryRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string>('');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [trackFilter, setTrackFilter] = useState('all');

  const [selectedInternship, setSelectedInternship] =
    useState<InternshipApplicationRecord | null>(null);
  const [selectedService, setSelectedService] = useState<ServiceInquiryRecord | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [downloadingCvId, setDownloadingCvId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const isAuthorizedAdmin =
    Boolean(user) &&
    Boolean(user?.emailVerified) &&
    user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  const showToast = useCallback((type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const loadData = useCallback(async () => {
    if (!isAuthorizedAdmin) return;
    setLoadingData(true);
    setDataError('');
    try {
      const [internList, serviceList] = await Promise.all([
        fetchInternshipApplications(),
        fetchServiceInquiries(),
      ]);
      setInternships(internList);
      setServices(serviceList);
    } catch (err) {
      let msg = 'Failed to load submissions from Firebase.';
      if (err instanceof Error) {
        try {
          const parsed = JSON.parse(err.message) as { error?: string };
          msg = parsed.error || err.message;
        } catch {
          msg = err.message;
        }
      }
      setDataError(msg);
    } finally {
      setLoadingData(false);
    }
  }, [isAuthorizedAdmin]);

  useEffect(() => {
    if (authReady && isAuthorizedAdmin) {
      void loadData();
    }
  }, [authReady, isAuthorizedAdmin, loadData]);

  // Reset filters when switching tabs
  const handleTabChange = (tab: AdminTab) => {
    setActiveTab(tab);
    setSearchQuery('');
    setStatusFilter('all');
    setTrackFilter('all');
    setConfirmDeleteId(null);
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('Sign-in popup was closed before completing login.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Browser blocked the sign-in popup. Please allow popups for this site.');
      } else {
        setAuthError(
          err instanceof Error ? err.message : 'Unable to sign in with Google right now.'
        );
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    setAuthError('');
    setInternships([]);
    setServices([]);
    setSelectedInternship(null);
    setSelectedService(null);
    await signOut(auth);
  };

  const handleInternshipStatusChange = async (
    id: string,
    newStatus: InternshipStatus
  ) => {
    setUpdatingId(id);
    try {
      await updateInternshipApplication(id, { status: newStatus });
      setInternships((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
      );
      if (selectedInternship?.id === id) {
        setSelectedInternship((prev) => (prev ? { ...prev, status: newStatus } : null));
      }
      showToast('success', 'Application status updated.');
    } catch {
      showToast('error', 'Could not update status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleServiceStatusChange = async (id: string, newStatus: ServiceStatus) => {
    setUpdatingId(id);
    try {
      await updateServiceInquiry(id, { status: newStatus });
      setServices((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
      );
      if (selectedService?.id === id) {
        setSelectedService((prev) => (prev ? { ...prev, status: newStatus } : null));
      }
      showToast('success', 'Inquiry status updated.');
    } catch {
      showToast('error', 'Could not update status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const openInternshipDetail = (item: InternshipApplicationRecord) => {
    setSelectedService(null);
    setSelectedInternship(item);
    setNotesDraft(item.adminNotes);
    setConfirmDeleteId(null);
  };

  const openServiceDetail = (item: ServiceInquiryRecord) => {
    setSelectedInternship(null);
    setSelectedService(item);
    setNotesDraft(item.adminNotes);
    setConfirmDeleteId(null);
  };

  const handleSaveInternshipNotes = async () => {
    if (!selectedInternship) return;
    setSavingNotes(true);
    try {
      await updateInternshipApplication(selectedInternship.id, {
        adminNotes: notesDraft,
      });
      setInternships((prev) =>
        prev.map((item) =>
          item.id === selectedInternship.id
            ? { ...item, adminNotes: notesDraft.trim() }
            : item
        )
      );
      setSelectedInternship((prev) =>
        prev ? { ...prev, adminNotes: notesDraft.trim() } : null
      );
      showToast('success', 'Notes saved.');
    } catch {
      showToast('error', 'Could not save notes.');
    } finally {
      setSavingNotes(false);
    }
  };

  const handleSaveServiceNotes = async () => {
    if (!selectedService) return;
    setSavingNotes(true);
    try {
      await updateServiceInquiry(selectedService.id, { adminNotes: notesDraft });
      setServices((prev) =>
        prev.map((item) =>
          item.id === selectedService.id
            ? { ...item, adminNotes: notesDraft.trim() }
            : item
        )
      );
      setSelectedService((prev) =>
        prev ? { ...prev, adminNotes: notesDraft.trim() } : null
      );
      showToast('success', 'Notes saved.');
    } catch {
      showToast('error', 'Could not save notes.');
    } finally {
      setSavingNotes(false);
    }
  };

  const handleDownloadCv = async (app: InternshipApplicationRecord) => {
    if (!app.hasCvFile) {
      showToast('error', 'CV exceeds inline storage limit — check WhatsApp/Email copy.');
      return;
    }
    setDownloadingCvId(app.id);
    try {
      const payload = await fetchInternshipCv(app.id);
      if (!payload || !payload.dataUrl) {
        showToast('error', 'CV file not found in database.');
        return;
      }
      const ok = downloadDataUrlSafely(payload.dataUrl, payload.fileName || app.cvFileName);
      if (!ok) {
        showToast('error', 'CV file format could not be verified for download.');
      }
    } catch {
      showToast('error', 'Failed to download CV file.');
    } finally {
      setDownloadingCvId(null);
    }
  };

  const handleDeleteInternship = async (app: InternshipApplicationRecord) => {
    setUpdatingId(app.id);
    try {
      await deleteInternshipApplication(app.id, app.hasCvFile);
      setInternships((prev) => prev.filter((item) => item.id !== app.id));
      if (selectedInternship?.id === app.id) {
        setSelectedInternship(null);
      }
      setConfirmDeleteId(null);
      showToast('success', 'Application deleted.');
    } catch {
      showToast('error', 'Could not delete application.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteService = async (inquiry: ServiceInquiryRecord) => {
    setUpdatingId(inquiry.id);
    try {
      await deleteServiceInquiry(inquiry.id);
      setServices((prev) => prev.filter((item) => item.id !== inquiry.id));
      if (selectedService?.id === inquiry.id) {
        setSelectedService(null);
      }
      setConfirmDeleteId(null);
      showToast('success', 'Inquiry deleted.');
    } catch {
      showToast('error', 'Could not delete inquiry.');
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredInternships = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return internships.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (trackFilter !== 'all' && item.track !== trackFilter) return false;
      if (!q) return true;
      return (
        item.refId.toLowerCase().includes(q) ||
        item.fullName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.university.toLowerCase().includes(q) ||
        item.track.toLowerCase().includes(q)
      );
    });
  }, [internships, searchQuery, statusFilter, trackFilter]);

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return services.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      );
    });
  }, [services, searchQuery, statusFilter]);

  const handleExportCsv = () => {
    if (activeTab === 'internships') {
      triggerCsvDownload(
        `coresudo-internships-${new Date().toISOString().slice(0, 10)}.csv`,
        [
          'Reference ID',
          'Full Name',
          'Email',
          'Phone/WhatsApp',
          'University',
          'Track',
          'Status',
          'CV File',
          'CV Stored',
          'Date',
          'Message',
          'Admin Notes',
        ],
        filteredInternships.map((item) => [
          item.refId,
          item.fullName,
          item.email,
          item.phone,
          item.university,
          item.track,
          item.status,
          item.cvFileName,
          item.hasCvFile ? 'Yes' : 'No',
          formatDateTime(item.createdAt),
          item.message,
          item.adminNotes,
        ])
      );
    } else {
      triggerCsvDownload(
        `coresudo-service-inquiries-${new Date().toISOString().slice(0, 10)}.csv`,
        ['Name', 'Email', 'Status', 'Date', 'Message', 'Admin Notes'],
        filteredServices.map((item) => [
          item.name,
          item.email,
          item.status,
          formatDateTime(item.createdAt),
          item.message,
          item.adminNotes,
        ])
      );
    }
  };

  const newInternshipsCount = internships.filter((i) => i.status === 'new').length;
  const newServicesCount = services.filter((s) => s.status === 'new').length;

  // ------------------------------------------------------------------
  // Auth Loading State
  // ------------------------------------------------------------------
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F7F5F0] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm font-medium text-[#4A4A4A]">
          <span className="w-5 h-5 border-2 border-[#0F4C4C] border-t-transparent rounded-full animate-spin" />
          <span>Checking admin session...</span>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // Signed Out — Login Gate
  // ------------------------------------------------------------------
  if (!user) {
    return (
      <div className="min-h-screen bg-[#F7F5F0] flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md bg-[#EFEBE3] border border-[#DDD8CC] rounded-3xl p-8 sm:p-10 shadow-xs space-y-6 text-center">
          <div className="flex justify-center">
            <Logo size={48} />
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0F4C4C]">
              <Lock className="w-3.5 h-3.5 text-[#7A9A8B]" aria-hidden="true" />
              <span>Private Admin Portal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1C1C1C] font-display">
              CoreSudo Labs Admin
            </h1>
            <p className="text-sm text-[#4A4A4A] leading-relaxed">
              Sign in with an authorized Google administrator account to view internship applications and service inquiries.
            </p>
          </div>

          {authError && (
            <div className="flex items-start gap-2 text-left text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{authError}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={signingIn}
            className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl text-sm font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] transition-colors shadow-xs disabled:opacity-75 disabled:cursor-not-allowed cursor-pointer"
          >
            {signingIn ? (
              <>
                <span className="w-4 h-4 border-2 border-[#F7F5F0] border-t-transparent rounded-full animate-spin" />
                <span>Opening Google Sign-In...</span>
              </>
            ) : (
              <span>Sign in with Google</span>
            )}
          </button>

          <div className="pt-4 border-t border-[#DDD8CC]">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4A4A4A] hover:text-[#0F4C4C] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Website</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // Signed In — Unauthorized Account
  // ------------------------------------------------------------------
  if (!isAuthorizedAdmin) {
    return (
      <div className="min-h-screen bg-[#F7F5F0] flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md bg-[#EFEBE3] border border-[#DDD8CC] rounded-3xl p-8 sm:p-10 shadow-xs space-y-6 text-center">
          <div className="w-12 h-12 rounded-full bg-red-100 text-red-700 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold text-[#1C1C1C] font-display">
              Access Restricted
            </h1>
            <p className="text-sm text-[#4A4A4A] leading-relaxed">
              You are signed in as <strong className="text-[#1C1C1C] break-all">{user.email}</strong>. This account is not authorized to access the admin portal. Please sign in with the authorized administrator account.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleSignOut}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Switch Account</span>
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-[#1C1C1C] bg-[#F7F5F0] hover:bg-[#E5DFD4] border border-[#DDD8CC] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Site</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // Authorized Admin Dashboard
  // ------------------------------------------------------------------
  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#4A4A4A] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-[#F7F5F0]/95 backdrop-blur-md border-b border-[#DDD8CC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Logo size={34} />
            <div className="min-w-0">
              <div className="text-base sm:text-lg font-bold text-[#1C1C1C] font-display whitespace-nowrap truncate">
                CoreSudo Labs <span className="text-[#0F4C4C] font-semibold">Admin</span>
              </div>
              <div className="hidden sm:block text-xs text-[#4A4A4A] truncate">
                {user.email}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void loadData()}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium text-[#1C1C1C] bg-[#EFEBE3] hover:bg-[#E5DFD4] border border-[#DDD8CC] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              aria-label="Refresh submissions"
            >
              <RefreshCw
                className={`w-4 h-4 text-[#0F4C4C] ${loadingData ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium text-[#1C1C1C] bg-[#EFEBE3] hover:bg-[#E5DFD4] border border-[#DDD8CC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-[#0F4C4C]" aria-hidden="true" />
              <span className="hidden sm:inline">Website</span>
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8 text-left">
        {/* Toast notification */}
        {toast && (
          <div
            role="status"
            className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-medium shadow-lg ${
              toast.type === 'success'
                ? 'bg-[#0F4C4C] text-[#F7F5F0] border-[#0A3737]'
                : 'bg-red-700 text-white border-red-800'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
            ) : (
              <AlertCircle className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        {/* Heading */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1C1C1C] font-display">
            Submissions Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#4A4A4A]">
            Review student internship applications and client service inquiries stored in Firebase.
          </p>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-[#EFEBE3] border border-[#DDD8CC] rounded-2xl p-5">
            <div className="text-xs font-medium text-[#4A4A4A]">Internship Applications</div>
            <div className="mt-2 text-3xl font-extrabold text-[#1C1C1C] font-display tabular-nums">
              {internships.length}
            </div>
          </div>
          <div className="bg-[#EFEBE3] border border-[#DDD8CC] rounded-2xl p-5">
            <div className="text-xs font-medium text-[#4A4A4A]">New Applications</div>
            <div className="mt-2 text-3xl font-extrabold text-[#0F4C4C] font-display tabular-nums">
              {newInternshipsCount}
            </div>
          </div>
          <div className="bg-[#EFEBE3] border border-[#DDD8CC] rounded-2xl p-5">
            <div className="text-xs font-medium text-[#4A4A4A]">Service Inquiries</div>
            <div className="mt-2 text-3xl font-extrabold text-[#1C1C1C] font-display tabular-nums">
              {services.length}
            </div>
          </div>
          <div className="bg-[#EFEBE3] border border-[#DDD8CC] rounded-2xl p-5">
            <div className="text-xs font-medium text-[#4A4A4A]">New Inquiries</div>
            <div className="mt-2 text-3xl font-extrabold text-[#0F4C4C] font-display tabular-nums">
              {newServicesCount}
            </div>
          </div>
        </div>

        {/* Tabs & Toolbar */}
        <div className="space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Segmented Tab Controls */}
            <div className="inline-flex items-center gap-1 p-1 bg-[#EFEBE3] border border-[#DDD8CC] rounded-xl self-start">
              <button
                type="button"
                onClick={() => handleTabChange('internships')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'internships'
                    ? 'bg-[#0F4C4C] text-[#F7F5F0] shadow-xs'
                    : 'text-[#4A4A4A] hover:text-[#1C1C1C]'
                }`}
              >
                <GraduationCap className="w-4 h-4" aria-hidden="true" />
                <span>Internships</span>
                <span className="font-mono tabular-nums text-xs opacity-80">
                  ({internships.length})
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleTabChange('services')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'services'
                    ? 'bg-[#0F4C4C] text-[#F7F5F0] shadow-xs'
                    : 'text-[#4A4A4A] hover:text-[#1C1C1C]'
                }`}
              >
                <Briefcase className="w-4 h-4" aria-hidden="true" />
                <span>Service Inquiries</span>
                <span className="font-mono tabular-nums text-xs opacity-80">
                  ({services.length})
                </span>
              </button>
            </div>

            {/* Search, Filter & Export */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 min-w-[200px] sm:flex-none sm:w-64">
                <Search
                  className="w-4 h-4 text-[#7A9A8B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    activeTab === 'internships'
                      ? 'Search ref ID, name, email...'
                      : 'Search name, email...'
                  }
                  aria-label="Search submissions"
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#EFEBE3] border border-[#DDD8CC] text-sm text-[#1C1C1C] placeholder:text-[#4A4A4A]/60 focus:border-[#0F4C4C]"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
                className="px-3 py-2 rounded-lg bg-[#EFEBE3] border border-[#DDD8CC] text-sm text-[#1C1C1C] focus:border-[#0F4C4C]"
              >
                <option value="all">All Statuses</option>
                {activeTab === 'internships'
                  ? INTERNSHIP_STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {INTERNSHIP_STATUS_LABELS[s]}
                      </option>
                    ))
                  : SERVICE_STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {SERVICE_STATUS_LABELS[s]}
                      </option>
                    ))}
              </select>

              {activeTab === 'internships' && (
                <select
                  value={trackFilter}
                  onChange={(e) => setTrackFilter(e.target.value)}
                  aria-label="Filter by internship track"
                  className="px-3 py-2 rounded-lg bg-[#EFEBE3] border border-[#DDD8CC] text-sm text-[#1C1C1C] focus:border-[#0F4C4C]"
                >
                  <option value="all">All Tracks</option>
                  {INTERNSHIP_TRACK_OPTIONS.map((track) => (
                    <option key={track} value={track}>
                      {track}
                    </option>
                  ))}
                </select>
              )}

              <button
                type="button"
                onClick={handleExportCsv}
                disabled={
                  activeTab === 'internships'
                    ? filteredInternships.length === 0
                    : filteredServices.length === 0
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold text-[#1C1C1C] bg-[#EFEBE3] hover:bg-[#E5DFD4] border border-[#DDD8CC] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download className="w-4 h-4 text-[#0F4C4C]" aria-hidden="true" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {dataError && (
            <div className="flex items-start gap-2.5 text-sm text-red-700 bg-red-50 border border-red-200 rounded-2xl p-4">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-semibold">Could not load submissions</p>
                <p className="text-xs break-words">{dataError}</p>
              </div>
            </div>
          )}

          {/* Loading State */}
          {loadingData ? (
            <div className="bg-[#EFEBE3] border border-[#DDD8CC] rounded-2xl p-12 text-center">
              <span className="inline-block w-6 h-6 border-2 border-[#0F4C4C] border-t-transparent rounded-full animate-spin mb-3" />
              <p className="text-sm text-[#4A4A4A]">Loading submissions from Firebase...</p>
            </div>
          ) : activeTab === 'internships' ? (
            /* ---------------------- INTERNSHIP TABLE / CARDS ---------------------- */
            filteredInternships.length === 0 ? (
              <div className="bg-[#EFEBE3] border border-[#DDD8CC] rounded-2xl p-12 text-center space-y-2">
                <GraduationCap
                  className="w-8 h-8 text-[#7A9A8B] mx-auto"
                  aria-hidden="true"
                />
                <h2 className="text-lg font-bold text-[#1C1C1C] font-display">
                  No internship applications found
                </h2>
                <p className="text-sm text-[#4A4A4A]">
                  {internships.length === 0
                    ? 'When students apply through the Internships section, their details will appear here automatically.'
                    : 'No applications match your current search or filters.'}
                </p>
              </div>
            ) : (
              <>
                {/* Desktop Table */}
                <div className="hidden md:block bg-[#EFEBE3] border border-[#DDD8CC] rounded-2xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#DDD8CC] text-xs font-semibold text-[#1C1C1C] bg-[#E8E2D7]/60">
                          <th className="py-3.5 px-4">Ref ID</th>
                          <th className="py-3.5 px-4">Applicant</th>
                          <th className="py-3.5 px-4">Track</th>
                          <th className="py-3.5 px-4">University</th>
                          <th className="py-3.5 px-4">CV</th>
                          <th className="py-3.5 px-4">Status</th>
                          <th className="py-3.5 px-4">Date</th>
                          <th className="py-3.5 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DDD8CC] text-sm">
                        {filteredInternships.map((app) => (
                          <tr
                            key={app.id}
                            className="hover:bg-[#F7F5F0]/60 transition-colors"
                          >
                            <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#0F4C4C] whitespace-nowrap tabular-nums">
                              {app.refId}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-[#1C1C1C]">{app.fullName}</div>
                              <div className="text-xs text-[#4A4A4A]">{app.email}</div>
                            </td>
                            <td className="py-3.5 px-4 text-[#1C1C1C] font-medium whitespace-nowrap">
                              {app.track}
                            </td>
                            <td className="py-3.5 px-4 text-[#4A4A4A] max-w-[200px] truncate">
                              {app.university}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              {app.hasCvFile ? (
                                <button
                                  type="button"
                                  onClick={() => void handleDownloadCv(app)}
                                  disabled={downloadingCvId === app.id}
                                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F4C4C] hover:underline cursor-pointer disabled:opacity-60"
                                >
                                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>
                                    {downloadingCvId === app.id ? 'Loading...' : 'Download CV'}
                                  </span>
                                </button>
                              ) : (
                                <span
                                  className="text-xs text-[#4A4A4A]"
                                  title={app.cvFileName}
                                >
                                  {app.cvFileName.slice(0, 18)}
                                  {app.cvFileName.length > 18 ? '…' : ''} (WhatsApp)
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <select
                                value={app.status}
                                disabled={updatingId === app.id}
                                onChange={(e) =>
                                  void handleInternshipStatusChange(
                                    app.id,
                                    e.target.value as InternshipStatus
                                  )
                                }
                                aria-label={`Status for ${app.fullName}`}
                                className="px-2.5 py-1.5 rounded-lg bg-[#F7F5F0] border border-[#DDD8CC] text-xs font-medium text-[#1C1C1C] focus:border-[#0F4C4C]"
                              >
                                {INTERNSHIP_STATUS_OPTIONS.map((s) => (
                                  <option key={s} value={s}>
                                    {INTERNSHIP_STATUS_LABELS[s]}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="py-3.5 px-4 text-xs text-[#4A4A4A] tabular-nums whitespace-nowrap">
                              {formatDate(app.createdAt)}
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => openInternshipDetail(app)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#0F4C4C] bg-[#F7F5F0] hover:bg-[#0F4C4C] hover:text-[#F7F5F0] border border-[#DDD8CC] transition-colors cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>View</span>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Mobile Cards */}
                <div className="md:hidden space-y-3">
                  {filteredInternships.map((app) => (
                    <div
                      key={app.id}
                      className="bg-[#EFEBE3] border border-[#DDD8CC] rounded-2xl p-5 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-mono text-xs font-semibold text-[#0F4C4C] tabular-nums mb-0.5">
                            {app.refId}
                          </div>
                          <div className="font-bold text-[#1C1C1C] truncate">
                            {app.fullName}
                          </div>
                          <div className="text-xs text-[#4A4A4A] truncate">{app.email}</div>
                        </div>
                        <span className="text-xs text-[#4A4A4A] tabular-nums shrink-0">
                          {formatDate(app.createdAt)}
                        </span>
                      </div>
                      <div className="text-xs text-[#4A4A4A] flex flex-wrap gap-x-2 gap-y-1">
                        <span className="font-semibold text-[#0F4C4C]">{app.track}</span>
                        <span aria-hidden="true">·</span>
                        <span>{app.university}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#DDD8CC]">
                        <select
                          value={app.status}
                          disabled={updatingId === app.id}
                          onChange={(e) =>
                            void handleInternshipStatusChange(
                              app.id,
                              e.target.value as InternshipStatus
                            )
                          }
                          aria-label={`Status for ${app.fullName}`}
                          className="px-2.5 py-1.5 rounded-lg bg-[#F7F5F0] border border-[#DDD8CC] text-xs font-medium text-[#1C1C1C]"
                        >
                          {INTERNSHIP_STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                              {INTERNSHIP_STATUS_LABELS[s]}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => openInternshipDetail(app)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Details</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )
          ) : (
            /* ---------------------- SERVICE INQUIRIES TABLE / CARDS ---------------------- */
            filteredServices.length === 0 ? (
              <div className="bg-[#EFEBE3] border border-[#DDD8CC] rounded-2xl p-12 text-center space-y-2">
                <Briefcase
                  className="w-8 h-8 text-[#7A9A8B] mx-auto"
                  aria-hidden="true"
                />
                <h2 className="text-lg font-bold text-[#1C1C1C] font-display">
                  No service inquiries found
                </h2>
                <p className="text-sm text-[#4A4A4A]">
                  {services.length === 0
                    ? 'When clients submit the Contact form, their project inquiries will appear here automatically.'
                    : 'No inquiries match your current search or filters.'}
                </p>
              </div>
            ) : (
              <>
                {/* Desktop Table */}
                <div className="hidden md:block bg-[#EFEBE3] border border-[#DDD8CC] rounded-2xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#DDD8CC] text-xs font-semibold text-[#1C1C1C] bg-[#E8E2D7]/60">
                          <th className="py-3.5 px-4">Client</th>
                          <th className="py-3.5 px-4">Message</th>
                          <th className="py-3.5 px-4">Status</th>
                          <th className="py-3.5 px-4">Date</th>
                          <th className="py-3.5 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DDD8CC] text-sm">
                        {filteredServices.map((inq) => (
                          <tr
                            key={inq.id}
                            className="hover:bg-[#F7F5F0]/60 transition-colors"
                          >
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <div className="font-semibold text-[#1C1C1C]">{inq.name}</div>
                              <div className="text-xs text-[#4A4A4A]">{inq.email}</div>
                            </td>
                            <td className="py-3.5 px-4 text-[#4A4A4A] max-w-md truncate">
                              {inq.message}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <select
                                value={inq.status}
                                disabled={updatingId === inq.id}
                                onChange={(e) =>
                                  void handleServiceStatusChange(
                                    inq.id,
                                    e.target.value as ServiceStatus
                                  )
                                }
                                aria-label={`Status for ${inq.name}`}
                                className="px-2.5 py-1.5 rounded-lg bg-[#F7F5F0] border border-[#DDD8CC] text-xs font-medium text-[#1C1C1C] focus:border-[#0F4C4C]"
                              >
                                {SERVICE_STATUS_OPTIONS.map((s) => (
                                  <option key={s} value={s}>
                                    {SERVICE_STATUS_LABELS[s]}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="py-3.5 px-4 text-xs text-[#4A4A4A] tabular-nums whitespace-nowrap">
                              {formatDate(inq.createdAt)}
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => openServiceDetail(inq)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#0F4C4C] bg-[#F7F5F0] hover:bg-[#0F4C4C] hover:text-[#F7F5F0] border border-[#DDD8CC] transition-colors cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>View</span>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Mobile Cards */}
                <div className="md:hidden space-y-3">
                  {filteredServices.map((inq) => (
                    <div
                      key={inq.id}
                      className="bg-[#EFEBE3] border border-[#DDD8CC] rounded-2xl p-5 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-bold text-[#1C1C1C] truncate">{inq.name}</div>
                          <div className="text-xs text-[#4A4A4A] truncate">{inq.email}</div>
                        </div>
                        <span className="text-xs text-[#4A4A4A] tabular-nums shrink-0">
                          {formatDate(inq.createdAt)}
                        </span>
                      </div>
                      <p className="text-xs text-[#4A4A4A] line-clamp-2">{inq.message}</p>
                      <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#DDD8CC]">
                        <select
                          value={inq.status}
                          disabled={updatingId === inq.id}
                          onChange={(e) =>
                            void handleServiceStatusChange(
                              inq.id,
                              e.target.value as ServiceStatus
                            )
                          }
                          aria-label={`Status for ${inq.name}`}
                          className="px-2.5 py-1.5 rounded-lg bg-[#F7F5F0] border border-[#DDD8CC] text-xs font-medium text-[#1C1C1C]"
                        >
                          {SERVICE_STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                              {SERVICE_STATUS_LABELS[s]}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => openServiceDetail(inq)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Details</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )
          )}
        </div>
      </main>

      {/* Internship Detail Modal */}
      {selectedInternship && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#1C1C1C]/60 backdrop-blur-xs"
          onClick={() => setSelectedInternship(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-intern-title"
        >
          <div
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#F7F5F0] border border-[#DDD8CC] rounded-3xl p-6 sm:p-8 space-y-6 text-left shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#DDD8CC]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0F4C4C]">
                  {selectedInternship.track}
                </p>
                <h2
                  id="detail-intern-title"
                  className="text-2xl font-bold text-[#1C1C1C] font-display mt-1"
                >
                  {selectedInternship.fullName}
                </h2>
                <p className="text-xs text-[#4A4A4A] mt-0.5 tabular-nums">
                  Submitted {formatDateTime(selectedInternship.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInternship(null)}
                aria-label="Close detail view"
                className="p-2 rounded-lg text-[#4A4A4A] hover:text-[#1C1C1C] hover:bg-[#EFEBE3] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs font-semibold text-[#7A9A8B]">Reference ID</dt>
                <dd className="text-[#0F4C4C] font-mono font-semibold mt-0.5 tabular-nums">
                  {selectedInternship.refId}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-[#7A9A8B]">Phone / WhatsApp</dt>
                <dd className="text-[#1C1C1C] font-mono mt-0.5">{selectedInternship.phone}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-semibold text-[#7A9A8B]">Email</dt>
                <dd className="text-[#1C1C1C] break-all mt-0.5">{selectedInternship.email}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-semibold text-[#7A9A8B]">University</dt>
                <dd className="text-[#1C1C1C] mt-0.5">{selectedInternship.university}</dd>
              </div>
            </dl>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[#7A9A8B]">Short Message</div>
              <p className="text-sm text-[#1C1C1C] bg-[#EFEBE3] border border-[#DDD8CC] rounded-xl p-4 leading-relaxed whitespace-pre-wrap">
                {selectedInternship.message}
              </p>
            </div>

            {/* CV Box */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#EFEBE3] border border-[#DDD8CC] rounded-xl p-4">
              <div className="flex items-center gap-3 min-w-0">
                <FileText className="w-5 h-5 text-[#0F4C4C] shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#1C1C1C] truncate">
                    {selectedInternship.cvFileName}
                  </div>
                  <div className="text-xs text-[#4A4A4A] tabular-nums">
                    {formatBytes(selectedInternship.cvFileSize)} ·{' '}
                    {selectedInternship.hasCvFile
                      ? 'Stored in database'
                      : 'Larger than 650 KB — request via WhatsApp/Email'}
                  </div>
                </div>
              </div>
              {selectedInternship.hasCvFile && (
                <button
                  type="button"
                  onClick={() => void handleDownloadCv(selectedInternship)}
                  disabled={downloadingCvId === selectedInternship.id}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {downloadingCvId === selectedInternship.id ? 'Loading...' : 'Download'}
                  </span>
                </button>
              )}
            </div>

            {/* Quick Reply Actions */}
            <div className="flex flex-wrap gap-2.5">
              <a
                href={`https://wa.me/${normalizeWhatsAppPhone(selectedInternship.phone)}?text=${encodeURIComponent(
                  `Hello ${selectedInternship.fullName}, regarding your ${selectedInternship.track} internship application (${selectedInternship.refId}) at CoreSudo Labs...`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold text-white bg-[#25D366] hover:bg-[#20bd5a] transition-colors"
              >
                <MessageSquare className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>WhatsApp Applicant</span>
              </a>
              <a
                href={`mailto:${selectedInternship.email}?subject=${encodeURIComponent(
                  `CoreSudo Labs Internship: ${selectedInternship.track} (${selectedInternship.refId})`
                )}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold text-[#1C1C1C] bg-[#EFEBE3] hover:bg-[#E5DFD4] border border-[#DDD8CC] transition-colors"
              >
                <Mail className="w-4 h-4 text-[#0F4C4C]" aria-hidden="true" />
                <span>Email Applicant</span>
              </a>
            </div>

            {/* Status & Notes */}
            <div className="pt-4 border-t border-[#DDD8CC] space-y-4">
              <div>
                <label
                  htmlFor="detail-intern-status"
                  className="block text-xs font-semibold text-[#1C1C1C] mb-1.5"
                >
                  Review Status
                </label>
                <select
                  id="detail-intern-status"
                  value={selectedInternship.status}
                  onChange={(e) =>
                    void handleInternshipStatusChange(
                      selectedInternship.id,
                      e.target.value as InternshipStatus
                    )
                  }
                  className="w-full sm:w-56 px-3 py-2.5 rounded-lg bg-[#EFEBE3] border border-[#DDD8CC] text-sm text-[#1C1C1C] focus:border-[#0F4C4C]"
                >
                  {INTERNSHIP_STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {INTERNSHIP_STATUS_LABELS[s]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="detail-intern-notes"
                  className="block text-xs font-semibold text-[#1C1C1C] mb-1.5"
                >
                  Private Admin Notes
                </label>
                <textarea
                  id="detail-intern-notes"
                  rows={3}
                  maxLength={1000}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Add interview notes, strengths, or follow-up reminders..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#EFEBE3] border border-[#DDD8CC] text-sm text-[#1C1C1C] focus:border-[#0F4C4C]"
                />
                <button
                  type="button"
                  onClick={() => void handleSaveInternshipNotes()}
                  disabled={savingNotes}
                  className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{savingNotes ? 'Saving...' : 'Save Notes'}</span>
                </button>
              </div>
            </div>

            {/* Delete */}
            <div className="pt-4 border-t border-[#DDD8CC] flex items-center justify-between">
              {confirmDeleteId === selectedInternship.id ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-red-700">Delete permanently?</span>
                  <button
                    type="button"
                    onClick={() => void handleDeleteInternship(selectedInternship)}
                    disabled={updatingId === selectedInternship.id}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-red-600 hover:bg-red-700 cursor-pointer"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(null)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#4A4A4A] hover:text-[#1C1C1C] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(selectedInternship.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Delete Application</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setSelectedInternship(null)}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-[#1C1C1C] bg-[#EFEBE3] hover:bg-[#E5DFD4] border border-[#DDD8CC] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Service Inquiry Detail Modal */}
      {selectedService && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#1C1C1C]/60 backdrop-blur-xs"
          onClick={() => setSelectedService(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-service-title"
        >
          <div
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#F7F5F0] border border-[#DDD8CC] rounded-3xl p-6 sm:p-8 space-y-6 text-left shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#DDD8CC]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0F4C4C]">
                  Service Inquiry
                </p>
                <h2
                  id="detail-service-title"
                  className="text-2xl font-bold text-[#1C1C1C] font-display mt-1"
                >
                  {selectedService.name}
                </h2>
                <p className="text-xs text-[#4A4A4A] mt-0.5 tabular-nums">
                  Submitted {formatDateTime(selectedService.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                aria-label="Close detail view"
                className="p-2 rounded-lg text-[#4A4A4A] hover:text-[#1C1C1C] hover:bg-[#EFEBE3] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-sm">
              <div className="text-xs font-semibold text-[#7A9A8B]">Email</div>
              <div className="text-[#1C1C1C] break-all mt-0.5">{selectedService.email}</div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[#7A9A8B]">Project Details</div>
              <p className="text-sm text-[#1C1C1C] bg-[#EFEBE3] border border-[#DDD8CC] rounded-xl p-4 leading-relaxed whitespace-pre-wrap">
                {selectedService.message}
              </p>
            </div>

            <div>
              <a
                href={`mailto:${selectedService.email}?subject=${encodeURIComponent(
                  'Re: Your project inquiry — CoreSudo Labs'
                )}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] transition-colors"
              >
                <Mail className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
                <span>Reply via Email</span>
              </a>
            </div>

            <div className="pt-4 border-t border-[#DDD8CC] space-y-4">
              <div>
                <label
                  htmlFor="detail-service-status"
                  className="block text-xs font-semibold text-[#1C1C1C] mb-1.5"
                >
                  Inquiry Status
                </label>
                <select
                  id="detail-service-status"
                  value={selectedService.status}
                  onChange={(e) =>
                    void handleServiceStatusChange(
                      selectedService.id,
                      e.target.value as ServiceStatus
                    )
                  }
                  className="w-full sm:w-56 px-3 py-2.5 rounded-lg bg-[#EFEBE3] border border-[#DDD8CC] text-sm text-[#1C1C1C] focus:border-[#0F4C4C]"
                >
                  {SERVICE_STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {SERVICE_STATUS_LABELS[s]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="detail-service-notes"
                  className="block text-xs font-semibold text-[#1C1C1C] mb-1.5"
                >
                  Private Admin Notes
                </label>
                <textarea
                  id="detail-service-notes"
                  rows={3}
                  maxLength={1000}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Add call notes, scope summary, or follow-up date..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#EFEBE3] border border-[#DDD8CC] text-sm text-[#1C1C1C] focus:border-[#0F4C4C]"
                />
                <button
                  type="button"
                  onClick={() => void handleSaveServiceNotes()}
                  disabled={savingNotes}
                  className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{savingNotes ? 'Saving...' : 'Save Notes'}</span>
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-[#DDD8CC] flex items-center justify-between">
              {confirmDeleteId === selectedService.id ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-red-700">Delete permanently?</span>
                  <button
                    type="button"
                    onClick={() => void handleDeleteService(selectedService)}
                    disabled={updatingId === selectedService.id}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-red-600 hover:bg-red-700 cursor-pointer"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(null)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#4A4A4A] hover:text-[#1C1C1C] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(selectedService.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Delete Inquiry</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setSelectedService(null)}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-[#1C1C1C] bg-[#EFEBE3] hover:bg-[#E5DFD4] border border-[#DDD8CC] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
