import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { sendPasswordResetEmail } from 'firebase/auth';
import {
  Search,
  KeyRound,
  UserX,
  UserCheck,
  DollarSign,
  CheckCircle2,
  RefreshCw,
  Loader2,
} from 'lucide-react';
import { auth, db } from '../../firebase';
import { useToast } from '../../contexts/ToastContext';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState, LoadingState } from '../../components/States';
import { INTERNSHIP_TRACKS } from '../../utils/constants';
import { formatDate, getFriendlyAuthError } from '../../utils/security';

export function AdminInternsPage() {
  const toast = useToast();
  const [interns, setInterns] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [trackFilter, setTrackFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [busyKey, setBusyKey] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [usersSnap, tasksSnap, subsSnap] = await Promise.all([
        getDocs(query(collection(db, 'users'), where('role', '==', 'intern'))),
        getDocs(collection(db, 'tasks')),
        getDocs(collection(db, 'submissions')),
      ]);
      const usersData = usersSnap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => String(b.internId || '').localeCompare(String(a.internId || '')));
      setInterns(usersData);
      setTasks(tasksSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setSubmissions(subsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (err) {
      toast.error(err?.message || 'Failed to load interns.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const progressByIntern = useMemo(() => {
    const reqTasksByTrack = {};
    tasks.forEach((t) => {
      if (t.required !== false) {
        if (!reqTasksByTrack[t.track]) reqTasksByTrack[t.track] = new Set();
        reqTasksByTrack[t.track].add(t.id);
      }
    });

    const approvedByIntern = {};
    submissions.forEach((s) => {
      if (s.status === 'approved') {
        if (!approvedByIntern[s.internUid]) approvedByIntern[s.internUid] = new Set();
        approvedByIntern[s.internUid].add(s.taskId);
      }
    });

    const map = {};
    interns.forEach((intern) => {
      const requiredIds = reqTasksByTrack[intern.track] || new Set();
      const total = requiredIds.size;
      const internApproved = approvedByIntern[intern.id] || new Set();
      let done = 0;
      requiredIds.forEach((tid) => {
        if (internApproved.has(tid)) done += 1;
      });
      map[intern.id] = {
        done,
        total,
        pct: total > 0 ? Math.round((done / total) * 100) : 0,
      };
    });
    return map;
  }, [interns, tasks, submissions]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return interns.filter((i) => {
      if (trackFilter !== 'all' && i.track !== trackFilter) return false;
      if (!q) return true;
      return (
        String(i.fullName || '').toLowerCase().includes(q) ||
        String(i.email || '').toLowerCase().includes(q) ||
        String(i.internId || '').toLowerCase().includes(q) ||
        String(i.track || '').toLowerCase().includes(q)
      );
    });
  }, [interns, trackFilter, searchTerm]);

  const updateInternField = async (intern, field, value, successMsg) => {
    const key = `${intern.id}-${field}`;
    setBusyKey(key);
    try {
      await updateDoc(doc(db, 'users', intern.id), {
        [field]: value,
        updatedAt: serverTimestamp(),
      });
      setInterns((prev) =>
        prev.map((i) => (i.id === intern.id ? { ...i, [field]: value } : i))
      );
      toast.success(successMsg);
    } catch (err) {
      toast.error(err?.message || 'Could not update intern record.');
    } finally {
      setBusyKey('');
    }
  };

  const handlePasswordReset = async (intern) => {
    const key = `${intern.id}-reset`;
    setBusyKey(key);
    try {
      await sendPasswordResetEmail(auth, intern.email);
      toast.success(`Password reset email sent to ${intern.email}.`);
    } catch (err) {
      toast.error(getFriendlyAuthError(err));
    } finally {
      setBusyKey('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0a1c2c] tracking-tight">Interns</h1>
          <p className="text-sm text-slate-500 mt-1">
            Monitor task progress, manage fee and completion status, and control account access.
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

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200">
        <div className="flex items-center gap-2">
          <label htmlFor="intern-track-filter" className="text-xs font-semibold text-slate-500">
            Track:
          </label>
          <select
            id="intern-track-filter"
            value={trackFilter}
            onChange={(e) => setTrackFilter(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0f4c4c]/30"
          >
            <option value="all">All tracks ({interns.length})</option>
            {INTERNSHIP_TRACKS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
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
            placeholder="Search name, email, or ID..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c4c]/30 focus:border-[#0f4c4c]"
          />
        </div>
      </div>

      {loading ? (
        <LoadingState label="Loading interns..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No interns found"
          description="Approve an application to create your first intern account."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Intern</th>
                  <th className="px-5 py-3.5">Track & Start</th>
                  <th className="px-5 py-3.5 min-w-[170px]">Required Progress</th>
                  <th className="px-5 py-3.5">Status Flags</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((intern) => {
                  const prog = progressByIntern[intern.id] || { done: 0, total: 0, pct: 0 };
                  const isActive = intern.status === 'active';
                  return (
                    <tr key={intern.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-4">
                        <div className="font-semibold text-[#0a1c2c]">{intern.fullName}</div>
                        <div className="text-xs text-slate-500">{intern.email}</div>
                        <div className="text-[11px] font-mono text-[#0f4c4c] mt-0.5">
                          {intern.internId || '—'}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="text-slate-800 font-medium">{intern.track}</div>
                        <div className="text-xs text-slate-500">
                          Started {formatDate(intern.startDate)}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-semibold text-slate-700">
                            {prog.done}/{prog.total} approved
                          </span>
                          <span className="text-slate-500">{prog.pct}%</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#0f4c4c] transition-all"
                            style={{ width: `${prog.pct}%` }}
                          />
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          <StatusBadge status={isActive ? 'active' : 'inactive'} />
                          <StatusBadge status={intern.feePaid ? 'paid' : 'unpaid'} />
                          <StatusBadge status={intern.completed ? 'completed' : 'in_progress'} />
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={busyKey === `${intern.id}-feePaid`}
                            onClick={() =>
                              updateInternField(
                                intern,
                                'feePaid',
                                !intern.feePaid,
                                `${intern.fullName} marked as fee ${!intern.feePaid ? 'paid' : 'unpaid'}.`
                              )
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-medium text-slate-700 cursor-pointer"
                            title={intern.feePaid ? 'Mark Fee Unpaid' : 'Mark Fee Paid'}
                          >
                            <DollarSign className="w-3.5 h-3.5" />
                            <span>{intern.feePaid ? 'Unmark Fee' : 'Mark Fee Paid'}</span>
                          </button>

                          <button
                            type="button"
                            disabled={busyKey === `${intern.id}-completed`}
                            onClick={() =>
                              updateInternField(
                                intern,
                                'completed',
                                !intern.completed,
                                `${intern.fullName} marked as ${!intern.completed ? 'completed' : 'in progress'}.`
                              )
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 text-xs font-semibold text-sky-800 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{intern.completed ? 'Undo Complete' : 'Mark Completed'}</span>
                          </button>

                          <button
                            type="button"
                            disabled={busyKey === `${intern.id}-reset`}
                            onClick={() => handlePasswordReset(intern)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-medium text-slate-700 cursor-pointer"
                            title="Send password reset email"
                          >
                            {busyKey === `${intern.id}-reset` ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <KeyRound className="w-3.5 h-3.5" />
                            )}
                            <span>Reset Password</span>
                          </button>

                          <button
                            type="button"
                            disabled={busyKey === `${intern.id}-status`}
                            onClick={() =>
                              updateInternField(
                                intern,
                                'status',
                                isActive ? 'inactive' : 'active',
                                `${intern.fullName} account ${isActive ? 'deactivated' : 'reactivated'}.`
                              )
                            }
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                              isActive
                                ? 'border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700'
                                : 'border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            {isActive ? (
                              <>
                                <UserX className="w-3.5 h-3.5" />
                                <span>Deactivate</span>
                              </>
                            ) : (
                              <>
                                <UserCheck className="w-3.5 h-3.5" />
                                <span>Reactivate</span>
                              </>
                            )}
                          </button>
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
    </div>
  );
}
