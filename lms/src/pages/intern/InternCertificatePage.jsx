import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import {
  Award,
  CheckCircle2,
  Circle,
  Download,
  ExternalLink,
  Lock,
  Loader2,
} from 'lucide-react';
import { db } from '../../firebase';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { LoadingState } from '../../components/States';
import { VERIFY_BASE_URL } from '../../utils/constants';
import { downloadCertificatePdf } from '../../utils/certificatePdf';
import { formatDate } from '../../utils/security';

export function InternCertificatePage() {
  const { user, profile } = useAuth();
  const toast = useToast();

  const [tasks, setTasks] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  const loadData = useCallback(async () => {
    if (!user || !profile?.track) return;
    setLoading(true);
    try {
      // Single getDoc by profile.certificateId obeys `allow list: if isAdmin()` rule
      const certPromise = profile.certificateId
        ? getDoc(doc(db, 'certificates', profile.certificateId))
        : Promise.resolve(null);

      const [tasksSnap, subsSnap, certSnap] = await Promise.all([
        getDocs(query(collection(db, 'tasks'), where('track', '==', profile.track))),
        getDocs(query(collection(db, 'submissions'), where('internUid', '==', user.uid))),
        certPromise,
      ]);

      setTasks(tasksSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setSubmissions(subsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));

      if (certSnap && certSnap.exists()) {
        setCertificate({ id: certSnap.id, ...certSnap.data() });
      } else {
        setCertificate(null);
      }
    } catch (err) {
      toast.error(err?.message || 'Failed to load certificate status.');
    } finally {
      setLoading(false);
    }
  }, [user, profile?.track, profile?.certificateId, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const checklist = useMemo(() => {
    const reqTasks = tasks.filter((t) => t.required !== false);
    const approvedIds = new Set(
      submissions.filter((s) => s.status === 'approved').map((s) => s.taskId)
    );
    const doneReq = reqTasks.filter((t) => approvedIds.has(t.id)).length;
    const totalReq = reqTasks.length;
    return {
      doneReq,
      totalReq,
      allTasksApproved: totalReq > 0 && doneReq >= totalReq,
      feePaid: Boolean(profile?.feePaid),
      completed: Boolean(profile?.completed),
    };
  }, [tasks, submissions, profile]);

  const handleDownload = async () => {
    if (!certificate) return;
    setDownloading(true);
    try {
      await downloadCertificatePdf(certificate);
      toast.success('Certificate PDF downloaded!');
    } catch {
      toast.error('Failed to generate certificate PDF.');
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return <LoadingState label="Checking certificate status..." />;
  }

  const CheckItem = ({ done, title, detail }) => (
    <div
      className={`flex items-start gap-3 p-4 rounded-xl border ${
        done ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200'
      }`}
    >
      {done ? (
        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
      ) : (
        <Circle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
      )}
      <div>
        <div className={`text-sm font-semibold ${done ? 'text-emerald-900' : 'text-slate-800'}`}>
          {title}
        </div>
        <div className="text-xs text-slate-600 mt-0.5">{detail}</div>
      </div>
    </div>
  );

  if (!certificate) {
    return (
      <div className="space-y-6 max-w-3xl">
        <div>
          <h1 className="text-2xl font-bold text-[#0a1c2c] tracking-tight">My Certificate</h1>
          <p className="text-sm text-slate-500 mt-1">
            Your verifiable PDF certificate unlocks once all requirements below are complete and
            issued by CoreSudo Labs.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0a1c2c]">Certificate Locked</h2>
              <p className="text-xs text-slate-500">
                Complete the checklist below to become eligible for certificate issuance.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <CheckItem
              done={checklist.allTasksApproved}
              title="All required tasks approved"
              detail={`${checklist.doneReq} of ${checklist.totalReq} required task(s) approved by your mentor.`}
            />
            <CheckItem
              done={checklist.feePaid}
              title="Certificate fee verified"
              detail={
                checklist.feePaid
                  ? 'Verified by CoreSudo Labs admin.'
                  : 'Pending verification by CoreSudo Labs.'
              }
            />
            <CheckItem
              done={checklist.completed}
              title="Internship marked completed"
              detail={
                checklist.completed
                  ? 'Program sign-off complete. Awaiting certificate issuance.'
                  : 'Final admin sign-off pending.'
              }
            />
          </div>

          {!checklist.allTasksApproved && (
            <Link
              to="/tasks"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0a1c2c] hover:bg-[#0f4c4c] text-white text-sm font-semibold"
            >
              <span>Continue My Tasks</span>
            </Link>
          )}
        </div>
      </div>
    );
  }

  const verifyUrl = `${VERIFY_BASE_URL}?id=${encodeURIComponent(certificate.certId)}`;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0a1c2c] tracking-tight">My Certificate</h1>
          <p className="text-sm text-slate-500 mt-1">
            Congratulations on completing your CoreSudo Labs internship!
          </p>
        </div>
        <button
          type="button"
          disabled={downloading}
          onClick={handleDownload}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0a1c2c] hover:bg-[#0f4c4c] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
        >
          {downloading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          <span>Download PDF</span>
        </button>
      </div>

      {/* Styled Certificate Preview Card */}
      <div className="rounded-2xl border-4 border-[#0a1c2c] bg-[#f9fafb] p-5 sm:p-8 shadow-sm">
        <div className="border border-[#0f4c4c]/40 p-6 sm:p-10 text-center space-y-4">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-teal-50 border border-teal-200 text-[#0f4c4c]">
            <Award className="w-6 h-6" />
          </div>
          <div className="text-xs font-bold tracking-[0.2em] text-[#0f4c4c]">CORESUDO LABS</div>
          <h2 className="text-2xl sm:text-4xl font-serif font-bold text-[#0a1c2c]">
            Certificate of Completion
          </h2>
          <p className="text-sm text-slate-500">This is proudly presented to</p>
          <div className="text-2xl sm:text-3xl font-serif font-bold text-[#0a1c2c] border-b border-slate-300 inline-block px-8 pb-1">
            {certificate.internName}
          </div>
          <p className="text-sm text-slate-600 max-w-xl mx-auto">
            for successfully completing the remote project-based internship program in
          </p>
          <div className="text-xl font-bold text-[#0f4c4c]">{certificate.track}</div>
          <div className="text-xs text-slate-500">
            Duration: {formatDate(certificate.startDate)} to {formatDate(certificate.endDate)}
            {certificate.internId ? ` · Intern ID: ${certificate.internId}` : ''}
          </div>

          <div className="pt-6 grid grid-cols-1 sm:grid-cols-3 gap-5 items-center text-xs border-t border-slate-200 mt-6">
            <div>
              <div className="font-serif italic text-lg text-[#0a1c2c]">Nasir Iqbal</div>
              <div className="font-semibold text-slate-700 border-t border-slate-300 pt-1">
                Nasir Iqbal, Founder, CoreSudo Labs
              </div>
              <div className="text-slate-400 mt-0.5">
                Issued {formatDate(certificate.issuedAt)}
              </div>
            </div>

            <div className="bg-slate-100 border border-slate-200 rounded-xl py-3 px-4">
              <div className="text-[10px] font-bold uppercase text-slate-500">Certificate ID</div>
              <div className="font-mono font-bold text-sm text-[#0a1c2c] mt-0.5">
                {certificate.certId}
              </div>
            </div>

            <div className="space-y-1">
              <div className="font-semibold text-slate-700">Public Verification</div>
              <a
                href={verifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#0f4c4c] font-semibold hover:underline"
              >
                <span>Verify online</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <div className="text-[11px] text-slate-400">
                QR code included in the downloaded PDF
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
