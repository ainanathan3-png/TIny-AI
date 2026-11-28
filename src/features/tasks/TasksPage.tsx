import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  AlignJustify,
  CalendarDays,
  ChevronDown,
  Columns3,
  ListFilter,
  Plus,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { useCreateTask, useDeleteTask, useUpdateTask, useWorkspace } from "../../data/hooks";
import { useToast } from "../../app/feedback/ToastProvider";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { EmptyState, ErrorState, LoadingState } from "../../components/ui/Feedback";
import { PriorityBadge } from "../../components/ui/Badges";
import { formatDate, isOverdue } from "../../components/utils/dates";
import { TaskFormDialog } from "./TaskFormDialog";
import { TaskItem } from "./TaskItem";
import type { NewTask, Task, TaskPriority, TaskStatus } from "../../types/models";

type ViewMode = "list" | "board";
type StatusFilter = "all" | TaskStatus;

const columns: { status: TaskStatus; label: string; accent: string }[] = [
  { status: "todo", label: "To do", accent: "bg-slate-400" },
  { status: "inProgress", label: "In progress", accent: "bg-indigo-500" },
  { status: "done", label: "Done", accent: "bg-emerald-500" },
];

export function TasksPage() {
  const { data, isLoading, isError, error, refetch } = useWorkspace();
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | "all">("all");
  const [projectFilter, setProjectFilter] = useState("all");
  const [view, setView] = useState<ViewMode>("list");
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>();
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);

  useEffect(() => {
    const querySearch = searchParams.get("search") ?? "";
    setSearch(querySearch);
    if (searchParams.get("new") === "1") {
      setEditingTask(undefined);
      setFormOpen(true);
      setSearchParams((current) => {
        const next = new URLSearchParams(current);
        next.delete("new");
        return next;
      }, { replace: true });
    }
    const editId = searchParams.get("edit");
    if (editId && data) {
      const task = data.tasks.find((candidate) => candidate.id === editId);
      if (task) {
        setEditingTask(task);
        setFormOpen(true);
      }
      setSearchParams((current) => {
        const next = new URLSearchParams(current);
        next.delete("edit");
        return next;
      }, { replace: true });
    }
  }, [data, searchParams, setSearchParams]);

  const filteredTasks = useMemo(() => {
    if (!data) return [];
    const normalizedSearch = search.trim().toLowerCase();
    return data.tasks
      .filter((task) => {
        const projectName = data.projects.find((project) => project.id === task.projectId)?.name ?? "";
        const matchesSearch =
          !normalizedSearch ||
          task.title.toLowerCase().includes(normalizedSearch) ||
          task.description.toLowerCase().includes(normalizedSearch) ||
          projectName.toLowerCase().includes(normalizedSearch);
        return (
          matchesSearch &&
          (statusFilter === "all" || task.status === statusFilter) &&
          (priorityFilter === "all" || task.priority === priorityFilter) &&
          (projectFilter === "all" ||
            (projectFilter === "" ? task.projectId === null : task.projectId === projectFilter))
        );
      })
      .sort((a, b) => {
        if (!a.dueDate) return b.dueDate ? 1 : 0;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      });
  }, [data, priorityFilter, projectFilter, search, statusFilter]);

  function saveTask(input: NewTask) {
    const onSuccess = () => {
      setFormOpen(false);
      setEditingTask(undefined);
      showToast(editingTask ? "Task updated" : "Task created");
    };
    const onError = (mutationError: Error) => showToast(mutationError.message, "error");
    if (editingTask) {
      updateTask.mutate({ id: editingTask.id, updates: input }, { onSuccess, onError });
    } else {
      createTask.mutate(input, { onSuccess, onError });
    }
  }

  function setTaskStatus(task: Task, status: TaskStatus) {
    updateTask.mutate(
      { id: task.id, updates: { status } },
      {
        onSuccess: () => showToast("Task status updated"),
        onError: (mutationError) => showToast(mutationError.message, "error"),
      },
    );
  }

  function confirmDelete() {
    if (!taskToDelete) return;
    deleteTask.mutate(taskToDelete.id, {
      onSuccess: () => {
        showToast("Task deleted");
        setTaskToDelete(null);
      },
      onError: (mutationError) => showToast(mutationError.message, "error"),
    });
  }

  if (isLoading) return <LoadingState label="Loading your tasks..." />;
  if (isError || !data) {
    return <ErrorState message={error instanceof Error ? error.message : "Something went wrong."} onRetry={() => void refetch()} />;
  }

  const isMutating = createTask.isPending || updateTask.isPending;
  const hasFilters = Boolean(search.trim()) || statusFilter !== "all" || priorityFilter !== "all" || projectFilter !== "all";

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-indigo-500">
            <ListFilter size={13} /> Stay in your flow
          </div>
          <h1 className="font-[Manrope] text-[27px] font-extrabold tracking-[-0.055em] sm:text-[30px]">My tasks</h1>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            {filteredTasks.length} {filteredTasks.length === 1 ? "task" : "tasks"} to keep things moving
          </p>
        </div>
        <button
          onClick={() => {
            setEditingTask(undefined);
            setFormOpen(true);
          }}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white shadow-lg shadow-indigo-200/50 transition hover:-translate-y-0.5 hover:bg-indigo-700 dark:shadow-none"
        >
          <Plus size={16} /> Add task
        </button>
      </div>

      <section className="rounded-2xl border border-slate-100 bg-white shadow-soft dark:border-white/[0.07] dark:bg-[#1d1e2b]">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-3.5 sm:flex-row sm:items-center sm:px-4 dark:border-white/[0.06]">
          <div className="relative min-w-0 flex-1 sm:max-w-[270px]">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              aria-label="Filter tasks by search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search tasks..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/60 pl-9 pr-3 text-[11px] outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-100 dark:border-white/10 dark:bg-white/5 dark:focus:border-indigo-400/40 dark:focus:bg-white/10 dark:focus:ring-indigo-500/10"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative">
              <span className="sr-only">Filter by status</span>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
                className="h-9 appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-7 text-[10px] font-medium text-slate-600 outline-none hover:bg-slate-50 dark:border-white/10 dark:bg-[#1d1e2b] dark:text-slate-300 dark:hover:bg-white/5"
              >
                <option value="all">All statuses</option>
                <option value="todo">To do</option>
                <option value="inProgress">In progress</option>
                <option value="done">Done</option>
              </select>
              <ChevronDown size={12} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            </label>
            <label className="relative">
              <span className="sr-only">Filter by priority</span>
              <select
                value={priorityFilter}
                onChange={(event) => setPriorityFilter(event.target.value as TaskPriority | "all")}
                className="h-9 appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-7 text-[10px] font-medium text-slate-600 outline-none hover:bg-slate-50 dark:border-white/10 dark:bg-[#1d1e2b] dark:text-slate-300 dark:hover:bg-white/5"
              >
                <option value="all">All priorities</option>
                <option value="high">High priority</option>
                <option value="medium">Medium priority</option>
                <option value="low">Low priority</option>
              </select>
              <ChevronDown size={12} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            </label>
            <label className="relative min-w-0 flex-1 sm:flex-none">
              <span className="sr-only">Filter by project</span>
              <select
                value={projectFilter}
                onChange={(event) => setProjectFilter(event.target.value)}
                className="h-9 max-w-full appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-7 text-[10px] font-medium text-slate-600 outline-none hover:bg-slate-50 dark:border-white/10 dark:bg-[#1d1e2b] dark:text-slate-300 dark:hover:bg-white/5"
              >
                <option value="all">All projects</option>
                {data.projects.map((project) => (
                  <option key={project.id} value={project.id}>{project.name}</option>
                ))}
                <option value="">No project</option>
              </select>
              <ChevronDown size={12} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            </label>
          </div>
          <div className="ml-auto flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-white/[0.06]">
            <button
              aria-label="List view"
              aria-pressed={view === "list"}
              onClick={() => setView("list")}
              className={`grid size-7 place-items-center rounded-md transition ${view === "list" ? "bg-white text-indigo-600 shadow-sm dark:bg-white/10 dark:text-indigo-300" : "text-slate-400 hover:text-slate-600"}`}
            >
              <AlignJustify size={14} />
            </button>
            <button
              aria-label="Board view"
              aria-pressed={view === "board"}
              onClick={() => setView("board")}
              className={`grid size-7 place-items-center rounded-md transition ${view === "board" ? "bg-white text-indigo-600 shadow-sm dark:bg-white/10 dark:text-indigo-300" : "text-slate-400 hover:text-slate-600"}`}
            >
              <Columns3 size={14} />
            </button>
          </div>
        </div>

        {view === "list" ? (
          <div>
            <div className="hidden items-center border-b border-slate-100 px-5 py-2.5 text-[9px] font-bold uppercase tracking-[0.1em] text-slate-400 sm:flex dark:border-white/[0.06]">
              <span className="flex-1 pl-[30px]">Task</span>
              <span className="min-w-[115px]">Project</span>
              <span className="min-w-[78px]">Priority</span>
              <span className="min-w-[90px]">Due date</span>
              <span className="min-w-[94px]">Status</span>
              <span className="w-[66px]" />
            </div>
            {filteredTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                project={data.projects.find((project) => project.id === task.projectId)}
                onEdit={() => {
                  setEditingTask(task);
                  setFormOpen(true);
                }}
                onDelete={() => setTaskToDelete(task)}
                onToggleDone={() => setTaskStatus(task, task.status === "done" ? "todo" : "done")}
              />
            ))}
            {!filteredTasks.length && (
              <EmptyState
                title={hasFilters ? "No matching tasks" : "Your task list is clear"}
                description={hasFilters ? "Try adjusting or clearing the filters to find what you need." : "Create a task to capture your next idea or action."}
                icon={<SlidersHorizontal size={20} />}
                action={
                  hasFilters ? (
                    <button
                      onClick={() => {
                        setSearch("");
                        setStatusFilter("all");
                        setPriorityFilter("all");
                        setProjectFilter("all");
                        setSearchParams({});
                      }}
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      Clear filters
                    </button>
                  ) : (
                    <button onClick={() => setFormOpen(true)} className="text-xs font-semibold text-indigo-600">
                      Create a task
                    </button>
                  )
                }
              />
            )}
          </div>
        ) : (
          <div className="grid gap-4 p-4 lg:grid-cols-3">
            {columns.map((column) => {
              const columnTasks = filteredTasks.filter((task) => task.status === column.status);
              return (
                <section key={column.status} className="min-w-0 rounded-xl bg-slate-50/80 p-3 dark:bg-white/[0.025]">
                  <div className="mb-3 flex items-center gap-2 px-1">
                    <span className={`size-2 rounded-full ${column.accent}`} />
                    <h2 className="text-[11px] font-bold">{column.label}</h2>
                    <span className="rounded-md bg-white px-1.5 py-0.5 text-[9px] font-semibold text-slate-400 dark:bg-white/10">
                      {columnTasks.length}
                    </span>
                    <button
                      aria-label={`Add task in ${column.label}`}
                      onClick={() => {
                        setEditingTask(undefined);
                        setFormOpen(true);
                      }}
                      className="ml-auto rounded p-1 text-slate-400 hover:bg-white hover:text-indigo-600 dark:hover:bg-white/10"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {columnTasks.map((task) => {
                      const project = data.projects.find((item) => item.id === task.projectId);
                      return (
                        <article key={task.id} className="rounded-xl border border-slate-100 bg-white p-3.5 shadow-sm dark:border-white/[0.06] dark:bg-[#222331]">
                          <div className="flex items-start gap-2">
                            <button
                              aria-label={`Edit ${task.title}`}
                              onClick={() => {
                                setEditingTask(task);
                                setFormOpen(true);
                              }}
                              className="min-w-0 flex-1 text-left text-[11px] font-semibold leading-relaxed hover:text-indigo-600"
                            >
                              {task.title}
                            </button>
                            <button
                              aria-label={`Delete ${task.title}`}
                              onClick={() => setTaskToDelete(task)}
                              className="rounded p-1 text-slate-300 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-400/10"
                            >
                              <span className="sr-only">Delete task</span>
                              ×
                            </button>
                          </div>
                          {task.description && (
                            <p className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-slate-400">{task.description}</p>
                          )}
                          {project && (
                            <p className="mt-3 flex items-center gap-1.5 text-[9px] font-medium text-slate-500">
                              <span className="size-1.5 rounded-[2px]" style={{ backgroundColor: project.color }} />
                              {project.name}
                            </p>
                          )}
                          <div className="mt-3 flex flex-wrap items-center gap-1.5">
                            <PriorityBadge priority={task.priority} />
                            <span className={`inline-flex items-center gap-1 text-[9px] ${isOverdue(task.dueDate, task.status === "done") ? "font-semibold text-rose-500" : "text-slate-400"}`}>
                              <CalendarDays size={11} /> {formatDate(task.dueDate)}
                            </span>
                          </div>
                          <div className="mt-3 border-t border-slate-100 pt-2.5 dark:border-white/[0.06]">
                            <label className="flex items-center justify-between gap-2 text-[9px] font-medium text-slate-400">
                              Move to
                              <select
                                aria-label={`Change status for ${task.title}`}
                                value={task.status}
                                disabled={isMutating}
                                onChange={(event) => setTaskStatus(task, event.target.value as TaskStatus)}
                                className="max-w-[120px] rounded-md border border-slate-200 bg-white px-2 py-1 text-[9px] font-semibold text-slate-600 outline-none dark:border-white/10 dark:bg-[#1d1e2b] dark:text-slate-300"
                              >
                                {columns.map((option) => (
                                  <option key={option.status} value={option.status}>{option.label}</option>
                                ))}
                              </select>
                            </label>
                          </div>
                        </article>
                      );
                    })}
                    {!columnTasks.length && (
                      <p className="rounded-lg border border-dashed border-slate-200 py-6 text-center text-[10px] text-slate-400 dark:border-white/10">
                        No tasks here yet
                      </p>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </section>

      <TaskFormDialog
        open={formOpen}
        task={editingTask}
        projects={data.projects}
        busy={isMutating}
        onClose={() => {
          setFormOpen(false);
          setEditingTask(undefined);
        }}
        onSave={saveTask}
      />
      <ConfirmDialog
        open={Boolean(taskToDelete)}
        title="Delete this task?"
        description={`“${taskToDelete?.title ?? ""}” will be permanently removed from your workspace.`}
        busy={deleteTask.isPending}
        onCancel={() => setTaskToDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
