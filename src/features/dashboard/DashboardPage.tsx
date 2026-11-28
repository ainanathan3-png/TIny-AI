import { useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Download,
  MoreHorizontal,
  Plus,
  UserCheck,
  UserMinus,
  Users,
} from "lucide-react";

type Status = "Present" | "Late" | "Absent" | "On leave";
type Employee = { id: number; name: string; role: string; initials: string; color: string; status: Status; checkIn: string; checkOut: string; };

const initialEmployees: Employee[] = [
  { id: 1, name: "Olivia Martin", role: "Product Designer", initials: "OM", color: "bg-rose-100 text-rose-600", status: "Present", checkIn: "08:42 AM", checkOut: "—" },
  { id: 2, name: "Ethan Williams", role: "Software Engineer", initials: "EW", color: "bg-blue-100 text-blue-600", status: "Present", checkIn: "08:55 AM", checkOut: "—" },
  { id: 3, name: "Sophia Anderson", role: "Marketing Manager", initials: "SA", color: "bg-amber-100 text-amber-600", status: "Late", checkIn: "09:27 AM", checkOut: "—" },
  { id: 4, name: "Noah Thompson", role: "Frontend Developer", initials: "NT", color: "bg-emerald-100 text-emerald-600", status: "Absent", checkIn: "—", checkOut: "—" },
  { id: 5, name: "Ava Rodriguez", role: "HR Specialist", initials: "AR", color: "bg-violet-100 text-violet-600", status: "On leave", checkIn: "—", checkOut: "—" },
  { id: 6, name: "Liam Johnson", role: "Account Executive", initials: "LJ", color: "bg-cyan-100 text-cyan-600", status: "Present", checkIn: "08:31 AM", checkOut: "—" },
];

const statusStyles: Record<Status, string> = {
  Present: "bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300",
  Late: "bg-amber-50 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300",
  Absent: "bg-rose-50 text-rose-700 dark:bg-rose-400/10 dark:text-rose-300",
  "On leave": "bg-blue-50 text-blue-700 dark:bg-blue-400/10 dark:text-blue-300",
};

function Metric({ label, value, detail, icon: Icon, tone, trend }: { label: string; value: string; detail: string; icon: typeof Users; tone: string; trend?: string }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/[0.07] dark:bg-[#151e2b]">
      <div className="flex items-start justify-between"><span className={`grid size-10 place-items-center rounded-xl ${tone}`}><Icon size={18} /></span>{trend && <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600"><ArrowUpRight size={13} />{trend}</span>}</div>
      <p className="mt-4 text-[11px] font-semibold text-slate-500 dark:text-slate-400">{label}</p>
      <p className="mt-1 font-[Manrope] text-[28px] font-extrabold tracking-[-0.06em]">{value}</p>
      <p className="mt-1 text-[10px] text-slate-400">{detail}</p>
    </article>
  );
}

export function DashboardPage() {
  const [employees, setEmployees] = useState(initialEmployees);
  const [filter, setFilter] = useState<"All" | Status>("All");
  const [notice, setNotice] = useState("");
  const today = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date());
  const visibleEmployees = useMemo(() => filter === "All" ? employees : employees.filter((employee) => employee.status === filter), [employees, filter]);
  const counts = { present: employees.filter((employee) => employee.status === "Present").length, late: employees.filter((employee) => employee.status === "Late").length, absent: employees.filter((employee) => employee.status === "Absent").length, leave: employees.filter((employee) => employee.status === "On leave").length };

  function checkIn(id: number) {
    setEmployees((current) => current.map((employee) => employee.id === id ? { ...employee, status: "Present", checkIn: new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit" }).format(new Date()) } : employee));
    setNotice("Attendance updated successfully.");
    window.setTimeout(() => setNotice(""), 2500);
  }

  return (
    <div className="space-y-7">
      {notice && <div className="fixed right-5 top-20 z-50 flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-xs font-semibold text-white shadow-xl"><CheckCircle2 size={16} className="text-emerald-400" />{notice}</div>}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="mb-2 text-[10px] font-bold uppercase tracking-[0.15em] text-[#1769e0]">Today, {today}</p><h1 className="font-[Manrope] text-[28px] font-extrabold tracking-[-0.06em] sm:text-[32px]">Good morning, Alex <span aria-hidden="true">👋</span></h1><p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">Here&apos;s what&apos;s happening with your team today.</p></div>
        <div className="flex gap-2"><button className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600 shadow-sm dark:border-white/10 dark:bg-[#151e2b] dark:text-slate-300"><Download size={15} />Export</button><button className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#1769e0] px-4 text-xs font-bold text-white shadow-lg shadow-blue-200/50 transition hover:bg-blue-700 dark:shadow-none"><Plus size={16} />Add employee</button></div>
      </div>

      <section aria-label="Attendance summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Total employees" value="48" detail="Across all departments" icon={Users} tone="bg-blue-50 text-blue-600 dark:bg-blue-400/10" trend="+4.2%" />
        <Metric label="Present today" value="42" detail="87.5% attendance rate" icon={UserCheck} tone="bg-emerald-50 text-emerald-600 dark:bg-emerald-400/10" trend="+2.1%" />
        <Metric label="Late arrivals" value="3" detail="6.3% of total employees" icon={Clock3} tone="bg-amber-50 text-amber-600 dark:bg-amber-400/10" />
        <Metric label="Absent today" value="3" detail="1 on approved leave" icon={UserMinus} tone="bg-rose-50 text-rose-600 dark:bg-rose-400/10" />
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.8fr)]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/[0.07] dark:bg-[#151e2b]">
          <div className="flex items-start justify-between"><div><h2 className="text-sm font-bold">Attendance overview</h2><p className="mt-1 text-[10px] text-slate-400">Weekly attendance rate</p></div><button className="flex items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-2 text-[10px] font-semibold text-slate-500 dark:border-white/10 dark:text-slate-300">This week <ChevronDown /></button></div>
          <div className="mt-6 flex h-[180px] items-end gap-3 sm:gap-6">
            {[82, 91, 87, 94, 88, 96, 91].map((height, index) => <div key={index} className="flex flex-1 flex-col items-center gap-2"><div className="relative flex h-[145px] w-full items-end rounded-t-lg bg-slate-50 dark:bg-white/5"><div className={`w-full rounded-t-lg ${index === 5 ? "bg-[#1769e0]" : "bg-blue-100 dark:bg-blue-400/20"}`} style={{ height: `${height}%` }} /></div><span className={`text-[10px] font-semibold ${index === 5 ? "text-[#1769e0]" : "text-slate-400"}`}>{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][index]}</span></div>)}
          </div>
          <div className="mt-5 flex flex-wrap gap-5 border-t border-slate-100 pt-4 text-[10px] text-slate-500 dark:border-white/10"><span className="flex items-center gap-2"><i className="size-2 rounded-full bg-[#1769e0]" />Today</span><span className="flex items-center gap-2"><i className="size-2 rounded-full bg-blue-100" />Previous days</span><span className="ml-auto font-bold text-slate-700 dark:text-slate-200">91.4% average</span></div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/[0.07] dark:bg-[#151e2b]"><div className="flex items-center justify-between"><div><h2 className="text-sm font-bold">Today&apos;s breakdown</h2><p className="mt-1 text-[10px] text-slate-400">Real-time team status</p></div><CalendarDays size={18} className="text-slate-400" /></div><div className="relative mx-auto mt-7 grid size-40 place-items-center rounded-full" style={{ background: "conic-gradient(#1769e0 0 75%, #f5b940 75% 81%, #f16b6b 81% 87%, #dbeafe 87% 100%)" }}><div className="grid size-28 place-items-center rounded-full bg-white dark:bg-[#151e2b]"><span className="font-[Manrope] text-2xl font-extrabold">87.5%</span></div></div><div className="mt-6 grid grid-cols-2 gap-3">{[["Present", counts.present, "bg-blue-500"], ["Late", counts.late, "bg-amber-400"], ["Absent", counts.absent, "bg-rose-400"], ["On leave", counts.leave, "bg-blue-100"]].map(([label, count, color]) => <div key={label as string} className="flex items-center gap-2 text-[10px] text-slate-500"><i className={`size-2 rounded-full ${color}`} /><span>{label}</span><b className="ml-auto text-slate-800 dark:text-slate-200">{count}</b></div>)}</div></div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-white/[0.07] dark:bg-[#151e2b]">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between dark:border-white/10"><div><h2 className="text-sm font-bold">Today&apos;s attendance</h2><p className="mt-1 text-[10px] text-slate-400">Track employee check-ins and status</p></div><div className="flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-white/5">{(["All", "Present", "Late", "Absent"] as const).map((item) => <button key={item} onClick={() => setFilter(item)} className={`rounded-lg px-3 py-1.5 text-[10px] font-bold transition ${filter === item ? "bg-white text-[#1769e0] shadow-sm dark:bg-[#263449]" : "text-slate-500"}`}>{item}</button>)}</div></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left"><thead><tr className="border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:border-white/10"><th className="px-5 py-3">Employee</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Check in</th><th className="px-4 py-3">Check out</th><th className="px-5 py-3 text-right">Action</th></tr></thead><tbody className="divide-y divide-slate-100 dark:divide-white/10">{visibleEmployees.map((employee) => <tr key={employee.id} className="transition hover:bg-slate-50/80 dark:hover:bg-white/[0.03]"><td className="px-5 py-3.5"><div className="flex items-center gap-3"><span className={`grid size-9 place-items-center rounded-full text-[10px] font-extrabold ${employee.color}`}>{employee.initials}</span><span><span className="block text-xs font-bold">{employee.name}</span><span className="mt-0.5 block text-[10px] text-slate-400">{employee.role}</span></span></div></td><td className="px-4 py-3.5"><span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${statusStyles[employee.status]}`}><i className="size-1.5 rounded-full bg-current" />{employee.status}</span></td><td className="px-4 py-3.5 text-xs font-medium text-slate-600 dark:text-slate-300">{employee.checkIn}</td><td className="px-4 py-3.5 text-xs font-medium text-slate-400">{employee.checkOut}</td><td className="px-5 py-3.5 text-right">{employee.status === "Absent" ? <button onClick={() => checkIn(employee.id)} className="rounded-lg border border-blue-200 px-2.5 py-1.5 text-[10px] font-bold text-[#1769e0] hover:bg-blue-50 dark:border-blue-400/30 dark:hover:bg-blue-400/10">Mark present</button> : <button aria-label={`More actions for ${employee.name}`} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"><MoreHorizontal size={16} /></button>}</td></tr>)}</tbody></table></div>
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3.5 dark:border-white/10"><span className="text-[10px] text-slate-400">Showing {visibleEmployees.length} of 48 employees</span><button className="text-[10px] font-bold text-[#1769e0]">View all attendance <ArrowDownRight size={13} className="ml-1 inline" /></button></div>
      </section>
    </div>
  );
}

function ChevronDown() { return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6" /></svg>; }
