import React from 'react';
import {
  Calendar,
  Clock,
  CheckCircle2,
  Circle,
  Pencil,
  Trash2,
  ArrowRightLeft,
} from 'lucide-react';
import {
  PRIORITY_CONFIG,
  formatDateVN,
  getTaskStatusBadge,
  isTaskOverdue,
} from '../utils/taskHelpers';

export default function TaskCard({
  task,
  onEdit,
  onDelete,
  onToggleComplete,
  onChangeStatus,
  busyId,
}) {
  const priorityInfo = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.Medium;
  const statusBadge = getTaskStatusBadge(task);
  const overdue = isTaskOverdue(task);
  const isBusy = busyId === task._id;

  const nextStatus = task.status === 'in_progress' ? 'todo' : 'in_progress';
  const nextStatusLabel = task.status === 'in_progress' ? 'Về Cần làm' : 'Đang thực hiện';

  return (
    <article className="group rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm transition-all hover:border-slate-300 hover:shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusBadge.className}`}
        >
          {statusBadge.label}
        </span>
        <span
          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${priorityInfo.badgeClass}`}
        >
          {priorityInfo.label}
        </span>
      </div>

      <h3
        className={`mt-3 text-sm font-semibold leading-snug ${
          task.isCompleted ? 'text-slate-400 line-through' : 'text-slate-900'
        }`}
      >
        {task.title}
      </h3>

      {task.description ? (
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 whitespace-pre-line">
          {task.description}
        </p>
      ) : (
        <p className="mt-1.5 text-xs italic text-slate-400">Không có mô tả chi tiết</p>
      )}

      <div className="mt-3.5 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-500">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            Ngày tạo
          </span>
          <span className="font-medium text-slate-700">{formatDateVN(task.createdAt)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className={`h-3.5 w-3.5 ${overdue ? 'text-rose-500' : 'text-slate-400'}`} />
            Hạn hoàn thành
          </span>
          <span className={`font-semibold ${overdue ? 'text-rose-600' : 'text-slate-700'}`}>
            {formatDateVN(task.deadline)}
          </span>
        </div>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <button
          type="button"
          disabled={isBusy}
          onClick={() => onToggleComplete(task)}
          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-50 ${
            task.isCompleted
              ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
          }`}
        >
          {task.isCompleted ? (
            <>
              <Circle className="h-3.5 w-3.5" />
              Chưa xong
            </>
          ) : (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" />
              Hoàn thành
            </>
          )}
        </button>

        <div className="flex items-center gap-1">
          {!task.isCompleted && !overdue && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onChangeStatus(task, nextStatus)}
              title={nextStatusLabel}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
            >
              <ArrowRightLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{nextStatusLabel}</span>
            </button>
          )}
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onEdit(task)}
            aria-label={`Sửa công việc ${task.title}`}
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-blue-50 hover:text-blue-600 disabled:opacity-50"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onDelete(task)}
            aria-label={`Xóa công việc ${task.title}`}
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
