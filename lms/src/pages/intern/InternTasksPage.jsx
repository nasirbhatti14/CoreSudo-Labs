import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { Calendar, ArrowRight, CheckSquare } from 'lucide-react';
import { db } from '../../firebase';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState, LoadingState } from '../../components/States';
import { formatDate } from '../../utils/security';

export function InternTasksPage() {
  const { user, profile } = useAuth();
  const toast = useToast();
  const [tasks, setTasks] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!user || !profile?.track) return;
    setLoading(true);
    try {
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
      toast.error(err?.message || 'Failed to load your tasks.');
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0a1c2c] tracking-tight">My Tasks</h1>
        <p className="text-sm text-slate-500 mt-1">
          Showing tasks assigned to the <strong>{profile?.track}</strong> track.
        </p>
      </div>

      {loading ? (
        <LoadingState label="Loading tasks..." />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks assigned yet"
          description="Your mentor will publish tasks for your track soon. Check back shortly."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tasks.map((task) => {
            const sub = subsByTask[task.id];
            const status = sub ? sub.status : 'not_submitted';
            return (
              <Link
                key={task.id}
                to={`/tasks/${task.id}`}
                className="group bg-white rounded-2xl border border-slate-200 hover:border-[#0f4c4c]/50 p-5 flex flex-col justify-between gap-4 transition-colors shadow-xs"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#0a1c2c] text-white text-xs font-bold">
                        {task.order}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                          task.required !== false
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {task.required !== false ? 'Required' : 'Optional'}
                      </span>
                    </div>
                    <StatusBadge status={status} />
                  </div>

                  <h2 className="text-base font-bold text-[#0a1c2c] group-hover:text-[#0f4c4c] transition-colors">
                    {task.title}
                  </h2>
                  <p className="text-sm text-slate-600 line-clamp-2">
                    {task.description || 'Open task details to view instructions and submit links.'}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-slate-500">
                    <Calendar className="w-3.5 h-3.5" />
                    {task.deadline ? `Due ${formatDate(task.deadline)}` : 'No deadline'}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#0f4c4c]">
                    <span>{sub ? 'View / Update' : 'Open Task'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
