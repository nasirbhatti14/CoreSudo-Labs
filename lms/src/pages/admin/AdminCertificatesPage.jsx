import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  Award,
  Check,
  X,
  Download,
  Eye,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { db } from '../../firebase';
import { useToast } from '../../contexts/ToastContext';
import { Modal } from '../../components/Modal';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState, LoadingState } from '../../components/States';
import { VERIFY_BASE_URL } from '../../utils/constants';
import { downloadCertificatePdf } from '../../utils/certificatePdf';
import { formatDate, generateCertId, todayIsoDate } from '../../utils/security';

export function AdminCertificatesPage() {
  const toast = useToast();
  const [interns, setInterns] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);

  const [issueTarget, setIssueTarget] = useState(null);
  const [endDate, setEndDate] = useState(todayIsoDate());
  const [issuing, setIssuing] = useState(false);

  const [previewCert, setPreviewCert] = useState(null);
  const [downloadingId, setDownloadingId] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [usersSnap, tasksSnap, subsSnap, certsSnap] = await Promise.all([
        getDocs(query(collection(db, 'users'), where('role', '==', 'intern'))),
        getDocs(collection(db, 'tasks')),
        getDocs(collection(db, 'submissions')),
        getDocs(collection(db, 'certificates')),
      ]);
      setInterns(usersSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setTasks(tasksSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setSubmissions(subsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setCertificates(
        certsSnap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => String(b.certId || '').localeCompare(String(a.certId || '')))
      );
    } catch (err) {
      toast.error(err?.message || 'Failed to load certificate data.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const certByInternUid = useMemo(() => {
    const map = {};
    certificates.forEach((c) => {
      if (c.internUid) map[c.internUid] = c;
    });
    return map;
  }, [certificates]);

  const eligibilityRows = useMemo(() => {
    const reqByTrack = {};
    tasks.forEach((t) => {
      if (t.required !== false) {
        if (!reqByTrack[t.track]) reqByTrack[t.track] = new Set();
        reqByTrack[t.track].add(t.id);
      }
    });

    const approvedByIntern = {};
    submissions.forEach((s) => {
      if (s.status === 'approved') {
        if (!approvedByIntern[s.internUid]) approvedByIntern[s.internUid] = new Set();
        approvedByIntern[s.internUid].add(s.taskId);
      }
    });

    return interns.map((intern) => {
      const reqIds = reqByTrack[intern.track] || new Set();
      const totalReq = reqIds.size;
      const internApproved = approvedByIntern[intern.id] || new Set();
      let doneReq = 0;
      reqIds.forEach((tid) => {
        if (internApproved.has(tid)) doneReq += 1;
      });
      const allTasksApproved = totalReq > 0 && doneReq >= totalReq;
      const feePaid = Boolean(intern.feePaid);
      const completed = Boolean(intern.completed);
      const issuedCert = certByInternUid[intern.id] || null;
      const eligible = allTasksApproved && feePaid && completed && !issuedCert;

      return {
        intern,
        doneReq,
        totalReq,
        allTasksApproved,
        feePaid,
        completed,
        issuedCert,
        eligible,
      };
    });
  }, [interns, tasks, submissions, certByInternUid]);

  const openIssueModal = (intern) => {
    setIssueTarget(intern);
    setEndDate(todayIsoDate());
  };

  const handleIssueCertificate = async () => {
    if (!issueTarget) return;
    setIssuing(true);
    try {
      const certId = generateCertId(new Date().getFullYear());
      const certDoc = {
        certId,
        internName: issueTarget.fullName || '',
        internId: issueTarget.internId || '',
        internUid: issueTarget.id,
        track: issueTarget.track || '',
        startDate: issueTarget.startDate || todayIsoDate(),
        endDate: endDate || todayIsoDate(),
        issuedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        status: 'valid',
      };

      // Write certificates/{certId} AND save certificateId on users/{internUid}
      // so the intern can fetch their own certificate via single getDoc().
      await setDoc(doc(db, 'certificates', certId), certDoc);
      await updateDoc(doc(db, 'users', issueTarget.id), {
        certificateId: certId,
        updatedAt: serverTimestamp(),
      });

      toast.success(`Certificate ${certId} issued for ${issueTarget.fullName}.`);
      setIssueTarget(null);
      await loadData();
    } catch (err) {
      toast.error(err?.message || 'Failed to issue certificate.');
    } finally {
      setIssuing(false);
    }
  };

  const handleDownload = async (cert) => {
    setDownloadingId(cert.certId);
    try {
      await downloadCertificatePdf(cert);
      toast.success('Certificate PDF downloaded.');
    } catch {
      toast.error('Failed to generate certificate PDF.');
    } finally {
      setDownloadingId('');
    }
  };

  const CheckPill = ({ ok, label }) => (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
        ok
          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
          : 'bg-slate-100 text-slate-500 border-slate-200'
      }`}
    >
      {ok ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
      {label}
    </span>
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0a1c2c] tracking-tight">Certificates</h1>
          <p className="text-sm text-slate-500 mt-1">
            Issue verifiable certificates once an intern completes all required tasks, fee, and
            program sign-off.
          </p>
        </div>
        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {loading ? (
        <LoadingState label="Loading eligibility and certificates..." />
      ) : (
        <>
          {/* Eligibility Section */}
          <section className="space-y-3">
            <h2 className="text-base font-bold text-[#0a1c2c]">Intern Eligibility</h2>
            {eligibilityRows.length === 0 ? (
              <EmptyState
                title="No interns yet"
                description="Approved interns will appear here for certificate eligibility tracking."
              />
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="px-5 py-3.5">Intern</th>
                        <th className="px-5 py-3.5">Track</th>
                        <th className="px-5 py-3.5">Checklist</th>
                        <th className="px-5 py-3.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {eligibilityRows.map((row) => (
                        <tr key={row.intern.id} className="hover:bg-slate-50/70">
                          <td className="px-5 py-4">
                            <div className="font-semibold text-[#0a1c2c]">
                              {row.intern.fullName}
                            </div>
                            <div className="text-xs font-mono text-slate-500">
                              {row.intern.internId || '—'}
                            </div>
                          </td>
                          <td className="px-5 py-4 text-slate-700">{row.intern.track}</td>
                          <td className="px-5 py-4">
                            <div className="flex flex-wrap gap-1.5">
                              <CheckPill
                                ok={row.allTasksApproved}
                                label={`Tasks ${row.doneReq}/${row.totalReq}`}
                              />
                              <CheckPill ok={row.feePaid} label="Fee Paid" />
                              <CheckPill ok={row.completed} label="Completed" />
                            </div>
                          </td>
                          <td className="px-5 py-4 text-right">
                            {row.issuedCert ? (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                                <Award className="w-3.5 h-3.5" />
                                Issued
                              </span>
                            ) : (
                              <button
                                type="button"
                                disabled={!row.eligible}
                                onClick={() => openIssueModal(row.intern)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0f4c4c] hover:bg-[#0a1c2c] disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed text-white text-xs font-semibold cursor-pointer"
                                title={
                                  row.eligible
                                    ? 'Issue Certificate'
                                    : 'Requires all required tasks approved, fee paid, and marked completed'
                                }
                              >
                                <Award className="w-3.5 h-3.5" />
                                <span>Issue Certificate</span>
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>

          {/* Issued Certificates */}
          <section className="space-y-3">
            <h2 className="text-base font-bold text-[#0a1c2c]">
              Issued Certificates ({certificates.length})
            </h2>
            {certificates.length === 0 ? (
              <EmptyState
                icon={Award}
                title="No certificates issued yet"
                description="Once an intern meets all requirements, issue their verifiable PDF certificate above."
              />
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="px-5 py-3.5">Certificate ID</th>
                        <th className="px-5 py-3.5">Intern</th>
                        <th className="px-5 py-3.5">Track</th>
                        <th className="px-5 py-3.5">Issued</th>
                        <th className="px-5 py-3.5">Status</th>
                        <th className="px-5 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {certificates.map((cert) => (
                        <tr key={cert.certId} className="hover:bg-slate-50/70">
                          <td className="px-5 py-4 font-mono text-xs font-semibold text-[#0f4c4c] whitespace-nowrap">
                            {cert.certId}
                          </td>
                          <td className="px-5 py-4">
                            <div className="font-semibold text-[#0a1c2c]">{cert.internName}</div>
                            <div className="text-xs font-mono text-slate-500">
                              {cert.internId || '—'}
                            </div>
                          </td>
                          <td className="px-5 py-4 text-slate-700">{cert.track}</td>
                          <td className="px-5 py-4 text-slate-500 whitespace-nowrap">
                            {formatDate(cert.issuedAt)}
                          </td>
                          <td className="px-5 py-4">
                            <StatusBadge status={cert.status || 'valid'} />
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setPreviewCert(cert)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-medium text-slate-700 cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Preview</span>
                              </button>
                              <button
                                type="button"
                                disabled={downloadingId === cert.certId}
                                onClick={() => handleDownload(cert)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0a1c2c] hover:bg-[#0f4c4c] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                              >
                                {downloadingId === cert.certId ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Download className="w-3.5 h-3.5" />
                                )}
                                <span>PDF</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        </>
      )}

      {/* Issue Modal */}
      <Modal
        open={Boolean(issueTarget)}
        onClose={() => setIssueTarget(null)}
        title="Issue Certificate"
        subtitle={issueTarget ? `${issueTarget.fullName} · ${issueTarget.track}` : ''}
      >
        {issueTarget && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              A random non-guessable Certificate ID (<code>CSL-CERT-YYYY-XXXXXXXX</code>) will be
              generated and linked to this intern&apos;s account for instant PDF download and QR
              verification.
            </p>
            <div>
              <label
                htmlFor="cert-end-date"
                className="block text-xs font-semibold text-slate-600 mb-1"
              >
                Completion End Date
              </label>
              <input
                id="cert-end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c4c]/30"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setIssueTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={issuing}
                onClick={handleIssueCertificate}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0f4c4c] hover:bg-[#0a1c2c] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
              >
                {issuing && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Issue Certificate</span>
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Preview Modal */}
      <Modal
        open={Boolean(previewCert)}
        onClose={() => setPreviewCert(null)}
        title="Certificate Preview"
        subtitle={previewCert?.certId || ''}
        size="xl"
      >
        {previewCert && (
          <div className="space-y-5">
            <div className="rounded-xl border-4 border-[#0a1c2c] bg-[#f9fafb] p-6 sm:p-10 text-center space-y-4">
              <div className="border border-[#0f4c4c]/40 p-6 sm:p-8 space-y-3">
                <div className="text-xs font-bold tracking-[0.2em] text-[#0f4c4c]">
                  CORESUDO LABS
                </div>
                <h3 className="text-2xl sm:text-3xl font-serif font-bold text-[#0a1c2c]">
                  Certificate of Completion
                </h3>
                <p className="text-xs text-slate-500">This is proudly presented to</p>
                <div className="text-2xl font-serif font-bold text-[#0a1c2c] border-b border-slate-300 inline-block px-8 pb-1">
                  {previewCert.internName}
                </div>
                <p className="text-sm text-slate-600">
                  for successfully completing the remote project-based internship program in
                </p>
                <div className="text-lg font-bold text-[#0f4c4c]">{previewCert.track}</div>
                <div className="text-xs text-slate-500">
                  Duration: {formatDate(previewCert.startDate)} to {formatDate(previewCert.endDate)}
                  {previewCert.internId ? ` · Intern ID: ${previewCert.internId}` : ''}
                </div>

                <div className="pt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center text-xs">
                  <div className="space-y-1">
                    <div className="font-serif italic text-base text-[#0a1c2c]">Nasir Iqbal</div>
                    <div className="font-semibold text-slate-700 border-t border-slate-300 pt-1">
                      Nasir Iqbal, Founder, CoreSudo Labs
                    </div>
                  </div>
                  <div className="bg-slate-100 border border-slate-200 rounded-lg py-2 px-3">
                    <div className="text-[10px] font-bold text-slate-500 uppercase">
                      Certificate ID
                    </div>
                    <div className="font-mono font-bold text-[#0a1c2c]">{previewCert.certId}</div>
                  </div>
                  <div className="text-slate-500">
                    <div className="font-semibold text-slate-700">Verification URL</div>
                    <div className="break-all text-[11px]">
                      {`${VERIFY_BASE_URL}?id=${encodeURIComponent(previewCert.certId)}`}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => handleDownload(previewCert)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0a1c2c] hover:bg-[#0f4c4c] text-white text-sm font-semibold cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download PDF (with QR)</span>
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
