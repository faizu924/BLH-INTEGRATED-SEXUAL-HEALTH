import React from 'react';

const BADGE_STYLES: Record<string, string> = {
  // Soft pastel status badges
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  'Access: Authorized': 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  Waiting: 'bg-amber-50 text-amber-700 border-amber-200/70',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200/70',
  'In Consultation': 'bg-sky-50 text-sky-700 border-sky-200/70',
  Scheduled: 'bg-sky-50 text-sky-700 border-sky-200/70',
  'Sample Collected': 'bg-sky-50 text-sky-700 border-sky-200/70',
  'Follow-up': 'bg-sky-50 text-sky-700 border-sky-200/70',
  Confirmed: 'bg-violet-50 text-violet-700 border-violet-200/70',
  Cancelled: 'bg-rose-50 text-rose-700 border-rose-200/70',
  Inactive: 'bg-rose-50 text-rose-700 border-rose-200/70',
  'No Show': 'bg-slate-100 text-slate-600 border-slate-200/80',
};

export const StatusBadge: React.FC<{ status: string; className?: string }> = ({
  status,
  className = '',
}) => {
  const style =
    BADGE_STYLES[status] ?? 'bg-slate-50 text-slate-600 border-slate-200/70';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style} ${className}`}
    >
      {status}
    </span>
  );
};
