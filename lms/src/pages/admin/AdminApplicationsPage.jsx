import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { createUserWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import {
  Search,
  Eye,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  Mail,
  MessageCircle,
  AlertTriangle,
  Loader2,
  KeyRound,
  RefreshCw,
} from 'lucide-react';
import { auth, db, createSecondaryAuth } from '../../firebase';
import { useToast } from '../../contexts/ToastContext';
import { Modal } from '../../components/Modal';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState, LoadingState } from '../../components/States';
import { LMS_LOGIN_URL } from '../../utils/constants';
import {
  buildCredentialsMessage,
  formatDate,
  generateTempPassword,
  getFriendlyAuthError,
  normalizePhoneForWhatsApp,
  todayIsoDate,
} from '../../utils/security';

// Reads live applications submitted from coresudolabs.dev (`internshipApplications`)
const COLLECTION_NAME = 'internshipApplications';
const STATUS_FILTERS = ['all', 'new', 'reviewing', 'shortlisted', 'accepted', 'rejected'];
const APPROVABLE_STATUSES = new Set(['new', 'reviewing', 'shortlisted']);

export function AdminApplicationsPage() {
  const toast = useToast();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const [selectedApp, setSelectedApp] = useState(null);
  const [busyId, setBusyId] = useState(null);

  // One-time credentials modal (stored ONLY in memory; cleared immediately on close)
  const [credentials, setCredentials] = useState(null);
  const [copiedField, setCopiedField] = useState('');

  // Existing auth account error helper modal
  const [existingEmailModal, setExistingEmailModal] = useState(null);
  const [sendingReset, setSendingReset] = useState(false);

  const loadApplications = useCallback(async () => {
    setLoading(true);
    try {
      const q = query(collection(db, COLLECTION_NAME), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      setApplications(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (err) {
      toast.error(err?.message || 'Failed to load applications.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const counts = useMemo(() => {
    const map = {
      all: applications.length,
      new: 0,
      reviewing: 0,
      shortlisted: 0,
      accepted: 0,
      rejected: 0,
    };
    applications.forEach((a) => {
      if (a.status in map) map[a.status] += 1;
    });
    return map;
  }, [applications]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return applications.filter((a) => {
      if (filter !== 'all' && a.status !== filter) return false;
      if (!q) return true;
      return (
        String(a.fullName || '').toLowerCase().includes(q) ||
        String(a.email || '').toLowerCase().includes(q) ||
        String(a.track || '').toLowerCase().includes(q) ||
        String(a.university || '').toLowerCase().includes(q)
      );
    });
  }, [applications, filter, searchTerm]);

  const copyText = async (label, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      toast.success(`${label} copied to clipboard.`);
      setTimeout(() => setCopiedField(''), 2000);
    } catch {
      toast.error('Could not copy automatically. Please copy the text manually.');
    }
  };

  const closeCredentialsModal = () => {
    // Immediately wipe temporary password from React memory
    setCredentials(null);
    setCopiedField('');
  };

  const handleReject = async (application) => {
    setBusyId(application.id);
    try {
      await updateDoc(doc(db, COLLECTION_NAME, application.id), {
        status: 'rejected',
        adminNotes: String(application.adminNotes || '').slice(0, 1000),
        updatedAt: serverTimestamp(),
      });
      setApplications((prev) =>
        prev.map((a) => (a.id === application.id ? { ...a, status: 'rejected' } : a))
      );
      if (selectedApp?.id === application.id) {
        setSelectedApp((prev) => (prev ? { ...prev, status: 'rejected' } : null));
      }
      toast.info(`Application for ${application.fullName} marked as rejected.`);
    } catch (err) {
      toast.error(err?.message || 'Failed to reject application.');
    } finally {
      setBusyId(null);
    }
  };

  const handleApprove = async (application) => {
    const cleanEmail = String(application.email || '').trim().toLowerCase();
    if (!cleanEmail) {
      toast.error('This application does not have a valid email address.');
      return;
    }

    setBusyId(application.id);
    // Password lives strictly in local memory during this call + credentials modal state
    const tempPassword = generateTempPassword(12);
    const { secondaryAuth, cleanup } = createSecondaryAuth();

    try {
      // 1. Create Auth account on secondary instance so admin stays signed in
      let newUid = null;
      try {
        const userCred = await createUserWithEmailAndPassword(
          secondaryAuth,
          cleanEmail,
          tempPassword
        );
        newUid = userCred.user.uid;
      } finally {
        await cleanup();
      }

      if (!newUid) {
        throw new Error('Could not create Firebase Authentication account.');
      }

      // 2. Atomically allocate next sequential internId via Firestore transaction
      const year = new Date().getFullYear();
      const internId = await runTransaction(db, async (transaction) => {
        const counterRef = doc(db, 'counters', 'interns');
        const counterSnap = await transaction.get(counterRef);
        const current = counterSnap.exists() ? Number(counterSnap.data().lastNumber || 0) : 0;
        const next = current + 1;
        transaction.set(counterRef, {
          lastNumber: next,
          updatedAt: serverTimestamp(),
        });
        return `CSL-${year}-${String(next).padStart(4, '0')}`;
      });

      // 3. Create users/{newUid} profile doc (NEVER stores plain password)
      const startDate = todayIsoDate();
      await setDoc(doc(db, 'users', newUid), {
        fullName: String(application.fullName || '').slice(0, 120),
        email: cleanEmail.slice(0, 160),
        phone: String(application.phone || '').slice(0, 40),
        university: String(application.university || '').slice(0, 200),
        role: 'intern',
        track: String(application.track || '').slice(0, 100),
        internId,
        mustChangePassword: true,
        status: 'active',
        startDate,
        feePaid: false,
        completed: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // 4. Mark application accepted while strictly matching the live main-site schema
      const prevNotes = String(application.adminNotes || '').trim();
      const noteLine = `Approved for LMS. Intern ID: ${internId}`;
      const nextNotes = (prevNotes ? `${prevNotes}\n${noteLine}` : noteLine).slice(0, 1000);

      await updateDoc(doc(db, COLLECTION_NAME, application.id), {
        status: 'accepted',
        adminNotes: nextNotes,
        updatedAt: serverTimestamp(),
      });

      setApplications((prev) =>
        prev.map((a) =>
          a.id === application.id
            ? { ...a, status: 'accepted', adminNotes: nextNotes }
            : a
        )
      );
      setSelectedApp(null);

      // 5. Open One-Time Credentials Modal
      const welcomeMessage = buildCredentialsMessage({
        fullName: application.fullName,
        email: cleanEmail,
        tempPassword,
        loginUrl: LMS_LOGIN_URL,
      });

      setCredentials({
        fullName: application.fullName || 'Intern',
        email: cleanEmail,
        phone: application.phone || '',
        internId,
        track: application.track || '',
        tempPassword,
        loginUrl: LMS_LOGIN_URL,
        message: welcomeMessage,
      });

      toast.success(`Approved ${application.fullName} (${internId}).`);
    } catch (err) {
      if (err?.code === 'auth/email-already-in-use') {
        setExistingEmailModal({
          fullName: application.fullName,
          email: cleanEmail,
        });
      } else {
        toast.error(getFriendlyAuthError(err));
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleSendResetForExisting = async () => {
    if (!existingEmailModal?.email) return;
    setSendingReset(true);
    try {
      await sendPasswordResetEmail(auth, existingEmailModal.email);
      toast.success(`Password reset email sent to ${existingEmailModal.email}.`);
      setExistingEmailModal(null);
    } catch (err) {
      toast.error(getFriendlyAuthError(err));
    } finally {
      setSendingReset(false);
    }
  };

  const waDigits = credentials ? normalizePhoneForWhatsApp(credentials.phone) : '';
  const waHref =
    credentials && waDigits
      ? `https://wa.me/${waDigits}?text=${encodeURIComponent(credentials.message)}`
      : null;
  const mailHref = credentials
    ? `mailto:${encodeURIComponent(credentials.email)}?subject=${encodeURIComponent(
        'Welcome to CoreSudo Labs Internship LMS'
      )}&body=${encodeURIComponent(credentials.message)}`
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0a1c2c] tracking-tight">Applications</h1>
          <p className="text-sm text-slate-500 mt-1">
            Live internship applications from coresudolabs.dev. Approve accounts to generate
            one-time login credentials.
          </p>
        </div>
        <button
          type="button"
          onClick={loadApplications}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200">
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                filter === key
                  ? 'bg-[#0a1c2c] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {key} ({counts[key]})
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search name, email, or track..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c4c]/30 focus:border-[#0f4c4c]"
          />
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <LoadingState label="Loading applications..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No applications found"
          description="Applications submitted from coresudolabs.dev will appear here automatically."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Applicant</th>
                  <th className="px-5 py-3.5">Track</th>
                  <th className="px-5 py-3.5">University</th>
                  <th className="px-5 py-3.5">Applied</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((app) => {
                  const isBusy = busyId === app.id;
                  const canAct = APPROVABLE_STATUSES.has(app.status);
                  return (
                    <tr key={app.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-4">
                        <div className="font-semibold text-[#0a1c2c]">{app.fullName}</div>
                        <div className="text-xs text-slate-500">{app.email}</div>
                      </td>
                      <td className="px-5 py-4 text-slate-700 whitespace-nowrap">{app.track}</td>
                      <td className="px-5 py-4 text-slate-600">{app.university || '—'}</td>
                      <td className="px-5 py-4 text-slate-500 whitespace-nowrap">
                        {formatDate(app.createdAt)}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge
                          status={app.status === 'accepted' ? 'approved' : app.status}
                          label={app.status ? app.status.charAt(0).toUpperCase() + app.status.slice(1) : undefined}
                        />
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedApp(app)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-medium text-slate-700 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </button>

                          {canAct && (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleApprove(app)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0f4c4c] hover:bg-[#0a1c2c] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                              >
                                {isBusy ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                )}
                                <span>Approve</span>
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleReject(app)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 disabled:opacity-60 text-rose-700 text-xs font-semibold cursor-pointer"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>Reject</span>
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Details Modal */}
      <Modal
        open={Boolean(selectedApp)}
        onClose={() => setSelectedApp(null)}
        title={selectedApp?.fullName || 'Application details'}
        subtitle={selectedApp ? `Applied on ${formatDate(selectedApp.createdAt)}` : ''}
      >
        {selectedApp && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xs font-semibold text-slate-500 uppercase">Email</div>
                <div className="mt-1 text-slate-900 break-all">{selectedApp.email}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xs font-semibold text-slate-500 uppercase">Phone</div>
                <div className="mt-1 text-slate-900">{selectedApp.phone || '—'}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xs font-semibold text-slate-500 uppercase">Track</div>
                <div className="mt-1 font-medium text-[#0f4c4c]">{selectedApp.track}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xs font-semibold text-slate-500 uppercase">University</div>
                <div className="mt-1 text-slate-900">{selectedApp.university || '—'}</div>
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase mb-1.5">Status</div>
              <StatusBadge
                status={selectedApp.status === 'accepted' ? 'approved' : selectedApp.status}
                label={
                  selectedApp.status
                    ? selectedApp.status.charAt(0).toUpperCase() + selectedApp.status.slice(1)
                    : undefined
                }
              />
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase mb-1.5">
                Applicant message
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                {selectedApp.message || 'No message provided.'}
              </div>
            </div>

            {selectedApp.adminNotes && (
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase mb-1.5">
                  Admin notes
                </div>
                <div className="p-3 rounded-xl bg-teal-50/60 border border-teal-200 text-xs text-slate-700 whitespace-pre-wrap">
                  {selectedApp.adminNotes}
                </div>
              </div>
            )}

            {APPROVABLE_STATUSES.has(selectedApp.status) && (
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  disabled={busyId === selectedApp.id}
                  onClick={() => handleReject(selectedApp)}
                  className="px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-sm font-semibold cursor-pointer"
                >
                  Reject
                </button>
                <button
                  type="button"
                  disabled={busyId === selectedApp.id}
                  onClick={() => handleApprove(selectedApp)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0a1c2c] hover:bg-[#0f4c4c] text-white text-sm font-semibold cursor-pointer"
                >
                  {busyId === selectedApp.id && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Approve & Generate Login</span>
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* One-Time Credentials Modal */}
      <Modal
        open={Boolean(credentials)}
        onClose={closeCredentialsModal}
        title="One-Time Login Credentials"
        subtitle={
          credentials
            ? `Created account for ${credentials.fullName} (${credentials.internId})`
            : ''
        }
        size="lg"
      >
        {credentials && (
          <div className="space-y-5">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-700" />
              <div>
                <p className="font-semibold">Copy and send these credentials now.</p>
                <p className="text-xs mt-0.5 text-amber-800">
                  For security, this temporary password is NOT stored anywhere and will be cleared
                  the moment you close this window. The intern will be forced to set a new password
                  on first login.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {[
                { key: 'Username', value: credentials.email },
                { key: 'Temporary Password', value: credentials.tempPassword, mono: true },
                { key: 'Login URL', value: credentials.loginUrl },
              ].map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      {item.key}
                    </div>
                    <div
                      className={`text-sm font-semibold text-[#0a1c2c] truncate ${
                        item.mono ? 'font-mono text-base tracking-wide text-[#0f4c4c]' : ''
                      }`}
                    >
                      {item.value}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(item.key, item.value)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 shrink-0 cursor-pointer"
                  >
                    {copiedField === item.key ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedField === item.key ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              ))}
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase mb-1.5">
                Ready-to-send message
              </div>
              <pre className="p-4 rounded-xl bg-[#0a1c2c] text-slate-100 text-xs whitespace-pre-wrap leading-relaxed font-sans border border-slate-800">
                {credentials.message}
              </pre>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => copyText('Message', credentials.message)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0a1c2c] hover:bg-[#0f4c4c] text-white text-xs font-semibold cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy message</span>
                </button>
                {mailHref && (
                  <a
                    href={mailHref}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Open in Email</span>
                  </a>
                )}
                {waHref && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Open WhatsApp</span>
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={closeCredentialsModal}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Done & Clear
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Email Already In Use Modal */}
      <Modal
        open={Boolean(existingEmailModal)}
        onClose={() => setExistingEmailModal(null)}
        title="Account Already Exists"
        subtitle={existingEmailModal?.email || ''}
      >
        {existingEmailModal && (
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
              <KeyRound className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" />
              <p>
                An account with <strong>{existingEmailModal.email}</strong> already exists in
                Firebase Authentication. You can send a password reset email so{' '}
                {existingEmailModal.fullName || 'the user'} can regain access.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setExistingEmailModal(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={sendingReset}
                onClick={handleSendResetForExisting}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0f4c4c] hover:bg-[#0a1c2c] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
              >
                {sendingReset && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Send password reset email</span>
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
