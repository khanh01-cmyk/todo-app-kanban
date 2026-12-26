import React from 'react';
import {
  LayoutGrid,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Flame,
  ListTodo,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'all', label: 'Tất cả công việc', icon: LayoutGrid, statKey: 'total' },
  { id: 'incomplete', label: 'Chưa hoàn thành', icon: Clock, statKey: 'incomplete' },
  { id: 'completed', label: 'Đã hoàn thành', icon: CheckCircle2, statKey: 'completed' },
  { id: 'high', label: 'Ưu tiên cao', icon: Flame, statKey: null },
  { id: 'overdue', label: 'Đã quá hạn', icon: AlertTriangle, statKey: 'overdue' },
];

export default function Sidebar({ activeFilter, onSelectFilter, stats, mobileOpen, onCloseMobile }) {
  const handleSelect = (id) => {
    onSelectFilter(id);
    if (onCloseMobile) onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <ListTodo className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold tracking-tight text-slate-900">TaskFlow</p>
            <p className="text-xs text-slate-500">Quản lý công việc</p>
          </div>
        </div>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Đóng thanh điều hướng"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5">
        <p className="px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Bảng điều khiển
        </p>
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeFilter === item.id;
            const count = item.statKey ? stats[item.statKey] : null;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className={`h-4 w-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </span>
                {count !== null && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      isActive
                        ? 'bg-blue-100 text-blue-700'
                        : item.id === 'overdue' && count > 0
                        ? 'bg-rose-50 text-rose-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-slate-100 p-4">
        <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200/70">
          <p className="text-xs font-semibold text-slate-700">Tiến độ hoàn thành</p>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{
                width: `${stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}%`,
              }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {stats.completed}/{stats.total} công việc đã xong (
            {stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}%)
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">{sidebarContent}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm" onClick={onCloseMobile} />
          <div className="relative z-50 w-72 max-w-[85vw]">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
