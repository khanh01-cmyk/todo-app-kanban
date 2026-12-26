export const PRIORITY_CONFIG = {
  Low: {
    label: 'Thấp',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  Medium: {
    label: 'Trung bình',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  High: {
    label: 'Cao',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};

export const FILTER_OPTIONS = [
  { id: 'all', label: 'Tất cả công việc' },
  { id: 'completed', label: 'Công việc đã hoàn thành' },
  { id: 'incomplete', label: 'Công việc chưa hoàn thành' },
  { id: 'high', label: 'Công việc có mức ưu tiên cao' },
  { id: 'overdue', label: 'Công việc đã quá hạn' },
];

export const KANBAN_COLUMNS = [
  {
    id: 'todo',
    title: 'Cần làm',
    pillClass: 'bg-slate-800 text-white',
    dotClass: 'bg-slate-800',
    canQuickAdd: true,
  },
  {
    id: 'in_progress',
    title: 'Đang thực hiện',
    pillClass: 'bg-blue-600 text-white',
    dotClass: 'bg-blue-600',
    canQuickAdd: true,
  },
  {
    id: 'completed',
    title: 'Đã hoàn thành',
    pillClass: 'bg-emerald-600 text-white',
    dotClass: 'bg-emerald-600',
    canQuickAdd: false,
  },
  {
    id: 'overdue',
    title: 'Quá hạn',
    pillClass: 'bg-rose-600 text-white',
    dotClass: 'bg-rose-600',
    canQuickAdd: false,
  },
];

export const isTaskOverdue = (task) => {
  if (!task || task.isCompleted || !task.deadline) return false;
  return new Date(task.deadline).getTime() < Date.now();
};

export const getTaskColumn = (task) => {
  if (task.isCompleted) return 'completed';
  if (isTaskOverdue(task)) return 'overdue';
  if (task.status === 'in_progress') return 'in_progress';
  return 'todo';
};

export const getTaskStatusBadge = (task) => {
  const column = getTaskColumn(task);
  if (column === 'completed') {
    return { label: 'Đã hoàn thành', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
  }
  if (column === 'overdue') {
    return { label: 'Quá hạn', className: 'bg-rose-50 text-rose-700 border-rose-200' };
  }
  if (column === 'in_progress') {
    return { label: 'Đang thực hiện', className: 'bg-blue-50 text-blue-700 border-blue-200' };
  }
  return { label: 'Cần làm', className: 'bg-slate-100 text-slate-700 border-slate-200' };
};

export const formatDateVN = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
};

export const toDateInputValue = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};
