import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  Plus,
  X,
  Send,
  MessageSquare,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Clock,
} from 'lucide-react';
import { db } from '../../firebase';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState, LoadingState } from '../../components/States';
import { formatDate, isValidHttpsUrl } from '../../utils/security';

function toMillis(ts) {
  if (!ts) return 0;
  if (typeof ts.toMillis === 'function') return ts.toMillis();
  if (typeof ts.toDate === 'function') return ts.toDate().getTime();
  const d = new Date(ts);
  return Number.isNaN(d.getTime()) ? 0 : d.getTime();
}

export function InternTaskDetailPage() {
  const { id: taskId } = useParams();
  const { user, profile } = useAuth();
  const toast = useToast();

  const [task, setTask] = useState(null);
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [links, setLinks] = useState(['']);
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    if (!user || !taskId) return;
    setLoading(true);
    setNotFound(false);
    try {
      const taskSnap = await getDoc(doc(db, 'tasks', taskId));
      if (!taskSnap.exists() || taskSnap.data().track !== profile?.track) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      setTask({ id: taskSnap.id, ...taskSnap.data() });

      const subSnap = await getDocs(
        query(
          collection(db, 'submissions'),
          where('internUid', '==', user.uid),
          where('taskId', '==', taskId)
        )
      );

      if (!subSnap.empty) {
        const subData = { id: subSnap.docs[0].id, ...subSnap.docs[0].data() };
        setSubmission(subData);
        setLinks(
          Array.isArray(subData.links) && subData.links.length > 0 ? subData.links : ['']
        );
        setNote(subData.note || '');
      } else {
        setSubmission(null);
        setLinks(['']);
        setNote('');
      }
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, [user, taskId, profile?.track]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleLinkChange = (idx, value) => {
    setLinks((prev) => prev.map((l, i) => (i === idx ? value : l)));
  };

  const addLinkField = () => {
    if (links.length >= 10) {
      toast.info('You can submit up to 10 links per task.');
      return;
    }
    setLinks((prev) => [...prev, '']);
  };

  const removeLinkField = (idx) => {
    setLinks((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const cleanedLinks = links.map((l) => l.trim()).filter(Boolean);
    if (cleanedLinks.length === 0) {
      setFormError('Please provide at least one project URL starting with https://.');
      return;
    }

    for (const url of cleanedLinks) {
      if (!isValidHttpsUrl(url)) {
        setFormError(
          `Invalid URL: "${url}". All submitted links must start with https:// and be valid URLs.`
        );
        return;
      }
    }

    if (note.length > 2000) {
      setFormError('Note must be 2,000 characters or fewer.');
      return;
    }

    setSubmitting(true);
    try {
      if (!submission) {
        // Initial create — matches Firestore rule (no feedback / reviewedAt fields)
        await addDoc(collection(db, 'submissions'), {
          internUid: user.uid,
          internName: profile?.fullName || '',
          track: profile?.track || '',
          taskId: task.id,
          taskTitle: task.title || '',
          links: cleanedLinks,
          note: note.trim(),
          status: 'pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        toast.success('Submission sent for mentor review!');
      } else if (submission.status === 'needs_changes') {
        // Resubmit — STRICTLY updates ONLY links, note, and updatedAt per Firestore rules
        await updateDoc(doc(db, 'submissions', submission.id), {
          links: cleanedLinks,
          note: note.trim(),
          updatedAt: serverTimestamp(),
        });
        toast.success('Updated links resubmitted for mentor review!');
      }
      await loadData();
    } catch (err) {
      setFormError(err?.message || 'Failed to save submission.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingState label="Loading task details..." />;
  }

  if (notFound || !task) {
    return (
      <div className="space-y-4">
        <Link
          to="/tasks"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0f4c4c] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to My Tasks
        </Link>
        <EmptyState
          title="Task not found"
          description="This task may have been removed or belongs to a different internship track."
        />
      </div>
    );
  }

  const canSubmit = !submission || submission.status === 'needs_changes';
  const isResubmitted =
    submission &&
    submission.status === 'needs_changes' &&
    submission.updatedAt &&
    submission.reviewedAt &&
    toMillis(submission.updatedAt) > toMillis(submission.reviewedAt);

  return (
    <div className="space-y-6 max-w-4xl">
      <Link
        to="/tasks"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0f4c4c] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to My Tasks</span>
      </Link>

      {/* Task Details Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 space-y-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#0a1c2c] text-white text-sm font-bold">
              {task.order}
            </span>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-[#0f4c4c] border border-teal-200">
              {task.track}
            </span>
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                task.required !== false
                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                  : 'bg-slate-100 text-slate-600 border-slate-200'
              }`}
            >
              {task.required !== false ? 'Required' : 'Optional'}
            </span>
          </div>
          <StatusBadge status={submission ? submission.status : 'not_submitted'} />
        </div>

        <h1 className="text-2xl font-bold text-[#0a1c2c] tracking-tight">{task.title}</h1>

        {task.deadline && (
          <div className="inline-flex items-center gap-1.5 text-sm text-slate-600">
            <Calendar className="w-4 h-4 text-[#0f4c4c]" />
            <span>Deadline: {formatDate(task.deadline)}</span>
          </div>
        )}

        <div className="prose-sm text-slate-700 leading-relaxed whitespace-pre-wrap border-t border-slate-100 pt-4">
          {task.description || 'No detailed instructions provided.'}
        </div>

        {Array.isArray(task.resources) && task.resources.length > 0 && (
          <div className="border-t border-slate-100 pt-4 space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Helpful Resources
            </h2>
            <div className="flex flex-wrap gap-2">
              {task.resources.map((res, idx) => {
                const url = typeof res === 'string' ? res : res.url;
                const label = typeof res === 'string' ? res : res.label || res.url;
                if (!isValidHttpsUrl(url)) return null;
                return (
                  <a
                    key={idx}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0f4c4c] bg-teal-50/70 hover:bg-teal-100 border border-teal-200 px-3 py-1.5 rounded-lg"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </a>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Mentor Feedback Banner */}
      {submission?.feedback && (
        <div
          className={`rounded-2xl border p-5 flex items-start gap-3 ${
            submission.status === 'approved'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-orange-50 border-orange-200 text-orange-900'
          }`}
        >
          <MessageSquare className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="text-sm font-bold">
              Mentor Feedback
              {submission.reviewedAt && (
                <span className="font-normal text-xs ml-2 opacity-80">
                  ({formatDate(submission.reviewedAt)})
                </span>
              )}
            </div>
            <p className="text-sm whitespace-pre-wrap">{submission.feedback}</p>
          </div>
        </div>
      )}

      {/* Submission Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 space-y-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#0a1c2c]">Your Submission</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Submit HTTPS links only (e.g., GitHub repository, live demo, Google Drive folder, or
              Figma link). File uploads are disabled.
            </p>
          </div>
          {isResubmitted && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-800 border border-sky-200">
              <Clock className="w-3.5 h-3.5" />
              Resubmitted — awaiting review
            </span>
          )}
        </div>

        {canSubmit ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{formError}</span>
              </div>
            )}

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">
                  Project Links (https:// required)
                </span>
                <button
                  type="button"
                  onClick={addLinkField}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0f4c4c] hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add another link
                </button>
              </div>
              {links.map((url, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="url"
                    required={idx === 0}
                    value={url}
                    onChange={(e) => handleLinkChange(idx, e.target.value)}
                    placeholder="https://github.com/username/project"
                    className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c4c]/30 focus:border-[#0f4c4c]"
                  />
                  {links.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeLinkField(idx)}
                      className="p-2 text-slate-400 hover:text-rose-600 cursor-pointer"
                      aria-label="Remove link"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div>
              <label
                htmlFor="submission-note"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Optional note for your mentor
              </label>
              <textarea
                id="submission-note"
                rows={3}
                maxLength={2000}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Briefly describe what you built or any challenges you solved..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c4c]/30"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0a1c2c] hover:bg-[#0f4c4c] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              <span>
                {submission ? 'Resubmit Updated Work' : 'Submit Task'}
              </span>
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <div
              className={`flex items-center gap-2 text-sm font-semibold p-3.5 rounded-xl border ${
                submission.status === 'approved'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}
            >
              {submission.status === 'approved' ? (
                <>
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>This task has been approved by your mentor. Great work!</span>
                </>
              ) : (
                <>
                  <Clock className="w-4 h-4 shrink-0" />
                  <span>Your submission is pending mentor review. Editing is locked until reviewed.</span>
                </>
              )}
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold uppercase text-slate-500">Submitted Links</div>
              {(Array.isArray(submission.links) ? submission.links : []).map((link, idx) =>
                isValidHttpsUrl(link) ? (
                  <a
                    key={idx}
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-[#0f4c4c] hover:underline break-all"
                  >
                    <ExternalLink className="w-4 h-4 shrink-0" />
                    <span>{link}</span>
                  </a>
                ) : null
              )}
            </div>

            {submission.note && (
              <div>
                <div className="text-xs font-semibold uppercase text-slate-500 mb-1">Your Note</div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700 whitespace-pre-wrap">
                  {submission.note}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
