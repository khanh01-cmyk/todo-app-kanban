import React, { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Menu,
  RefreshCw,
  Kanban,
  List,
  CheckCircle2,
  Circle,
  Pencil,
  Trash2,
} from 'lucide-react';
import Sidebar from './components/Sidebar';
import StatsBar from './components/StatsBar';
import KanbanBoard from './components/KanbanBoard';
import TaskFormModal from './components/TaskFormModal';
import DeleteConfirmModal from './components/DeleteConfirmModal';
import Toast from './components/Toast';
import {
  fetchTasks,
  createTask,
  updateTask,
  toggleTaskCompletion,
  updateTaskStatus,
  deleteTask,
} from './services/taskApi';
import {
  FILTER_OPTIONS,
  PRIORITY_CONFIG,
  formatDateVN,
  getTaskStatusBadge,
  isTaskOverdue,
} from './utils/taskHelpers';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, completed: 0, incomplete: 0, overdue: 0 });
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('kanban');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [editingTask, setEditingTask] = useState(null);
  const [defaultStatus, setDefaultStatus] = useState('todo');
  const [submitting, setSubmitting] = useState(false);

  const [deletingTask, setDeletingTask] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await fetchTasks({ filter: activeFilter, search: searchTerm });
      setTasks(data.tasks || []);
      if (data.stats) setStats(data.stats);
    } catch (err) {
      setLoadError(err.message || 'Không thể tải danh sách công việc.');
    } finally {
      setLoading(false);
    }
  }, [activeFilter, searchTerm]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadTasks();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadTasks]);

  const openCreateModal = (initialColStatus = 'todo') => {
    setModalMode('create');
    setEditingTask(null);
    setDefaultStatus(initialColStatus);
    setModalOpen(true);
  };

  const openEditModal = (task) => {
    setModalMode('edit');
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleSaveTask = async (payload) => {
    setSubmitting(true);
    try {
      if (modalMode === 'edit' && editingTask) {
        const res = await updateTask(editingTask._id, payload);
        showToast(res.message || 'Cập nhật công việc thành công.');
      } else {
        const res = await createTask(payload);
        showToast(res.message || 'Thêm công việc thành công.');
      }
      setModalOpen(false);
      await loadTasks();
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleComplete = async (task) => {
    setBusyId(task._id);
    try {
      const res = await toggleTaskCompletion(task._id);
      showToast(res.message || 'Đã cập nhật trạng thái hoàn thành.');
      await loadTasks();
    } catch (err) {
      showToast(err.message || 'Không thể cập nhật trạng thái.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleChangeStatus = async (task, nextStatus) => {
    setBusyId(task._id);
    try {
      const res = await updateTaskStatus(task._id, nextStatus);
      showToast(res.message || 'Đã chuyển trạng thái công việc.');
      await loadTasks();
    } catch (err) {
      showToast(err.message || 'Không thể chuyển trạng thái.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    setDeleting(true);
    try {
      const res = await deleteTask(deletingTask._id);
      showToast(res.message || 'Đã xóa công việc thành công.');
      setDeletingTask(null);
      await loadTasks();
    } catch (err) {
      showToast(err.message || 'Không thể xóa công việc.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeFilter={activeFilter}
        onSelectFilter={setActiveFilter}
        stats={stats}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-3 px-4 py-3.5 sm:px-6">
            <div className="flex flex-1 items-end gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Mở thanh điều hướng"
                className="mb-1 rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="w-full max-w-md">
                <label
                  htmlFor="task-search-input"
                  className="mb-1 block text-xs font-medium text-slate-600"
                >
                  Tìm kiếm công việc
                </label>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="task-search-input"
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={loadTasks}
                aria-label="Làm mới dữ liệu"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Làm mới</span>
              </button>
              <button
                type="button"
                onClick={() => openCreateModal('todo')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                <Plus className="h-4 w-4" />
                Tạo công việc
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-5 px-4 py-6 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Công việc của tôi
              </h1>
              <p className="mt-0.5 text-sm text-slate-500">
                Theo dõi tiến độ, mức độ ưu tiên và thời hạn hoàn thành công việc theo bảng Kanban.
              </p>
            </div>

            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
              <button
                type="button"
                onClick={() => setViewMode('kanban')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  viewMode === 'kanban'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Kanban className="h-3.5 w-3.5" />
                Bảng Kanban
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  viewMode === 'list'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                Danh sách
              </button>
            </div>
          </div>

          <StatsBar stats={stats} />

          <section aria-label="Bộ lọc công việc" className="flex flex-wrap items-center gap-2">
            {FILTER_OPTIONS.map((option) => {
              const isActive = activeFilter === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setActiveFilter(option.id)}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                    isActive
                      ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </section>

          {loadError ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
              <p className="text-sm font-semibold text-rose-800">{loadError}</p>
              <button
                type="button"
                onClick={loadTasks}
                className="mt-3 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Thử tải lại
              </button>
            </div>
          ) : loading && tasks.length === 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
                />
              ))}
            </div>
          ) : viewMode === 'kanban' ? (
            <KanbanBoard
              tasks={tasks}
              onQuickAdd={(colStatus) => openCreateModal(colStatus)}
              onEdit={openEditModal}
              onDelete={setDeletingTask}
              onToggleComplete={handleToggleComplete}
              onChangeStatus={handleChangeStatus}
              busyId={busyId}
            />
          ) : (
            <section
              aria-label="Danh sách công việc dạng bảng"
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <th className="px-4 py-3">Tên công việc</th>
                      <th className="px-4 py-3">Ngày tạo</th>
                      <th className="px-4 py-3">Hạn hoàn thành</th>
                      <th className="px-4 py-3">Ưu tiên</th>
                      <th className="px-4 py-3">Trạng thái</th>
                      <th className="px-4 py-3 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {tasks.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-500">
                          Không có công việc nào phù hợp với bộ lọc hiện tại.
                        </td>
                      </tr>
                    ) : (
                      tasks.map((task) => {
                        const priorityInfo = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.Medium;
                        const statusBadge = getTaskStatusBadge(task);
                        const overdue = isTaskOverdue(task);
                        const isBusy = busyId === task._id;
                        return (
                          <tr key={task._id} className="hover:bg-slate-50/70">
                            <td className="px-4 py-3.5">
                              <p
                                className={`font-semibold ${
                                  task.isCompleted ? 'text-slate-400 line-through' : 'text-slate-900'
                                }`}
                              >
                                {task.title}
                              </p>
                              {task.description && (
                                <p className="mt-0.5 text-xs text-slate-500">{task.description}</p>
                              )}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600">
                              {formatDateVN(task.createdAt)}
                            </td>
                            <td
                              className={`whitespace-nowrap px-4 py-3.5 text-xs font-semibold ${
                                overdue ? 'text-rose-600' : 'text-slate-700'
                              }`}
                            >
                              {formatDateVN(task.deadline)}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5">
                              <span
                                className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-semibold ${priorityInfo.badgeClass}`}
                              >
                                {priorityInfo.label}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5">
                              <span
                                className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusBadge.className}`}
                              >
                                {statusBadge.label}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleToggleComplete(task)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                                >
                                  {task.isCompleted ? (
                                    <>
                                      <Circle className="h-3.5 w-3.5" />
                                      Chưa xong
                                    </>
                                  ) : (
                                    <>
                                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                                      Hoàn thành
                                    </>
                                  )}
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => openEditModal(task)}
                                  aria-label={`Sửa công việc ${task.title}`}
                                  className="rounded-lg p-1.5 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => setDeletingTask(task)}
                                  aria-label={`Xóa công việc ${task.title}`}
                                  className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </main>
      </div>

      <TaskFormModal
        isOpen={modalOpen}
        mode={modalMode}
        initialTask={editingTask}
        defaultStatus={defaultStatus}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSaveTask}
        submitting={submitting}
      />

      <DeleteConfirmModal
        task={deletingTask}
        onCancel={() => setDeletingTask(null)}
        onConfirm={handleConfirmDelete}
        deleting={deleting}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
