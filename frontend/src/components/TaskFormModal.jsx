import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { toDateInputValue } from '../utils/taskHelpers';

export default function TaskFormModal({
  isOpen,
  mode,
  initialTask,
  defaultStatus = 'todo',
  onClose,
  onSubmit,
  submitting,
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [status, setStatus] = useState('todo');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (mode === 'edit' && initialTask) {
      setTitle(initialTask.title || '');
      setDescription(initialTask.description || '');
      setDeadline(toDateInputValue(initialTask.deadline));
      setPriority(initialTask.priority || 'Medium');
      setStatus(initialTask.isCompleted ? 'completed' : initialTask.status || 'todo');
    } else {
      setTitle('');
      setDescription('');
      setDeadline(toDateInputValue(new Date(Date.now() + 86400000)));
      setPriority('Medium');
      setStatus(defaultStatus === 'in_progress' ? 'in_progress' : 'todo');
    }
  }, [isOpen, mode, initialTask, defaultStatus]);

  if (!isOpen) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!title.trim()) {
      setError('Vui lòng nhập tên công việc.');
      return;
    }
    if (!deadline) {
      setError('Vui lòng chọn hạn hoàn thành.');
      return;
    }

    setError('');
    const deadlineIso = `${deadline}T17:00:00`;
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        deadline: deadlineIso,
        priority,
        status,
        isCompleted: status === 'completed',
      });
    } catch (err) {
      setError(err.message || 'Không thể lưu công việc.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 id="task-modal-title" className="text-base font-bold text-slate-900">
            {mode === 'edit' ? 'Cập nhật công việc' : 'Thêm công việc mới'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 px-6 py-5">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="task-title" className="mb-1.5 block text-sm font-medium text-slate-700">
              Tên công việc <span className="text-rose-500">*</span>
            </label>
            <input
              id="task-title"
              name="title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="task-description"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Mô tả công việc
            </label>
            <textarea
              id="task-description"
              name="description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="task-deadline"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Hạn hoàn thành <span className="text-rose-500">*</span>
              </label>
              <input
                id="task-deadline"
                name="deadline"
                type="date"
                required
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="task-priority"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Mức độ ưu tiên
              </label>
              <select
                id="task-priority"
                name="priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="Low">Thấp</option>
                <option value="Medium">Trung bình</option>
                <option value="High">Cao</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="task-status" className="mb-1.5 block text-sm font-medium text-slate-700">
              Trạng thái thực hiện
            </label>
            <select
              id="task-status"
              name="status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="todo">Cần làm</option>
              <option value="in_progress">Đang thực hiện</option>
              {mode === 'edit' && <option value="completed">Đã hoàn thành</option>}
            </select>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50"
            >
              {submitting
                ? 'Đang lưu...'
                : mode === 'edit'
                ? 'Lưu thay đổi'
                : 'Tạo công việc'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
