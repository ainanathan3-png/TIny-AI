import { Moon, Palette, Sun } from "lucide-react";
import { useTheme } from "../../app/theme/ThemeProvider";

export function SettingsPage() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="mx-auto max-w-[860px] space-y-7">
      <div>
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-indigo-500">
          Make it yours
        </p>
        <h1 className="font-[Manrope] text-[27px] font-extrabold tracking-[-0.055em] sm:text-[30px]">
          Settings
        </h1>
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
          Adjust your workspace preferences.
        </p>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-soft dark:border-white/[0.07] dark:bg-[#1d1e2b]">
        <div className="flex items-start gap-3.5 border-b border-slate-100 p-5 dark:border-white/[0.06]">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-400/10 dark:text-indigo-300">
            <Palette size={17} />
          </span>
          <div>
            <h2 className="text-sm font-bold">Appearance</h2>
            <p className="mt-1 text-[10px] leading-relaxed text-slate-400">
              Choose the look that feels comfortable for your workspace.
            </p>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold">Color theme</p>
            <p className="mt-1 text-[10px] text-slate-400">
              Your choice is saved on this device.
            </p>
          </div>
          <div className="flex w-fit rounded-xl bg-slate-100 p-1 dark:bg-white/[0.06]">
            <button
              onClick={() => {
                if (theme === "dark") toggleTheme();
              }}
              aria-pressed={theme === "light"}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[10px] font-semibold transition ${
                theme === "light"
                  ? "bg-white text-indigo-600 shadow-sm dark:bg-white/10 dark:text-indigo-300"
                  : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              <Sun size={13} /> Light
            </button>
            <button
              onClick={() => {
                if (theme === "light") toggleTheme();
              }}
              aria-pressed={theme === "dark"}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[10px] font-semibold transition ${
                theme === "dark"
                  ? "bg-white text-indigo-600 shadow-sm dark:bg-white/10 dark:text-indigo-300"
                  : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              <Moon size={13} /> Dark
            </button>
          </div>
        </div>
      </section>

      <div className="rounded-xl border border-slate-100 bg-white/70 px-4 py-3.5 text-[10px] leading-relaxed text-slate-500 dark:border-white/[0.06] dark:bg-white/[0.02] dark:text-slate-400">
        <strong className="font-semibold text-slate-700 dark:text-slate-200">Attendance preferences.</strong>{" "}
        Theme changes are saved on this device and apply across the dashboard.
      </div>
    </div>
  );
}
