import type { TaskPriority, TaskStatus } from "../../types/models";

const statusLabels: Record<TaskStatus, string> = {
  todo: "To do",
  inProgress: "In progress",
  done: "Done",
};

const priorityClasses: Record<TaskPriority, string> = {
  low: "bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-300",
  medium: "bg-amber-50 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300",
  high: "bg-rose-50 text-rose-600 dark:bg-rose-400/10 dark:text-rose-300",
};

const statusClasses: Record<TaskStatus, string> = {
  todo: "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300",
  inProgress: "bg-indigo-50 text-indigo-700 dark:bg-indigo-400/10 dark:text-indigo-300",
  done: "bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300",
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[10px] font-semibold ${statusClasses[status]}`}>
      <span
        className={`size-1.5 rounded-full ${
          status === "done" ? "bg-emerald-500" : status === "inProgress" ? "bg-indigo-500" : "bg-slate-400"
        }`}
      />
      {statusLabels[status]}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return (
    <span className={`rounded-md px-2 py-1 text-[10px] font-semibold capitalize ${priorityClasses[priority]}`}>
      {priority}
    </span>
  );
}
