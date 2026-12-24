import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs, query, where } from 'firebase/firestore';
import {
  CheckSquare,
  Calendar,
  MessageSquare,
  Award,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { db } from '../../firebase';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { StatusBadge } from '../../components/StatusBadge';
import { LoadingState } from '../../components/States';
import { formatDate } from '../../utils/security';

function toMillis(ts) {
  if (!ts) return 0;
  if (typeof ts.toMillis === 'function') return ts.toMillis();
  if (typeof ts.toDate === 'function') return ts.toDate().getTime();
  const d = new Date(ts);
  return Number.isNaN(d.getTime()) ? 0 : d.getTime();
}

export function InternDashboardPage() {
  const { user, profile } = useAuth();
  const toast = useToast();
  const [tasks, setTasks] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!user || !profile?.track) return;
    setLoading(true);
    try {
      // Filtered queries match Firestore security rules strictly
      const [tasksSnap, subsSnap] = await Promise.all([
        getDocs(query(collection(db, 'tasks'), where('track', '==', profile.track))),
        getDocs(query(collection(db, 'submissions'), where('internUid', '==', user.uid))),
      ]);
      setTasks(
        tasksSnap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => Number(a.order || 0) - Number(b.order || 0))
      );
      setSubmissions(subsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (err) {
      toast.error(err?.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, [user, profile?.track, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const subsByTask = useMemo(() => {
    const map = {};
    submissions.forEach((s) => {
      map[s.taskId] = s;
    });
    return map;
  }, [submissions]);

  const stats = useMemo(() => {
    const requiredTasks = tasks.filter((t) => t.required !== false);
    const approvedRequired = requiredTasks.filter(
      (t) => subsByTask[t.id]?.status === 'approved'
    ).length;
    const totalRequired = requiredTasks.length;
    const pct = totalRequired > 0 ? Math.round((approvedRequired / totalRequired) * 100) : 0;

    const pendingReview = submissions.filter((s) => s.status === 'pending').length;
    const needsChanges = submissions.filter((s) => s.status === 'needs_changes').length;

    return { approvedRequired, totalRequired, pct, pendingReview, needsChanges };
  }, [tasks, submissions, subsByTask]);

  const upcomingTasks = useMemo(() => {
    return tasks
      .filter((t) => subsByTask[t.id]?.status !== 'approved')
      .slice(0, 4);
  }, [tasks, subsByTask]);

  const recentFeedback = useMemo(() => {
    return submissions
      .filter((s) => Boolean(s.feedback))
      .sort((a, b) => toMillis(b.reviewedAt || b.updatedAt) - toMillis(a.reviewedAt || a.updatedAt))
      .slice(0, 3);
  }, [submissions]);

  const taskTitleById = useMemo(() => {
    const map = {};
    tasks.forEach((t) => {
      map[t.id] = t.title;
    });
    return map;
  }, [tasks]);

  if (loading) {
    return <LoadingState label="Loading your dashboard..." />;
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-[#0a1c2c] via-[#0c2638] to-[#0f4c4c] text-white p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-teal-200 uppercase tracking-wider">
              <span>{profile?.track}</span>
              {profile?.internId && (
                <>
                  <span>·</span>
                  <span className="font-mono">{profile.internId}</span>
                </>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Welcome back, {profile?.fullName?.split(' ')[0] || 'Intern'}
            </h1>
            <p className="text-sm text-slate-300">
              Complete your required tasks, review mentor feedback, and track your path to
              certification.
            </p>
          </div>
          <Link
            to="/tasks"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#0a1c2c] hover:bg-teal-50 text-sm font-semibold transition-colors shrink-0"
          >
            <span>Open My Tasks</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Progress bar */}
        <div className="mt-6 pt-5 border-t border-white/15">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-semibold text-teal-100">Required Tasks Progress</span>
            <span className="font-bold text-white">
              {stats.approvedRequired} / {stats.totalRequired} approved ({stats.pct}%)
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-teal-300 transition-all duration-500"
              style={{ width: `${stats.pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Quick Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-[#0a1c2c]">{stats.pendingReview}</div>
            <div className="text-xs font-medium text-slate-500">Awaiting Review</div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-orange-50 text-orange-700 flex items-center justify-center shrink-0">
            <CheckSquare className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-[#0a1c2c]">{stats.needsChanges}</div>
            <div className="text-xs font-medium text-slate-500">Needs Changes</div>
          </div>
        </div>
        <Link
          to="/certificate"
          className="bg-white hover:border-[#0f4c4c]/40 transition-colors rounded-2xl border border-slate-200 p-5 flex items-center gap-4"
        >
          <div className="w-11 h-11 rounded-xl bg-teal-50 text-[#0f4c4c] flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-[#0a1c2c]">
              {profile?.certificateId ? 'Certificate Ready' : 'Certificate Locked'}
            </div>
            <div className="text-xs font-medium text-slate-500">
              {profile?.certificateId ? 'View & Download PDF' : 'Check remaining requirements'}
            </div>
          </div>
        </Link>
      </div>

      {/* Upcoming Tasks & Recent Feedback */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0a1c2c] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#0f4c4c]" />
              <span>Upcoming Tasks</span>
            </h2>
            <Link to="/tasks" className="text-xs font-semibold text-[#0f4c4c] hover:underline">
              View all
            </Link>
          </div>

          {upcomingTasks.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              {tasks.length === 0
                ? 'No tasks have been published for your track yet.'
                : 'Great work! All assigned tasks are approved.'}
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {upcomingTasks.map((task) => {
                const sub = subsByTask[task.id];
                return (
                  <Link
                    key={task.id}
                    to={`/tasks/${task.id}`}
                    className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#0a1c2c] truncate">
                        {task.order}. {task.title}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {task.deadline ? `Due ${formatDate(task.deadline)}` : 'No deadline set'}
                        {task.required === false ? ' · Optional' : ''}
                      </div>
                    </div>
                    <StatusBadge status={sub ? sub.status : 'not_submitted'} />
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="text-base font-bold text-[#0a1c2c] flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-[#0f4c4c]" />
            <span>Recent Feedback</span>
          </h2>

          {recentFeedback.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              Mentor feedback will appear here after your submitted tasks are reviewed.
            </p>
          ) : (
            <div className="space-y-3">
              {recentFeedback.map((sub) => (
                <Link
                  key={sub.id}
                  to={`/tasks/${sub.taskId}`}
                  className="block p-4 rounded-xl bg-slate-50 hover:bg-teal-50/40 border border-slate-200 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-sm font-semibold text-[#0a1c2c] truncate">
                      {taskTitleById[sub.taskId] || sub.taskTitle || 'Task'}
                    </span>
                    <StatusBadge status={sub.status} />
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-2">{sub.feedback}</p>
                  {sub.reviewedAt && (
                    <div className="text-[11px] text-slate-400 mt-1.5">
                      Reviewed {formatDate(sub.reviewedAt)}
                    </div>
                  )}
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
