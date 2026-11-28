import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Bell,
  ChevronDown,
  ClipboardCheck,
  FileBarChart,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  Users,
  X,
} from "lucide-react";
import { useTheme } from "../theme/ThemeProvider";

const navigation = [
  { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  { label: "Employees", to: "/employees", icon: Users },
  { label: "Attendance", to: "/attendance", icon: ClipboardCheck },
  { label: "Reports", to: "/reports", icon: FileBarChart },
];

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate(`/employees${search.trim() ? `?search=${encodeURIComponent(search.trim())}` : ""}`);
    setMobileOpen(false);
  }

  return (
    <div className="min-h-screen bg-[#f7f9fc] text-[#172033] dark:bg-[#101722] dark:text-[#edf2f7]">
      {mobileOpen && (
        <button aria-label="Close navigation menu" className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[248px] flex-col border-r border-slate-200 bg-white px-4 py-6 transition-transform dark:border-white/10 dark:bg-[#151e2b] lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="mb-10 flex items-center justify-between px-2">
          <NavLink to="/dashboard" className="flex items-center gap-2.5" onClick={() => setMobileOpen(false)}>
            <span className="grid size-9 place-items-center rounded-xl bg-[#1769e0] text-white shadow-lg shadow-blue-200/60 dark:shadow-none"><ClipboardCheck size={19} strokeWidth={2.5} /></span>
            <span className="font-[Manrope] text-[19px] font-extrabold tracking-[-0.06em]">Attend<span className="text-[#1769e0]">ly</span></span>
          </NavLink>
          <button className="rounded-lg p-2 text-slate-500 lg:hidden" aria-label="Close navigation" onClick={() => setMobileOpen(false)}><X size={18} /></button>
        </div>
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">Workspace</p>
        <nav aria-label="Main navigation" className="space-y-1">
          {navigation.map(({ label, to, icon: Icon }) => (
            <NavLink key={to} to={to} onClick={() => setMobileOpen(false)} className={({ isActive }) => `flex h-11 items-center gap-3 rounded-xl px-3 text-[13px] font-semibold transition ${isActive ? "bg-blue-50 text-[#1769e0] dark:bg-blue-400/10 dark:text-blue-300" : "text-slate-500 hover:bg-slate-50 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white"}`}>
              <Icon size={18} strokeWidth={1.9} />{label}
              {label === "Attendance" && <span className="ml-auto rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">Live</span>}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto">
          <div className="mb-4 rounded-2xl bg-[#eef5ff] p-4 dark:bg-blue-400/10">
            <p className="text-xs font-bold text-[#1769e0]">Need a hand?</p>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">Visit the help center to learn more about Attendly.</p>
            <button className="mt-3 text-[11px] font-bold text-[#1769e0]">Open help center →</button>
          </div>
          <NavLink to="/settings" onClick={() => setMobileOpen(false)} className={({ isActive }) => `flex h-10 items-center gap-3 rounded-xl px-3 text-[13px] font-semibold ${isActive ? "bg-blue-50 text-[#1769e0]" : "text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-white/5"}`}><Settings size={17} />Settings</NavLink>
          <button className="mt-2 flex w-full items-center gap-3 rounded-xl p-2.5 text-left hover:bg-slate-50 dark:hover:bg-white/5">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 text-xs font-bold text-white">AJ</span>
            <span className="min-w-0 flex-1"><span className="block truncate text-xs font-bold">Alex Johnson</span><span className="block truncate text-[10px] text-slate-400">Administrator</span></span>
            <ChevronDown size={15} className="text-slate-400" />
          </button>
        </div>
      </aside>
      <div className="min-h-screen lg:pl-[248px]">
        <header className="sticky top-0 z-20 flex h-[72px] items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur-xl dark:border-white/10 dark:bg-[#151e2b]/90 sm:px-7 lg:px-9">
          <button className="rounded-lg p-2 text-slate-500 lg:hidden" aria-label="Open navigation menu" onClick={() => setMobileOpen(true)}><Menu size={19} /></button>
          <form onSubmit={submitSearch} role="search" className="relative max-w-[390px] flex-1">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search employees" placeholder="Search employees..." className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-4 text-xs outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-100 dark:border-white/10 dark:bg-white/5 dark:focus:bg-white/10" />
          </form>
          <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
            <button onClick={toggleTheme} aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`} className="grid size-9 place-items-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10">{theme === "light" ? <Moon size={17} /> : <Sun size={17} />}</button>
            <button aria-label="Help and support" className="hidden size-9 place-items-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-300 sm:grid"><HelpCircle size={17} /></button>
            <button aria-label="Notifications" className="relative grid size-9 place-items-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-300"><Bell size={17} /><span className="absolute right-[7px] top-[7px] size-1.5 rounded-full bg-rose-500 ring-2 ring-white dark:ring-[#151e2b]" /></button>
            <button className="hidden items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-[11px] font-bold text-slate-600 dark:border-white/10 dark:text-slate-300 sm:flex"><LogOut size={14} />Sign out</button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1480px] px-4 py-6 sm:px-7 sm:py-8 lg:px-9"><Outlet /></main>
      </div>
    </div>
  );
}
