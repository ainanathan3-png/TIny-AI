import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  CheckCircle2,
  FolderKanban,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useCreateProject, useDeleteProject, useUpdateProject, useWorkspace } from "../../data/hooks";
import { useToast } from "../../app/feedback/ToastProvider";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { EmptyState, ErrorState, LoadingState } from "../../components/ui/Feedback";
import { ProjectFormDialog } from "./ProjectFormDialog";
import type { NewProject, Project } from "../../types/models";

export function ProjectsPage() {
  const { data, isLoading, isError, error, refetch } = useWorkspace();
  const createProject = useCreateProject();
  const updateProject = useUpdateProject();
  const deleteProject = useDeleteProject();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [formOpen, setFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | undefined>();
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);

  function saveProject(input: NewProject) {
    const onSuccess = () => {
      setFormOpen(false);
      setEditingProject(undefined);
      showToast(editingProject ? "Project updated" : "Project created");
    };
    const onError = (mutationError: Error) => showToast(mutationError.message, "error");
    if (editingProject) {
      updateProject.mutate({ id: editingProject.id, updates: input }, { onSuccess, onError });
    } else {
      createProject.mutate(input, { onSuccess, onError });
    }
  }

  function confirmDelete() {
    if (!projectToDelete) return;
    deleteProject.mutate(projectToDelete.id, {
      onSuccess: () => {
        showToast("Project deleted; its tasks were kept in your workspace");
        setProjectToDelete(null);
      },
      onError: (mutationError) => showToast(mutationError.message, "error"),
    });
  }

  if (isLoading) return <LoadingState label="Loading your projects..." />;
  if (isError || !data) {
    return <ErrorState message={error instanceof Error ? error.message : "Something went wrong."} onRetry={() => void refetch()} />;
  }

  const totalTasks = data.tasks.length;
  const finishedTasks = data.tasks.filter((task) => task.status === "done").length;
  const isMutating = createProject.isPending || updateProject.isPending;

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-indigo-500">
            <FolderKanban size={13} /> Make room for big ideas
          </div>
          <h1 className="font-[Manrope] text-[27px] font-extrabold tracking-[-0.055em] sm:text-[30px]">Projects</h1>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Group the work that&apos;s taking you somewhere.
          </p>
        </div>
        <button
          onClick={() => {
            setEditingProject(undefined);
            setFormOpen(true);
          }}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white shadow-lg shadow-indigo-200/50 transition hover:-translate-y-0.5 hover:bg-indigo-700 dark:shadow-none"
        >
          <Plus size={16} /> New project
        </button>
      </div>

      <section className="grid gap-3 sm:grid-cols-3">
        <article className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-soft dark:border-white/[0.07] dark:bg-[#1d1e2b]">
          <span className="grid size-9 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-400/10 dark:text-indigo-300">
            <FolderKanban size={17} />
          </span>
          <div>
            <p className="text-[10px] text-slate-400">Total projects</p>
            <p className="mt-0.5 text-lg font-bold">{data.projects.length}</p>
          </div>
        </article>
        <article className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-soft dark:border-white/[0.07] dark:bg-[#1d1e2b]">
          <span className="grid size-9 place-items-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-300">
            <CheckCircle2 size={17} />
          </span>
          <div>
            <p className="text-[10px] text-slate-400">Tasks completed</p>
            <p className="mt-0.5 text-lg font-bold">{finishedTasks}<span className="ml-1 text-xs font-medium text-slate-400">/ {totalTasks}</span></p>
          </div>
        </article>
        <article className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-soft dark:border-white/[0.07] dark:bg-[#1d1e2b]">
          <span className="grid size-9 place-items-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-400/10 dark:text-amber-300">
            <Sparkles size={17} />
          </span>
          <div>
            <p className="text-[10px] text-slate-400">Open work</p>
            <p className="mt-0.5 text-lg font-bold">{totalTasks - finishedTasks}</p>
          </div>
        </article>
      </section>

      {data.projects.length ? (
        <section aria-label="All projects" className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
          {data.projects.map((project) => {
            const tasks = data.tasks.filter((task) => task.projectId === project.id);
            const completed = tasks.filter((task) => task.status === "done").length;
            const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
            return (
              <article
                key={project.id}
                className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-soft transition duration-200 hover:-translate-y-1 hover:shadow-lg dark:border-white/[0.07] dark:bg-[#1d1e2b] dark:hover:border-white/15"
              >
                <div className="h-1" style={{ backgroundColor: project.color }} />
                <div className="p-5">
                  <div className="flex items-start gap-3">
                    <span
                      className="grid size-10 shrink-0 place-items-center rounded-xl"
                      style={{ backgroundColor: `${project.color}20`, color: project.color }}
                    >
                      <FolderKanban size={18} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2 className="truncate text-sm font-bold">{project.name}</h2>
                      <p className="mt-1 line-clamp-2 min-h-[30px] text-[10px] leading-relaxed text-slate-400">
                        {project.description || "A space for related tasks and ideas."}
                      </p>
                    </div>
                    <div className="flex gap-0.5">
                      <button
                        aria-label={`Edit ${project.name}`}
                        onClick={() => {
                          setEditingProject(project);
                          setFormOpen(true);
                        }}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-white/10"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        aria-label={`Delete ${project.name}`}
                        onClick={() => setProjectToDelete(project)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-400/10"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={() => navigate(`/projects/${project.id}`)}
                    className="mt-5 w-full rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                  >
                    <div className="mb-2 flex items-center justify-between text-[10px]">
                      <span className="font-semibold text-slate-600 dark:text-slate-300">Progress</span>
                      <span className="font-semibold text-slate-500">{progress}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                      <div className="h-full rounded-full transition-all" style={{ width: `${progress}%`, backgroundColor: project.color }} />
                    </div>
                  </button>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 dark:border-white/[0.06]">
                    <span className="text-[10px] font-medium text-slate-400">
                      {tasks.length} {tasks.length === 1 ? "task" : "tasks"} · {completed} completed
                    </span>
                    <button
                      onClick={() => navigate(`/projects/${project.id}`)}
                      className="inline-flex items-center gap-1 text-[10px] font-semibold text-indigo-600 transition hover:gap-1.5 dark:text-indigo-300"
                    >
                      Open project <ArrowUpRight size={13} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <div className="rounded-2xl border border-slate-100 bg-white shadow-soft dark:border-white/[0.07] dark:bg-[#1d1e2b]">
          <EmptyState
            title="Start with a project"
            description="Projects are a simple way to bring related tasks together and see your progress."
            action={
              <button onClick={() => setFormOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white">
                <Plus size={14} /> Create a project
              </button>
            }
          />
        </div>
      )}

      <ProjectFormDialog
        open={formOpen}
        project={editingProject}
        busy={isMutating}
        onClose={() => {
          setFormOpen(false);
          setEditingProject(undefined);
        }}
        onSave={saveProject}
      />
      <ConfirmDialog
        open={Boolean(projectToDelete)}
        title="Delete this project?"
        description={`“${projectToDelete?.name ?? ""}” will be deleted. Its tasks will stay in your workspace without a project.`}
        busy={deleteProject.isPending}
        onCancel={() => setProjectToDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
