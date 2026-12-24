import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  Calendar,
  Loader2,
  X,
} from 'lucide-react';
import { db } from '../../firebase';
import { useToast } from '../../contexts/ToastContext';
import { Modal } from '../../components/Modal';
import { EmptyState, LoadingState } from '../../components/States';
import { INTERNSHIP_TRACKS } from '../../utils/constants';
import { formatDate, isValidHttpsUrl } from '../../utils/security';

const emptyForm = {
  title: '',
  description: '',
  track: INTERNSHIP_TRACKS[0],
  order: 1,
  deadline: '',
  required: true,
  resources: [{ label: '', url: '' }],
};

export function AdminTasksPage() {
  const toast = useToast();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [trackFilter, setTrackFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, 'tasks'));
      const data = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => {
          const trackCmp = String(a.track || '').localeCompare(String(b.track || ''));
          if (trackCmp !== 0) return trackCmp;
          return Number(a.order || 0) - Number(b.order || 0);
        });
      setTasks(data);
    } catch (err) {
      toast.error(err?.message || 'Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const filtered = useMemo(() => {
    if (trackFilter === 'all') return tasks;
    return tasks.filter((t) => t.track === trackFilter);
  }, [tasks, trackFilter]);

  const openCreate = () => {
    const defaultTrack = trackFilter !== 'all' ? trackFilter : INTERNSHIP_TRACKS[0];
    const nextOrder =
      tasks.filter((t) => t.track === defaultTrack).reduce((max, t) => Math.max(max, Number(t.order || 0)), 0) + 1;
    setEditingId(null);
    setForm({
      ...emptyForm,
      track: defaultTrack,
      order: nextOrder,
      resources: [{ label: '', url: '' }],
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (task) => {
    setEditingId(task.id);
    setForm({
      title: task.title || '',
      description: task.description || '',
      track: task.track || INTERNSHIP_TRACKS[0],
      order: Number(task.order || 1),
      deadline: task.deadline || '',
      required: task.required !== false,
      resources:
        Array.isArray(task.resources) && task.resources.length > 0
          ? task.resources.map((r) =>
              typeof r === 'string'
                ? { label: '', url: r }
                : { label: r.label || '', url: r.url || '' }
            )
          : [{ label: '', url: '' }],
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleResourceChange = (idx, field, val) => {
    setForm((prev) => ({
      ...prev,
      resources: prev.resources.map((r, i) => (i === idx ? { ...r, [field]: val } : r)),
    }));
  };

  const addResourceRow = () => {
    setForm((prev) => ({
      ...prev,
      resources: [...prev.resources, { label: '', url: '' }],
    }));
  };

  const removeResourceRow = (idx) => {
    setForm((prev) => ({
      ...prev,
      resources: prev.resources.filter((_, i) => i !== idx),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!form.title.trim()) {
      setFormError('Task title is required.');
      return;
    }

    const cleanedResources = [];
    for (const r of form.resources) {
      const url = r.url.trim();
      const label = r.label.trim();
      if (!url && !label) continue;
      if (!isValidHttpsUrl(url)) {
        setFormError(`Resource URL "${url || '(empty)'}" must start with https:// and be valid.`);
        return;
      }
      cleanedResources.push({ label: label || url, url });
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      track: form.track,
      order: Number(form.order) || 1,
      deadline: form.deadline || '',
      required: Boolean(form.required),
      resources: cleanedResources,
      updatedAt: serverTimestamp(),
    };

    setSaving(true);
    try {
      if (editingId) {
        await updateDoc(doc(db, 'tasks', editingId), payload);
        toast.success('Task updated.');
      } else {
        await addDoc(collection(db, 'tasks'), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        toast.success('Task created.');
      }
      setModalOpen(false);
      await loadTasks();
    } catch (err) {
      setFormError(err?.message || 'Failed to save task.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteDoc(doc(db, 'tasks', deleteTarget.id));
      setTasks((prev) => prev.filter((t) => t.id !== deleteTarget.id));
      toast.success('Task deleted.');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err?.message || 'Failed to delete task.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0a1c2c] tracking-tight">Tasks</h1>
          <p className="text-sm text-slate-500 mt-1">
            Create and manage track-specific internship tasks, deadlines, and HTTPS resource links.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0a1c2c] hover:bg-[#0f4c4c] text-white text-sm font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create Task</span>
        </button>
      </div>

      {/* Track filter */}
      <div className="flex flex-wrap gap-2 bg-white p-4 rounded-2xl border border-slate-200">
        <button
          type="button"
          onClick={() => setTrackFilter('all')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
            trackFilter === 'all'
              ? 'bg-[#0a1c2c] text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          All tracks ({tasks.length})
        </button>
        {INTERNSHIP_TRACKS.map((track) => {
          const count = tasks.filter((t) => t.track === track).length;
          return (
            <button
              key={track}
              type="button"
              onClick={() => setTrackFilter(track)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                trackFilter === track
                  ? 'bg-[#0f4c4c] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {track} ({count})
            </button>
          );
        })}
      </div>

      {loading ? (
        <LoadingState label="Loading tasks..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No tasks in this view"
          description="Create your first internship task so interns can start submitting project links."
          action={
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0f4c4c] text-white text-sm font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Task</span>
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((task) => (
            <div
              key={task.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4 shadow-xs"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#0a1c2c] text-white text-xs font-bold">
                      {task.order}
                    </span>
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-teal-50 text-[#0f4c4c] border border-teal-200">
                      {task.track}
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
                </div>

                <h3 className="text-base font-bold text-[#0a1c2c]">{task.title}</h3>
                <p className="text-sm text-slate-600 line-clamp-3 whitespace-pre-wrap">
                  {task.description || 'No description added.'}
                </p>

                {task.deadline && (
                  <div className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Deadline: {formatDate(task.deadline)}</span>
                  </div>
                )}

                {Array.isArray(task.resources) && task.resources.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {task.resources.map((res, idx) => {
                      const url = typeof res === 'string' ? res : res.url;
                      const label = typeof res === 'string' ? res : res.label || res.url;
                      if (!isValidHttpsUrl(url)) return null;
                      return (
                        <a
                          key={`${task.id}-res-${idx}`}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#0f4c4c] bg-slate-50 hover:bg-teal-50 border border-slate-200 rounded-lg px-2.5 py-1"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span className="truncate max-w-[180px]">{label}</span>
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => openEdit(task)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(task)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-xs font-semibold text-rose-700 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Task' : 'Create Task'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
              {formError}
            </div>
          )}

          <div>
            <label htmlFor="task-title" className="block text-xs font-semibold text-slate-600 mb-1">
              Title
            </label>
            <input
              id="task-title"
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g., Build a REST API with FastAPI"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c4c]/30 focus:border-[#0f4c4c]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="task-track"
                className="block text-xs font-semibold text-slate-600 mb-1"
              >
                Track
              </label>
              <select
                id="task-track"
                value={form.track}
                onChange={(e) => setForm((p) => ({ ...p, track: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0f4c4c]/30"
              >
                {INTERNSHIP_TRACKS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="task-order"
                className="block text-xs font-semibold text-slate-600 mb-1"
              >
                Order #
              </label>
              <input
                id="task-order"
                type="number"
                min="1"
                value={form.order}
                onChange={(e) => setForm((p) => ({ ...p, order: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c4c]/30"
              />
            </div>

            <div>
              <label
                htmlFor="task-deadline"
                className="block text-xs font-semibold text-slate-600 mb-1"
              >
                Deadline
              </label>
              <input
                id="task-deadline"
                type="date"
                value={form.deadline}
                onChange={(e) => setForm((p) => ({ ...p, deadline: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c4c]/30"
              />
            </div>
          </div>

          <div>
            <label htmlFor="task-desc" className="block text-xs font-semibold text-slate-600 mb-1">
              Description & Deliverables
            </label>
            <textarea
              id="task-desc"
              rows={4}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Explain what the intern needs to build and what links to submit (GitHub repo, live demo, etc.)."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c4c]/30"
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.required}
              onChange={(e) => setForm((p) => ({ ...p, required: e.target.checked }))}
              className="w-4 h-4 rounded border-slate-300 text-[#0f4c4c] focus:ring-[#0f4c4c]"
            />
            <span className="font-medium">Required for certificate eligibility</span>
          </label>

          {/* Resource Links */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">
                Resource Links (https:// only)
              </span>
              <button
                type="button"
                onClick={addResourceRow}
                className="text-xs font-semibold text-[#0f4c4c] hover:underline cursor-pointer"
              >
                + Add resource
              </button>
            </div>
            {form.resources.map((res, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={res.label}
                  onChange={(e) => handleResourceChange(idx, 'label', e.target.value)}
                  placeholder="Label (e.g., Docs)"
                  className="w-1/3 rounded-xl border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#0f4c4c]/30"
                />
                <input
                  type="url"
                  value={res.url}
                  onChange={(e) => handleResourceChange(idx, 'url', e.target.value)}
                  placeholder="https://..."
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#0f4c4c]/30"
                />
                {form.resources.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeResourceRow(idx)}
                    className="p-2 text-slate-400 hover:text-rose-600 cursor-pointer"
                    aria-label="Remove resource"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0a1c2c] hover:bg-[#0f4c4c] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{editingId ? 'Save Changes' : 'Create Task'}</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Task"
        subtitle={deleteTarget?.title || ''}
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Are you sure you want to permanently delete this task? Existing submissions linked to
            this task ID will remain in Firestore.
          </p>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={handleConfirmDelete}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
            >
              {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Delete</span>
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
