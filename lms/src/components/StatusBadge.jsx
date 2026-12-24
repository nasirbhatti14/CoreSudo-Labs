import React from 'react';

const STATUS_MAP = {
  pending: { label: 'Pending', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  approved: { label: 'Approved', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  rejected: { label: 'Rejected', cls: 'bg-rose-50 text-rose-800 border-rose-200' },
  needs_changes: { label: 'Needs Changes', cls: 'bg-orange-50 text-orange-800 border-orange-200' },
  not_submitted: { label: 'Not submitted', cls: 'bg-slate-100 text-slate-700 border-slate-200' },
  active: { label: 'Active', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  inactive: { label: 'Inactive', cls: 'bg-slate-100 text-slate-600 border-slate-300' },
  paid: { label: 'Fee Paid', cls: 'bg-teal-50 text-teal-800 border-teal-200' },
  unpaid: { label: 'Fee Unpaid', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
  completed: { label: 'Completed', cls: 'bg-sky-50 text-sky-800 border-sky-200' },
  in_progress: { label: 'In Progress', cls: 'bg-slate-100 text-slate-700 border-slate-200' },
  valid: { label: 'Valid', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  revoked: { label: 'Revoked', cls: 'bg-rose-50 text-rose-800 border-rose-200' },
};

export function StatusBadge({ status, label }) {
  const entry = STATUS_MAP[status] || {
    label: label || String(status || 'Unknown'),
    cls: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${entry.cls}`}
    >
      {label || entry.label}
    </span>
  );
}
