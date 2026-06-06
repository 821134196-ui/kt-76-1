import type { TaskStatus } from '../types';

interface StatusBadgeProps {
  status: TaskStatus;
}

const statusConfig: Record<TaskStatus, { label: string; className: string }> = {
  created: {
    label: '已创建',
    className: 'bg-slate-100 text-slate-600',
  },
  pending: {
    label: '等待中',
    className: 'bg-slate-100 text-slate-600',
  },
  queued: {
    label: '排队中',
    className: 'bg-amber-100 text-amber-700',
  },
  processing: {
    label: '处理中',
    className: 'bg-sky-100 text-sky-700',
  },
  completed: {
    label: '已完成',
    className: 'bg-emerald-100 text-emerald-700',
  },
  failed: {
    label: '失败',
    className: 'bg-red-100 text-red-700',
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${config.className}`}
    >
      {status === 'processing' && (
        <span className="w-1.5 h-1.5 bg-sky-500 rounded-full animate-pulse"></span>
      )}
      {config.label}
    </span>
  );
}
