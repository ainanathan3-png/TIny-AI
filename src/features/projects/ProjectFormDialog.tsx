import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import type { NewProject, Project } from "../../types/models";

const colors = ["#8b7cf6", "#35b99a", "#f4ad52", "#ef7896", "#54a8e8", "#8c9aab"];
const inputClass =
  "mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-100 dark:focus:border-indigo-400/40 dark:focus:ring-indigo-500/10";

export function ProjectFormDialog({
  open,
  project,
  busy,
  onClose,
  onSave,
}: {
  open: boolean;
  project?: Project;
  busy: boolean;
  onClose: () => void;
  onSave: (input: NewProject) => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState(colors[0]);

  useEffect(() => {
    if (!open) return;
    setName(project?.name ?? "");
    setDescription(project?.description ?? "");
    setColor(project?.color ?? colors[0]);
  }, [open, project]);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !busy) onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [busy, onClose, open]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave({ name: name.trim(), description: description.trim(), color });
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 p-4 backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !busy) onClose();
          }}
        >
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-dialog-title"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            className="w-full max-w-[460px] rounded-2xl bg-white p-5 shadow-2xl sm:p-6 dark:bg-[#232433]"
          >
            <div className="mb-5 flex items-start justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-indigo-500">
                  Project setup
                </p>
                <h2 id="project-dialog-title" className="mt-1 text-lg font-bold">
                  {project ? "Edit project" : "Create a project"}
                </h2>
              </div>
              <button
                disabled={busy}
                onClick={onClose}
                aria-label="Close project form"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X size={17} />
              </button>
            </div>
            <form onSubmit={submit} className="space-y-4">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Project name <span className="text-rose-500">*</span>
                <input
                  autoFocus
                  required
                  maxLength={70}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="e.g. Website redesign"
                  className={inputClass}
                />
              </label>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Description <span className="font-normal text-slate-400">(optional)</span>
                <textarea
                  rows={3}
                  maxLength={240}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="What are you working toward?"
                  className="mt-1.5 w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-100 dark:focus:border-indigo-400/40 dark:focus:ring-indigo-500/10"
                />
              </label>
              <fieldset>
                <legend className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Project color
                </legend>
                <div className="mt-2.5 flex flex-wrap gap-2.5">
                  {colors.map((option) => (
                    <button
                      key={option}
                      type="button"
                      aria-label={`Choose project color ${option}`}
                      aria-pressed={color === option}
                      onClick={() => setColor(option)}
                      className={`grid size-7 place-items-center rounded-full transition ${
                        color === option ? "ring-2 ring-indigo-400 ring-offset-2 dark:ring-offset-[#232433]" : ""
                      }`}
                      style={{ backgroundColor: option }}
                    >
                      {color === option && <span className="size-1.5 rounded-full bg-white" />}
                    </button>
                  ))}
                </div>
              </fieldset>
              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-white/10">
                <button
                  type="button"
                  disabled={busy}
                  onClick={onClose}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy || !name.trim()}
                  className="rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busy ? "Saving..." : project ? "Save changes" : "Create project"}
                </button>
              </div>
            </form>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
