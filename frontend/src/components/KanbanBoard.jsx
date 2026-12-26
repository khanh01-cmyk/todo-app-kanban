import React from 'react';
import { Plus } from 'lucide-react';
import { KANBAN_COLUMNS, getTaskColumn } from '../utils/taskHelpers';
import TaskCard from './TaskCard';

export default function KanbanBoard({
  tasks,
  onQuickAdd,
  onEdit,
  onDelete,
  onToggleComplete,
  onChangeStatus,
  busyId,
}) {
  const grouped = {
    todo: [],
    in_progress: [],
    completed: [],
    overdue: [],
  };

  tasks.forEach((task) => {
    const col = getTaskColumn(task);
    grouped[col].push(task);
  });

  return (
    <section aria-label="Bảng công việc Kanban" className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {KANBAN_COLUMNS.map((column) => {
        const columnTasks = grouped[column.id];
        return (
          <div
            key={column.id}
            className="flex min-h-[380px] flex-col rounded-2xl border border-slate-200/80 bg-slate-100/70 p-3"
          >
            <div className="mb-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-semibold ${column.pillClass}`}>
                  {column.title}
                </span>
                <span className="inline-flex h-6 min-w-[24px] items-center justify-center rounded-md bg-white px-1.5 text-xs font-semibold text-slate-600 border border-slate-200">
                  {columnTasks.length}
                </span>
              </div>
              {column.canQuickAdd && (
                <button
                  type="button"
                  onClick={() => onQuickAdd(column.id)}
                  aria-label={`Thêm công việc vào cột ${column.title}`}
                  className="rounded-lg p-1 text-slate-500 transition-colors hover:bg-white hover:text-slate-900"
                >
                  <Plus className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-1 flex-col gap-3">
              {columnTasks.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300/80 bg-white/50 px-4 py-8 text-center">
                  <p className="text-xs font-medium text-slate-500">Không có công việc nào</p>
                </div>
              ) : (
                columnTasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onToggleComplete={onToggleComplete}
                    onChangeStatus={onChangeStatus}
                    busyId={busyId}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
}
