import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, FolderKanban, Plus } from "lucide-react";
import { useCreateTask, useDeleteTask, useUpdateTask, useWorkspace } from "../../data/hooks";
import { useToast } from "../../app/feedback/ToastProvider";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { EmptyState, ErrorState, LoadingState } from "../../components/ui/Feedback";
import { TaskFormDialog } from "../tasks/TaskFormDialog";
import { TaskItem } from "../tasks/TaskItem";
import type { NewTask, Task } from "../../types/models";

export function ProjectDetailPage() {
  const { projectId } = useParams();
  const { data, isLoading, isError, error, refetch } = useWorkspace();
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const { showToast } = useToast();
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>();
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);

  if (isLoading) return <LoadingState label="Loading project..." />;
  if (isError || !data) {
    return <ErrorState message={error instanceof Error ? error.message : "Something went wrong."} onRetry={() => void refetch()} />;
  }

  const project = data.projects.find((item) => item.id === projectId);
  if (!project) {
    return (
      <div className="rounded-2xl border border-slate-100 bg-white dark:border-white/[0.07] dark:bg-[#1d1e2b]">
        <EmptyState
          title="Project not found"
          description="It may have been deleted, or the link may be out of date."
          action={<Link to="/projects" className="text-xs font-semibold text-indigo-600">Back to projects</Link>}
        />
      </div>
    );
  }
  const selectedProject = project;

  const tasks = data.tasks.filter((task) => task.projectId === project.id);
  const completed = tasks.filter((task) => task.status === "done").length;
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
  const isMutating = createTask.isPending || updateTask.isPending;

  function saveTask(input: NewTask) {
    const projectTask = { ...input, projectId: selectedProject.id };
    const onSuccess = () => {
      setFormOpen(false);
      setEditingTask(undefined);
      showToast(editingTask ? "Task updated" : "Task created");
    };
    const onError = (mutationError: Error) => showToast(mutationError.message, "error");
    if (editingTask) {
      updateTask.mutate({ id: editingTask.id, updates: projectTask }, { onSuccess, onError });
    } else {
      createTask.mutate(projectTask, { onSuccess, onError });
    }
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

  return (
    <div className="space-y-6">
      <Link to="/projects" className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 transition hover:text-indigo-600 dark:text-slate-400">
        <ArrowLeft size={14} /> All projects
      </Link>
      <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-soft dark:border-white/[0.07] dark:bg-[#1d1e2b]">
        <div className="h-1.5" style={{ backgroundColor: project.color }} />
        <div className="p-5 sm:p-7">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div className="flex min-w-0 items-start gap-3.5">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl" style={{ backgroundColor: `${project.color}20`, color: project.color }}>
                <FolderKanban size={20} />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-slate-400">Project</p>
                <h1 className="mt-1 truncate font-[Manrope] text-[25px] font-extrabold tracking-[-0.055em]">{project.name}</h1>
                <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {project.description || "A focused space for this project’s tasks."}
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setEditingTask(undefined);
                setFormOpen(true);
              }}
              className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-[11px] font-semibold text-white transition hover:bg-indigo-700"
            >
              <Plus size={14} /> Add task
            </button>
          </div>
          <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-[1fr_auto] sm:items-end dark:border-white/[0.06]">
            <div>
              <div className="mb-2 flex items-center justify-between text-[10px]">
                <span className="font-semibold text-slate-600 dark:text-slate-300">Project progress</span>
                <span className="text-slate-400">{completed} of {tasks.length} tasks complete</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                <div className="h-full rounded-full transition-all" style={{ width: `${progress}%`, backgroundColor: project.color }} />
              </div>
            </div>
            <p className="flex items-center gap-1.5 text-[10px] text-slate-400">
              <CalendarDays size={13} /> Created {new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(project.createdAt))}
            </p>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-soft dark:border-white/[0.07] dark:bg-[#1d1e2b]">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4 sm:px-5 dark:border-white/[0.06]">
          <div>
            <h2 className="text-sm font-bold">Project tasks</h2>
            <p className="mt-0.5 text-[10px] text-slate-400">{tasks.length} tasks in this project</p>
          </div>
          <span className="rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500 dark:bg-white/10 dark:text-slate-300">
            {progress}% complete
          </span>
        </div>
        {tasks.length ? (
          tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              project={project}
              onEdit={() => {
                setEditingTask(task);
                setFormOpen(true);
              }}
              onDelete={() => setTaskToDelete(task)}
              onToggleDone={() =>
                updateTask.mutate(
                  { id: task.id, updates: { status: task.status === "done" ? "todo" : "done" } },
                  {
                    onSuccess: () => showToast(task.status === "done" ? "Task reopened" : "Task completed"),
                    onError: (mutationError) => showToast(mutationError.message, "error"),
                  },
                )
              }
            />
          ))
        ) : (
          <EmptyState
            title="A fresh start"
            description="Add the first task to this project and turn the idea into action."
            action={
              <button onClick={() => setFormOpen(true)} className="text-xs font-semibold text-indigo-600">
                Add a project task
              </button>
            }
          />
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
