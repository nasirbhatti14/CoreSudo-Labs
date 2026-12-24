import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  collection,
  doc,
  getDocs,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  ExternalLink,
  MessageSquare,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Loader2,
} from 'lucide-react';
import { db } from '../../firebase';
import { useToast } from '../../contexts/ToastContext';
import { Modal } from '../../components/Modal';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState, LoadingState } from '../../components/States';
import { INTERNSHIP_TRACKS } from '../../utils/constants';
import { formatDate, isValidHttpsUrl } from '../../utils/security';

const STATUS_FILTERS = ['all', 'pending', 'needs_changes', 'approved'];

function toMillis(ts) {
  if (!ts) return 0;
  if (typeof ts.toMillis === 'function') return ts.toMillis();
  if (typeof ts.toDate === 'function') return ts.toDate().getTime();
  const d = new Date(ts);
  return Number.isNaN(d.getTime()) ? 0 : d.getTime();
}

export function AdminSubmissionsPage() {
  const toast = useToast();
  const [submissions, setSubmissions] = useState([]);
  const [tasksById, setTasksById] = useState({});
  const [usersById, setUsersById] = useState({});
  const [loading, setLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState('all');
  const [trackFilter, setTrackFilter] = useState('all');

  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [subsSnap, tasksSnap, usersSnap] = await Promise.all([
        getDocs(collection(db, 'submissions')),
        getDocs(collection(db, 'tasks')),
        getDocs(collection(db, 'users')),
      ]);

      const tMap = {};
      tasksSnap.docs.forEach((d) => {
        tMap[d.id] = { id: d.id, ...d.data() };
      });
      const uMap = {};
      usersSnap.docs.forEach((d) => {
        uMap[d.id] = { id: d.id, ...d.data() };
      });

      const subs = subsSnap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => toMillis(b.updatedAt || b.createdAt) - toMillis(a.updatedAt || a.createdAt));

      setTasksById(tMap);
      setUsersById(uMap);
      setSubmissions(subs);
    } catch (err) {
      toast.error(err?.message || 'Failed to load submissions.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filtered = useMemo(() => {
    return submissions.filter((s) => {
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      if (trackFilter !== 'all' && s.track !== trackFilter) return false;
      return true;
    });
  }, [submissions, statusFilter, trackFilter]);

  const openReview = (sub) => {
    setSelected(sub);
    setFeedback(sub.feedback || '');
  };

  const submitReview = async (nextStatus) => {
    if (!selected) return;
    if (nextStatus === 'needs_changes' && !feedback.trim()) {
      toast.error('Please add brief feedback explaining what changes are needed.');
      return;
    }

    setSaving(true);
    try {
      await updateDoc(doc(db, 'submissions', selected.id), {
        status: nextStatus,
        feedback: feedback.trim(),
        reviewedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubmissions((prev) =>
        prev.map((s) =>
          s.id === selected.id
            ? { ...s, status: nextStatus, feedback: feedback.trim(), reviewedAt: new Date() }
            : s
        )
      );
      toast.success(
        nextStatus === 'approved'
          ? 'Submission approved.'
          : 'Submission marked as needs changes.'
      );
      setSelected(null);
    } catch (err) {
      toast.error(err?.message || 'Failed to save review.');
    } finally {
      setSaving(false);
    }
  };

  const isResubmitted = (sub) =>
    sub.status === 'needs_changes' &&
    sub.updatedAt &&
    sub.reviewedAt &&
    toMillis(sub.updatedAt) > toMillis(sub.reviewedAt);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0a1c2c] tracking-tight">Submissions</h1>
          <p className="text-sm text-slate-500 mt-1">
            Review submitted project links, leave mentor feedback, and approve completed work.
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
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#0a1c2c] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st === 'needs_changes' ? 'Needs Changes' : st.charAt(0).toUpperCase() + st.slice(1)}
            </button>
          ))}
        </div>

        <select
          value={trackFilter}
          onChange={(e) => setTrackFilter(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0f4c4c]/30"
          aria-label="Filter by track"
        >
          <option value="all">All tracks</option>
          {INTERNSHIP_TRACKS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingState label="Loading submissions..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No submissions match this filter"
          description="When interns submit project links, they will appear here for review."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Intern</th>
                  <th className="px-5 py-3.5">Task</th>
                  <th className="px-5 py-3.5">Links</th>
                  <th className="px-5 py-3.5">Updated</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((sub) => {
                  const intern = usersById[sub.internUid];
                  const task = tasksById[sub.taskId];
                  const resubmitted = isResubmitted(sub);
                  return (
                    <tr key={sub.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-4">
                        <div className="font-semibold text-[#0a1c2c]">
                          {intern?.fullName || sub.internName || 'Intern'}
                        </div>
                        <div className="text-xs text-slate-500">
                          {intern?.internId || sub.track}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-medium text-slate-800">
                          {task?.title || sub.taskTitle || 'Task'}
                        </div>
                        <div className="text-xs text-slate-500">{sub.track}</div>
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {Array.isArray(sub.links) ? `${sub.links.length} link(s)` : '0 links'}
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500 whitespace-nowrap">
                        {formatDate(sub.updatedAt || sub.createdAt)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <StatusBadge status={sub.status} />
                          {resubmitted && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-800 border border-sky-200">
                              Resubmitted
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => openReview(sub)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0a1c2c] hover:bg-[#0f4c4c] text-white text-xs font-semibold cursor-pointer"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Review</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Review Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Review Submission"
        subtitle={
          selected
            ? `${usersById[selected.internUid]?.fullName || 'Intern'} · ${
                tasksById[selected.taskId]?.title || 'Task'
              }`
            : ''
        }
        size="lg"
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center gap-2">
              <StatusBadge status={selected.status} />
              {isResubmitted(selected) && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-50 text-sky-800 border border-sky-200">
                  Resubmitted — awaiting re-review
                </span>
              )}
            </div>

            <div>
              <div className="text-xs font-semibold uppercase text-slate-500 mb-2">
                Submitted Project Links
              </div>
              <div className="space-y-2">
                {(Array.isArray(selected.links) ? selected.links : []).map((link, idx) => {
                  const safe = isValidHttpsUrl(link);
                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                    >
                      {safe ? (
                        <a
                          href={link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#0f4c4c] hover:underline font-medium break-all flex items-center gap-1.5"
                        >
                          <ExternalLink className="w-4 h-4 shrink-0" />
                          <span>{link}</span>
                        </a>
                      ) : (
                        <span className="text-rose-700 text-xs">
                          Blocked invalid URL: {String(link)}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold uppercase text-slate-500 mb-1.5">
                Intern Note
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700 whitespace-pre-wrap">
                {selected.note || 'No note provided.'}
              </div>
            </div>

            <div>
              <label
                htmlFor="mentor-feedback"
                className="block text-xs font-semibold uppercase text-slate-500 mb-1.5"
              >
                Mentor Feedback
              </label>
              <textarea
                id="mentor-feedback"
                rows={4}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Share clear feedback, praise, or exact items the intern should improve..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c4c]/30"
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                disabled={saving}
                onClick={() => submitReview('needs_changes')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-50 hover:bg-orange-100 border border-orange-200 text-orange-800 text-sm font-semibold cursor-pointer"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <AlertTriangle className="w-4 h-4" />
                )}
                <span>Request Changes</span>
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => submitReview('approved')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0f4c4c] hover:bg-[#0a1c2c] text-white text-sm font-semibold cursor-pointer"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                <span>Approve Submission</span>
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
