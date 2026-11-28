import { CalendarDays, Check, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { formatDate, isOverdue, isToday } from "../../components/utils/dates";
import { PriorityBadge, StatusBadge } from "../../components/ui/Badges";
import type { Project, Task } from "../../types/models";

export function TaskItem({
  task,
  project,
  onEdit,
  onDelete,
  onToggleDone,
}: {
  task: Task;
  project?: Project;
  onEdit: () => void;
  onDelete: () => void;
  onToggleDone: () => void;
}) {
  const overdue = isOverdue(task.dueDate, task.status === "done");
  const today = isToday(task.dueDate);

  return (
    <article className="group flex items-start gap-3 border-b border-slate-100 px-4 py-3.5 transition hover:bg-slate-50/70 sm:items-center dark:border-white/[0.06] dark:hover:bg-white/[0.03] sm:px-5">
      <button
        onClick={onToggleDone}
        aria-label={task.status === "done" ? `Mark ${task.title} as to do` : `Mark ${task.title} as done`}
        className={`mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-full border transition sm:mt-0 ${
          task.status === "done"
            ? "border-emerald-500 bg-emerald-500 text-white"
            : "border-slate-300 text-transparent hover:border-indigo-500 hover:bg-indigo-50 dark:border-slate-500 dark:hover:bg-indigo-400/10"
        }`}
      >
        <Check size={11} strokeWidth={3} />
      </button>
      <div className="min-w-0 flex-1">
        <button
          onClick={onEdit}
          className={`block max-w-full truncate text-left text-xs font-semibold transition hover:text-indigo-600 ${
            task.status === "done" ? "text-slate-400 line-through dark:text-slate-500" : "text-slate-700 dark:text-slate-100"
          }`}
        >
          {task.title}
        </button>
        {task.description && (
          <p className="mt-1 max-w-[500px] truncate text-[10px] text-slate-400">{task.description}</p>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-1.5 sm:hidden">
          <StatusBadge status={task.status} />
          {project && (
            <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
              <span className="size-1.5 rounded-[2px]" style={{ backgroundColor: project.color }} />
              {project.name}
            </span>
          )}
          <PriorityBadge priority={task.priority} />
          <span className={`inline-flex items-center gap-1 text-[10px] ${overdue ? "font-semibold text-rose-500" : "text-slate-400"}`}>
            <CalendarDays size={11} />
            {today ? "Today" : formatDate(task.dueDate)}
          </span>
        </div>
      </div>
      <div className="hidden min-w-[115px] sm:block">
        {project && (
          <span className="inline-flex max-w-full items-center gap-1.5 truncate rounded-md bg-slate-50 px-2 py-1 text-[10px] font-medium text-slate-500 dark:bg-white/5 dark:text-slate-400">
            <span className="size-1.5 shrink-0 rounded-[2px]" style={{ backgroundColor: project.color }} />
            <span className="truncate">{project.name}</span>
          </span>
        )}
      </div>
      <div className="hidden min-w-[78px] sm:block">
        <PriorityBadge priority={task.priority} />
      </div>
      <div className={`hidden min-w-[90px] items-center gap-1.5 text-[10px] sm:flex ${overdue ? "font-semibold text-rose-500" : "text-slate-400"}`}>
        <CalendarDays size={12} />
        {today ? "Today" : formatDate(task.dueDate)}
      </div>
      <div className="hidden min-w-[94px] sm:block">
        <StatusBadge status={task.status} />
      </div>
      <div className="flex items-center gap-0.5 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
        <button
          onClick={onEdit}
          aria-label={`Edit ${task.title}`}
          className="rounded-md p-1.5 text-slate-400 hover:bg-white hover:text-indigo-600 dark:hover:bg-white/10"
        >
          <Pencil size={13} />
        </button>
        <button
          onClick={onDelete}
          aria-label={`Delete ${task.title}`}
          className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-400/10"
        >
          <Trash2 size={13} />
        </button>
        <span className="hidden text-slate-300 sm:block" aria-hidden="true">
          <MoreHorizontal size={15} />
        </span>
      </div>
    </article>
  );
}
