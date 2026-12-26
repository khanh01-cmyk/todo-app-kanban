import React from 'react';
import { ClipboardList, CheckCircle2, CircleDashed, AlertCircle } from 'lucide-react';

export default function StatsBar({ stats }) {
  const items = [
    {
      label: 'Tổng số công việc',
      value: stats.total,
      icon: ClipboardList,
      iconClass: 'bg-slate-100 text-slate-700',
      valueClass: 'text-slate-900',
    },
    {
      label: 'Số công việc hoàn thành',
      value: stats.completed,
      icon: CheckCircle2,
      iconClass: 'bg-emerald-50 text-emerald-600',
      valueClass: 'text-emerald-700',
    },
    {
      label: 'Số công việc chưa hoàn thành',
      value: stats.incomplete,
      icon: CircleDashed,
      iconClass: 'bg-blue-50 text-blue-600',
      valueClass: 'text-blue-700',
    },
    {
      label: 'Số công việc quá hạn',
      value: stats.overdue,
      icon: AlertCircle,
      iconClass: 'bg-rose-50 text-rose-600',
      valueClass: 'text-rose-700',
    },
  ];

  return (
    <section aria-label="Thống kê công việc" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-sm"
          >
            <div>
              <p className="text-xs font-medium text-slate-500">{item.label}</p>
              <p className={`mt-1 text-2xl font-bold tracking-tight ${item.valueClass}`}>
                {item.value}
              </p>
            </div>
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.iconClass}`}>
              <Icon className="h-5 w-5" />
            </div>
          </div>
        );
      })}
    </section>
  );
}
