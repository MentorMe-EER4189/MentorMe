"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export type Person = {
	id: string;
	email: string | null;
	first_name: string | null;
	last_name: string | null;
	mobile: string | null;
	date_of_birth: string | null;
	gender: string | null;
	district: string | null;
	role: "mentee" | "mentor" | "admin";
	mentor_status: "pending" | "approved" | "rejected" | null;
	mentor_title: string | null;
	mentor_category: string | null;
	mentor_bio: string | null;
	created_at: string;
};
export type AdminMentor = {
	id: string;
	user_id: string | null;
	name: string;
	role: string;
	category: string;
	rating: number;
	active: boolean;
};
export type AdminSession = {
	id: string;
	user_id: string;
	mentor_id: string;
	scheduled_at: string;
	topic: string | null;
	status: "pending" | "confirmed" | "completed" | "cancelled";
	created_at: string;
};

type Tab = "overview" | "applications" | "users" | "mentors" | "sessions";
type Sort = "newest" | "oldest" | "name";

const PAGE_SIZE = 10;

const fullName = (p: Person) => [p.first_name, p.last_name].filter(Boolean).join(" ") || "Unnamed";
const initialsOf = (name: string) => name.split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?";
const fmt = (iso: string) =>
	new Date(iso).toLocaleString("en-LK", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Colombo" });
const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });

const COLORS = ["bg-rose-200", "bg-sky-200", "bg-amber-200", "bg-emerald-200", "bg-violet-200"];
const colorOf = (s: string) => COLORS[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length];

const ROLE_STYLE: Record<Person["role"], string> = {
	mentee: "bg-sky-400/10 text-sky-300",
	mentor: "bg-emerald-400/10 text-emerald-300",
	admin: "bg-orange-400/10 text-orange-300",
};
const APP_STYLE: Record<string, string> = {
	pending: "bg-amber-400/10 text-amber-300",
	approved: "bg-emerald-400/10 text-emerald-300",
	rejected: "bg-red-400/10 text-red-300",
};
const SESSION_STYLE: Record<AdminSession["status"], string> = {
	pending: "bg-amber-400/10 text-amber-300",
	confirmed: "bg-emerald-400/10 text-emerald-300",
	completed: "bg-sky-400/10 text-sky-300",
	cancelled: "bg-white/5 text-white/40",
};

const inputClass =
	"rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm outline-none transition placeholder:text-white/25 focus:border-orange-400";
const card = "rounded-2xl border border-white/[0.08] bg-[#121212] p-4 sm:p-5";
const rowClass = "flex flex-wrap items-center gap-3.5 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3.5";
const chip = (on: boolean) =>
	`rounded-full border px-3.5 py-2 text-xs capitalize transition ${
		on ? "border-orange-400 bg-orange-400/10 text-orange-300" : "border-white/10 text-white/55 hover:border-white/25"
	}`;

function tally(values: (string | null | undefined)[]) {
	const m = new Map<string, number>();
	values.forEach((v) => {
		if (v) m.set(v, (m.get(v) ?? 0) + 1);
	});
	return [...m].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
}

// CSV cells: quote everything and neutralise spreadsheet formulas (but keep +94 phone numbers intact)
function csvCell(v: string | null) {
	let s = v ?? "";
	const isPhone = /^\+\d[\d\s-]*$/.test(s);
	if (!isPhone && /^[=+\-@\t\r]/.test(s)) s = "'" + s;
	return `"${s.replace(/"/g, '""')}"`;
}

function exportCsv(rows: Person[]) {
	const head = ["Name", "Email", "Mobile", "District", "Gender", "Date of birth", "Role", "Application", "Joined"];
	const lines = rows.map((p) =>
		[fullName(p), p.email, p.mobile, p.district, p.gender, p.date_of_birth, p.role, p.mentor_status, p.created_at].map(csvCell).join(",")
	);
	const csv = "\ufeff" + [head.map(csvCell).join(","), ...lines].join("\n");
	const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
	const a = document.createElement("a");
	a.href = url;
	a.download = `mentorme-users-${dayKey(new Date())}.csv`;
	a.click();
	URL.revokeObjectURL(url);
}

function Avatar({ name }: { name: string }) {
	return (
		<div className={`grid h-11 w-11 shrink-0 place-items-center rounded-[14px] text-sm font-bold text-black ${colorOf(name)}`}>
			{initialsOf(name)}
		</div>
	);
}

function Badge({ className, children }: { className: string; children: ReactNode }) {
	return <span className={`rounded-full px-2.5 py-1 text-[10px] capitalize ${className}`}>{children}</span>;
}

function Stat({ label, value }: { label: string; value: string | number }) {
	return (
		<div className={card}>
			<p className="text-2xl font-semibold text-orange-400">{value}</p>
			<p className="mt-1.5 text-xs text-white/45">{label}</p>
		</div>
	);
}

function Columns({ data }: { data: { label: string; value: number }[] }) {
	const max = Math.max(1, ...data.map((d) => d.value));
	return (
		<div className="flex gap-1.5">
			{data.map((d) => (
				<div key={d.label} className="flex flex-1 flex-col items-center gap-1.5">
					<span className="h-3 text-[10px] text-white/45">{d.value || ""}</span>
					<div className="flex h-24 w-full items-end">
						<div className="w-full rounded-t-md bg-orange-400/80" style={{ height: `${(d.value / max) * 100}%`, minHeight: d.value ? 4 : 2 }} />
					</div>
					<span className="text-[9px] text-white/35">{d.label}</span>
				</div>
			))}
		</div>
	);
}

function HBars({ data, empty }: { data: { label: string; value: number }[]; empty: string }) {
	const max = Math.max(1, ...data.map((d) => d.value));
	if (data.length === 0) return <p className="text-sm text-white/45">{empty}</p>;
	return (
		<ul className="space-y-3">
			{data.map((d) => (
				<li key={d.label}>
					<div className="mb-1 flex justify-between text-xs">
						<span className="capitalize text-white/70">{d.label}</span>
						<span className="text-white/45">{d.value}</span>
					</div>
					<div className="h-2 overflow-hidden rounded-full bg-white/10">
						<div className="h-full rounded-full bg-orange-400" style={{ width: `${(d.value / max) * 100}%` }} />
					</div>
				</li>
			))}
		</ul>
	);
}

function Pager({ page, pages, onChange }: { page: number; pages: number; onChange: (p: number) => void }) {
	if (pages <= 1) return null;
	const btn = "rounded-full border border-white/15 px-3.5 py-2 transition hover:border-orange-400 disabled:opacity-40";
	return (
		<div className="flex items-center justify-between pt-2 text-xs text-white/45">
			<button className={btn} disabled={page === 0} onClick={() => onChange(page - 1)}>← Prev</button>
			<span>Page {page + 1} of {pages}</span>
			<button className={btn} disabled={page >= pages - 1} onClick={() => onChange(page + 1)}>Next →</button>
		</div>
	);
}

function Detail({ label, value }: { label: string; value: string | null | undefined }) {
	return (
		<div className="flex justify-between gap-4 py-2 text-xs">
			<dt className="text-white/40">{label}</dt>
			<dd className="break-all text-right">{value || "—"}</dd>
		</div>
	);
}

export default function AdminClient(props: {
	meId: string;
	people: Person[];
	mentors: AdminMentor[];
	sessions: AdminSession[];
	signOut: () => Promise<void>;
}) {
	const { meId, people, mentors, sessions, signOut } = props;
	const router = useRouter();
	const supabase = createClient();

	const [tab, setTab] = useState<Tab>("overview");
	const [error, setError] = useState("");
	const [notice, setNotice] = useState("");
	const [busyKey, setBusyKey] = useState<string | null>(null);
	const [confirmKey, setConfirmKey] = useState<string | null>(null);
	const [selectedId, setSelectedId] = useState<string | null>(null);

	const [userQuery, setUserQuery] = useState("");
	const [roleFilter, setRoleFilter] = useState<"all" | Person["role"]>("all");
	const [sort, setSort] = useState<Sort>("newest");
	const [userPage, setUserPage] = useState(0);

	const [mentorQuery, setMentorQuery] = useState("");
	const [mentorPage, setMentorPage] = useState(0);

	const [sessionQuery, setSessionQuery] = useState("");
	const [sessionStatus, setSessionStatus] = useState<"all" | AdminSession["status"]>("all");
	const [sessionPage, setSessionPage] = useState(0);

	const personById = useMemo(() => new Map(people.map((p) => [p.id, p])), [people]);
	const mentorById = useMemo(() => new Map(mentors.map((m) => [m.id, m])), [mentors]);
	const menteeName = (id: string) => {
		const p = personById.get(id);
		return p ? fullName(p) : "Unknown user";
	};

	const pending = useMemo(
		() => people.filter((p) => p.mentor_status === "pending").sort((a, b) => a.created_at.localeCompare(b.created_at)),
		[people]
	);
	const rejected = useMemo(() => people.filter((p) => p.mentor_status === "rejected"), [people]);

	const now = Date.now();
	const upcomingCount = sessions.filter((s) => (s.status === "pending" || s.status === "confirmed") && new Date(s.scheduled_at).getTime() > now).length;
	const newThisWeek = people.filter((p) => now - new Date(p.created_at).getTime() < 7 * 86400000).length;

	const signupsByDay = useMemo(() => {
		const days = Array.from({ length: 14 }, (_, i) => dayKey(new Date(Date.now() - (13 - i) * 86400000)));
		const counts = new Map(days.map((d) => [d, 0]));
		people.forEach((p) => {
			const k = dayKey(new Date(p.created_at));
			if (counts.has(k)) counts.set(k, (counts.get(k) ?? 0) + 1);
		});
		return days.map((d) => ({ label: d.slice(5), value: counts.get(d) ?? 0 }));
	}, [people]);

	const sessionsByStatus = useMemo(() => tally(sessions.map((s) => s.status)), [sessions]);
	const mentorsByCategory = useMemo(() => tally(mentors.map((m) => m.category)), [mentors]);
	const topDistricts = useMemo(() => tally(people.map((p) => p.district)).slice(0, 5), [people]);

	const sessionStats = useMemo(() => {
		const m = new Map<string, { total: number; completed: number }>();
		sessions.forEach((s) => {
			const cur = m.get(s.mentor_id) ?? { total: 0, completed: 0 };
			cur.total++;
			if (s.status === "completed") cur.completed++;
			m.set(s.mentor_id, cur);
		});
		return m;
	}, [sessions]);

	const filteredUsers = useMemo(() => {
		const q = userQuery.trim().toLowerCase();
		const list = people.filter(
			(p) =>
				(roleFilter === "all" || p.role === roleFilter) &&
				`${fullName(p)} ${p.email ?? ""} ${p.district ?? ""} ${p.mobile ?? ""}`.toLowerCase().includes(q)
		);
		return [...list].sort((a, b) =>
			sort === "newest" ? b.created_at.localeCompare(a.created_at)
			: sort === "oldest" ? a.created_at.localeCompare(b.created_at)
			: fullName(a).localeCompare(fullName(b))
		);
	}, [people, userQuery, roleFilter, sort]);

	const filteredMentors = useMemo(() => {
		const q = mentorQuery.trim().toLowerCase();
		return mentors.filter((m) => `${m.name} ${m.role} ${m.category}`.toLowerCase().includes(q));
	}, [mentors, mentorQuery]);

	const filteredSessions = useMemo(() => {
		const q = sessionQuery.trim().toLowerCase();
		return sessions.filter((s) => {
			const mentor = mentorById.get(s.mentor_id)?.name ?? "";
			const mentee = personById.get(s.user_id);
			const menteeText = mentee ? fullName(mentee) : "";
			return (sessionStatus === "all" || s.status === sessionStatus) && `${mentor} ${menteeText} ${s.topic ?? ""}`.toLowerCase().includes(q);
		});
	}, [sessions, sessionQuery, sessionStatus, mentorById, personById]);

	const pageCount = (n: number) => Math.max(1, Math.ceil(n / PAGE_SIZE));
	const userPages = pageCount(filteredUsers.length);
	const mentorPages = pageCount(filteredMentors.length);
	const sessionPages = pageCount(filteredSessions.length);
	const uPage = Math.min(userPage, userPages - 1);
	const mPage = Math.min(mentorPage, mentorPages - 1);
	const sPage = Math.min(sessionPage, sessionPages - 1);
	const slice = <T,>(list: T[], page: number) => list.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

	async function rpc(key: string, fn: string, args: Record<string, unknown>, success: string) {
		setBusyKey(key);
		setError("");
		setNotice("");
		const { error } = await supabase.rpc(fn, args);
		setBusyKey(null);
		setConfirmKey(null);
		if (error) return setError(error.message);
		setNotice(success);
		router.refresh();
	}

	// Button that needs a second click to confirm when `confirm` is given
	function act(key: string, label: string, run: () => void, o: { primary?: boolean; confirm?: string } = {}) {
		const waiting = confirmKey === key;
		const style = waiting
			? "border border-red-400 text-red-400"
			: o.primary
				? "bg-orange-400 font-semibold text-black hover:bg-orange-300"
				: "border border-white/15 hover:border-orange-400 hover:text-orange-300";
		return (
			<button
				key={key}
				disabled={busyKey !== null}
				onBlur={() => setConfirmKey((k) => (k === key ? null : k))}
				onClick={() => (o.confirm && !waiting ? setConfirmKey(key) : run())}
				className={`rounded-full px-4 py-2 text-xs transition disabled:opacity-50 ${style}`}
			>
				{busyKey === key ? "Working..." : waiting ? o.confirm : label}
			</button>
		);
	}

	const approve = (id: string) => rpc(`approve:${id}`, "approve_mentor", { target: id }, "Mentor approved. They now have mentor access.");
	const reject = (id: string) => rpc(`reject:${id}`, "reject_mentor", { target: id }, "Application rejected.");
	const reopen = (id: string) => rpc(`reopen:${id}`, "admin_reopen_application", { target: id }, "Application moved back to pending.");
	const setRole = (id: string, role: "mentee" | "admin") =>
		rpc(`role:${id}`, "admin_set_role", { target: id, new_role: role }, role === "admin" ? "User is now an admin." : "Admin access removed.");
	const cancelSession = (id: string) => rpc(`cancel:${id}`, "admin_cancel_session", { target: id }, "Session cancelled.");
	const setMentorActive = (id: string, active: boolean) =>
		rpc(`active:${id}`, "admin_set_mentor_active", { target: id, make_active: active }, active ? "Mentor reactivated." : "Mentor suspended and future sessions cancelled.");

	const selected = selectedId ? personById.get(selectedId) : undefined;
	const selectedMentor = selected ? mentors.find((m) => m.user_id === selected.id) : undefined;

	const tabs: { id: Tab; label: string; count?: number }[] = [
		{ id: "overview", label: "Overview" },
		{ id: "applications", label: "Applications", count: pending.length },
		{ id: "users", label: "Users" },
		{ id: "mentors", label: "Mentors" },
		{ id: "sessions", label: "Sessions" },
	];

	return (
		<main className="min-h-dvh bg-[#090909] text-white selection:bg-orange-400 selection:text-black">
			<header className="sticky top-0 z-20 border-b border-white/[0.07] bg-[#090909]/90 backdrop-blur">
				<div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
					<Link href="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
						<span className="grid h-8 w-8 place-items-center rounded-lg bg-orange-400 font-black text-black">m</span>
						mentor<span className="-ml-2 text-orange-400">me</span>
						<span className="ml-2 rounded-full bg-orange-400/10 px-2.5 py-1 text-[10px] font-medium text-orange-300">Admin</span>
					</Link>
					<form action={signOut}>
						<button className="rounded-full border border-white/15 px-4 py-2 text-xs transition hover:border-orange-400 hover:bg-orange-400 hover:text-black">Log out</button>
					</form>
				</div>
				<nav aria-label="Admin dashboard" className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-3 sm:px-6">
					{tabs.map((t) => (
						<button
							key={t.id}
							onClick={() => { setTab(t.id); setError(""); setNotice(""); setConfirmKey(null); }}
							className={`flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm transition ${
								tab === t.id ? "bg-orange-400 font-semibold text-black" : "text-white/55 hover:text-white"
							}`}
						>
							{t.label}
							{!!t.count && (
								<span className={`rounded-full px-1.5 text-[10px] ${tab === t.id ? "bg-black/20" : "bg-orange-400/20 text-orange-300"}`}>{t.count}</span>
							)}
						</button>
					))}
				</nav>
			</header>

			<div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
				{error && <p className="mb-5 rounded-xl border border-red-400/20 bg-red-400/5 px-4 py-3 text-sm text-red-400">{error}</p>}
				{notice && <p className="mb-5 rounded-xl border border-emerald-400/20 bg-emerald-400/5 px-4 py-3 text-sm text-emerald-400">{notice}</p>}

				{/* ───────── Overview ───────── */}
				{tab === "overview" && (
					<div className="space-y-6">
						<div>
							<h1 className="text-3xl font-semibold tracking-tight">Admin overview</h1>
							<p className="mt-1.5 break-words text-sm text-white/50">
								{pending.length > 0 ? (
									<>
										{pending.length} mentor application{pending.length > 1 ? "s" : ""} waiting for review.{" "}
										<button onClick={() => setTab("applications")} className="text-orange-400">Review now →</button>
									</>
								) : "No mentor applications waiting."}
							</p>
						</div>

						<div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
							<Stat label="Total users" value={people.length} />
							<Stat label="New this week" value={newThisWeek} />
							<Stat label="Approved mentors" value={mentors.length} />
							<Stat label="Pending applications" value={pending.length} />
							<Stat label="Sessions booked" value={sessions.length} />
							<Stat label="Upcoming sessions" value={upcomingCount} />
							<Stat label="Sessions completed" value={sessions.filter((s) => s.status === "completed").length} />
							<Stat label="Suspended mentors" value={mentors.filter((m) => !m.active).length} />
						</div>

						<div className="grid gap-6 lg:grid-cols-2">
							<section className={card}>
								<h2 className="mb-5 font-semibold">Sign-ups, last 14 days</h2>
								<Columns data={signupsByDay} />
							</section>
							<section className={card}>
								<h2 className="mb-5 font-semibold">Sessions by status</h2>
								<HBars data={sessionsByStatus} empty="No sessions yet." />
							</section>
							<section className={card}>
								<h2 className="mb-5 font-semibold">Mentors by category</h2>
								<HBars data={mentorsByCategory} empty="No mentors yet." />
							</section>
							<section className={card}>
								<h2 className="mb-5 font-semibold">Top districts</h2>
								<HBars data={topDistricts} empty="No users yet." />
							</section>
						</div>

						<section className={card}>
							<div className="mb-4 flex items-center justify-between">
								<h2 className="font-semibold">Newest sign-ups</h2>
								<button onClick={() => setTab("users")} className="text-xs text-orange-400">View all →</button>
							</div>
							<div className="space-y-3">
								{people.slice(0, 5).map((p) => (
									<button key={p.id} onClick={() => setSelectedId(p.id)} className={`${rowClass} w-full text-left transition hover:border-orange-400/30`}>
										<Avatar name={fullName(p)} />
										<div className="min-w-0 flex-1">
											<p className="truncate text-sm font-semibold">{fullName(p)}</p>
											<p className="truncate text-xs text-white/45">{p.email} · {fmt(p.created_at)}</p>
										</div>
										<Badge className={ROLE_STYLE[p.role]}>{p.role}</Badge>
									</button>
								))}
								{people.length === 0 && <p className="text-sm text-white/45">No users yet.</p>}
							</div>
						</section>
					</div>
				)}

				{/* ───────── Applications ───────── */}
				{tab === "applications" && (
					<div className="space-y-8">
						<section className="space-y-4">
							<h2 className="font-semibold">Pending mentor applications</h2>
							{pending.length === 0 && <p className="text-sm text-white/45">You’re all caught up. New applications will appear here.</p>}
							{pending.map((p) => (
								<article key={p.id} className={card}>
									<div className="flex flex-wrap items-start gap-4">
										<Avatar name={fullName(p)} />
										<div className="min-w-0 flex-1 basis-60">
											<h3 className="text-sm font-semibold">{fullName(p)}</h3>
											<p className="mt-0.5 text-xs text-white/45">{p.email} · {p.mobile} · {p.district}</p>
											<p className="mt-3 text-sm">
												{p.mentor_title}{" "}
												<span className="rounded-full bg-orange-400/10 px-2.5 py-1 text-xs text-orange-300">{p.mentor_category}</span>
											</p>
											<p className="mt-2 text-sm leading-6 text-white/55">{p.mentor_bio}</p>
											<p className="mt-2 text-[11px] text-white/35">Applied {fmt(p.created_at)}</p>
										</div>
										<div className="flex flex-wrap gap-2">
											{act(`approve:${p.id}`, "Approve", () => approve(p.id), { primary: true })}
											{act(`reject:${p.id}`, "Reject", () => reject(p.id), { confirm: "Confirm reject" })}
										</div>
									</div>
								</article>
							))}
						</section>

						{rejected.length > 0 && (
							<section className="space-y-3">
								<h2 className="font-semibold">Rejected applications</h2>
								{rejected.map((p) => (
									<div key={p.id} className={rowClass}>
										<Avatar name={fullName(p)} />
										<div className="min-w-0 flex-1 basis-52">
											<p className="truncate text-sm font-semibold">{fullName(p)}</p>
											<p className="truncate text-xs text-white/45">{p.email} · {p.mentor_title} · {p.mentor_category}</p>
										</div>
										{act(`reopen:${p.id}`, "Re-open", () => reopen(p.id))}
									</div>
								))}
							</section>
						)}
					</div>
				)}

				{/* ───────── Users ───────── */}
				{tab === "users" && (
					<section className="space-y-5">
						<div className="flex flex-col gap-3 lg:flex-row lg:items-center">
							<input
								value={userQuery}
								onChange={(e) => { setUserQuery(e.target.value); setUserPage(0); }}
								placeholder="Search name, email, mobile or district"
								className={`${inputClass} lg:max-w-sm lg:flex-1`}
							/>
							<div className="flex flex-wrap gap-2">
								{(["all", "mentee", "mentor", "admin"] as const).map((r) => (
									<button key={r} onClick={() => { setRoleFilter(r); setUserPage(0); }} className={chip(roleFilter === r)}>{r}</button>
								))}
							</div>
							<select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={`${inputClass} [color-scheme:dark] lg:ml-auto`}>
								<option value="newest">Newest first</option>
								<option value="oldest">Oldest first</option>
								<option value="name">Name A–Z</option>
							</select>
							<button
								onClick={() => exportCsv(filteredUsers)}
								disabled={filteredUsers.length === 0}
								className="rounded-full border border-white/15 px-4 py-3 text-xs transition hover:border-orange-400 hover:text-orange-300 disabled:opacity-50"
							>
								Export CSV
							</button>
						</div>
						<p className="text-xs text-white/40">{filteredUsers.length} user{filteredUsers.length === 1 ? "" : "s"}</p>
						<div className="space-y-3">
							{slice(filteredUsers, uPage).map((p) => (
								<button key={p.id} onClick={() => setSelectedId(p.id)} className={`${rowClass} w-full text-left transition hover:border-orange-400/30`}>
									<Avatar name={fullName(p)} />
									<div className="min-w-0 flex-1 basis-52">
										<p className="truncate text-sm font-semibold">{fullName(p)}{p.id === meId && <span className="font-normal text-white/40"> (you)</span>}</p>
										<p className="truncate text-xs text-white/45">{p.email} · {p.district} · joined {fmt(p.created_at)}</p>
									</div>
									{p.mentor_status && <Badge className={APP_STYLE[p.mentor_status]}>application {p.mentor_status}</Badge>}
									<Badge className={ROLE_STYLE[p.role]}>{p.role}</Badge>
								</button>
							))}
							{filteredUsers.length === 0 && <p className="text-sm text-white/45">No users match.</p>}
						</div>
						<Pager page={uPage} pages={userPages} onChange={setUserPage} />
					</section>
				)}

				{/* ───────── Mentors ───────── */}
				{tab === "mentors" && (
					<section className="space-y-5">
						<input
							value={mentorQuery}
							onChange={(e) => { setMentorQuery(e.target.value); setMentorPage(0); }}
							placeholder="Search mentors by name, role or category"
							className={`${inputClass} w-full sm:max-w-sm`}
						/>
						<div className="space-y-3">
							{slice(filteredMentors, mPage).map((m) => {
								const st = sessionStats.get(m.id) ?? { total: 0, completed: 0 };
								const acct = m.user_id ? personById.get(m.user_id) : undefined;
								return (
									<div key={m.id} className={rowClass}>
										<Avatar name={m.name} />
										<div className="min-w-0 flex-1 basis-56">
											<p className="truncate text-sm font-semibold">{m.name}</p>
											<p className="truncate text-xs text-white/45">{m.role} · {m.category}{acct?.email ? ` · ${acct.email}` : ""}</p>
											<p className="mt-1 text-[11px] text-white/35">✦ {m.rating} · {st.total} session{st.total === 1 ? "" : "s"} · {st.completed} completed</p>
										</div>
										<Badge className={m.active ? "bg-emerald-400/10 text-emerald-300" : "bg-red-400/10 text-red-300"}>{m.active ? "active" : "suspended"}</Badge>
										{m.active
											? act(`active:${m.id}`, "Suspend", () => setMentorActive(m.id, false), { confirm: "Confirm suspend" })
											: act(`active:${m.id}`, "Reactivate", () => setMentorActive(m.id, true), { primary: true })}
									</div>
								);
							})}
							{filteredMentors.length === 0 && <p className="text-sm text-white/45">No mentors match.</p>}
						</div>
						<Pager page={mPage} pages={mentorPages} onChange={setMentorPage} />
						<p className="text-xs text-white/35">Suspending hides a mentor from mentees, blocks new bookings and cancels their future sessions. Past sessions are kept.</p>
					</section>
				)}

				{/* ───────── Sessions ───────── */}
				{tab === "sessions" && (
					<section className="space-y-5">
						<div className="flex flex-col gap-3 lg:flex-row lg:items-center">
							<input
								value={sessionQuery}
								onChange={(e) => { setSessionQuery(e.target.value); setSessionPage(0); }}
								placeholder="Search mentor, mentee or topic"
								className={`${inputClass} lg:max-w-sm lg:flex-1`}
							/>
							<div className="flex flex-wrap gap-2">
								{(["all", "pending", "confirmed", "completed", "cancelled"] as const).map((s) => (
									<button key={s} onClick={() => { setSessionStatus(s); setSessionPage(0); }} className={chip(sessionStatus === s)}>{s}</button>
								))}
							</div>
						</div>
						<p className="text-xs text-white/40">{filteredSessions.length} session{filteredSessions.length === 1 ? "" : "s"}</p>
						<div className="space-y-3">
							{slice(filteredSessions, sPage).map((s) => {
								const mentorName = mentorById.get(s.mentor_id)?.name ?? "Unknown mentor";
								const mentee = menteeName(s.user_id);
								const active = s.status === "pending" || s.status === "confirmed";
								return (
									<div key={s.id} className={rowClass}>
										<Avatar name={mentee} />
										<div className="min-w-0 flex-1 basis-56">
											<p className="truncate text-sm font-semibold">{mentee} <span className="font-normal text-white/40">→ {mentorName}</span></p>
											<p className="truncate text-xs text-white/45">{fmt(s.scheduled_at)}</p>
											{s.topic && <p className="mt-1 truncate text-xs text-white/60">“{s.topic}”</p>}
										</div>
										<Badge className={SESSION_STYLE[s.status]}>{s.status}</Badge>
										{active && act(`cancel:${s.id}`, "Cancel", () => cancelSession(s.id), { confirm: "Confirm cancel" })}
									</div>
								);
							})}
							{filteredSessions.length === 0 && <p className="text-sm text-white/45">No sessions match.</p>}
						</div>
						<Pager page={sPage} pages={sessionPages} onChange={setSessionPage} />
					</section>
				)}
			</div>

			{/* ───────── User detail panel ───────── */}
			{selected && (
				<div className="fixed inset-0 z-30 flex justify-end bg-black/60" onClick={() => setSelectedId(null)}>
					<aside onClick={(e) => e.stopPropagation()} className="h-full w-full max-w-md overflow-y-auto border-l border-white/10 bg-[#121212] p-4 sm:p-6">
						<div className="flex items-start justify-between">
							<div className="flex items-center gap-3.5">
								<Avatar name={fullName(selected)} />
								<div>
									<h2 className="font-semibold">{fullName(selected)}</h2>
									<div className="mt-1 flex gap-2">
										<Badge className={ROLE_STYLE[selected.role]}>{selected.role}</Badge>
										{selected.mentor_status && <Badge className={APP_STYLE[selected.mentor_status]}>application {selected.mentor_status}</Badge>}
									</div>
								</div>
							</div>
							<button onClick={() => setSelectedId(null)} aria-label="Close" className="text-xl text-white/40 transition hover:text-white">×</button>
						</div>

						<dl className="mt-6 divide-y divide-white/[0.07] rounded-2xl border border-white/[0.07] bg-white/[0.025] px-4">
							<Detail label="Email" value={selected.email} />
							<Detail label="Mobile" value={selected.mobile} />
							<Detail label="District" value={selected.district} />
							<Detail label="Gender" value={selected.gender} />
							<Detail label="Date of birth" value={selected.date_of_birth} />
							<Detail label="Joined" value={fmt(selected.created_at)} />
							<Detail label="Sessions booked" value={String(sessions.filter((s) => s.user_id === selected.id).length)} />
						</dl>

						{selected.mentor_status && (
							<div className="mt-5 rounded-2xl border border-orange-400/20 bg-orange-400/[0.04] p-4">
								<p className="text-sm font-semibold text-orange-300">Mentor application</p>
								<p className="mt-2 text-sm">{selected.mentor_title} · {selected.mentor_category}</p>
								<p className="mt-2 text-sm leading-6 text-white/55">{selected.mentor_bio}</p>
							</div>
						)}

						{selectedMentor && (
							<div className="mt-5 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 text-xs text-white/60">
								Mentor profile: {selectedMentor.name} · ✦ {selectedMentor.rating} · {(sessionStats.get(selectedMentor.id)?.total ?? 0)} sessions ·{" "}
								{selectedMentor.active ? "active" : "suspended"}
							</div>
						)}

						<div className="mt-6 flex flex-wrap gap-2">
							{selected.mentor_status === "pending" && (
								<>
									{act(`approve:${selected.id}`, "Approve mentor", () => approve(selected.id), { primary: true })}
									{act(`reject:${selected.id}`, "Reject", () => reject(selected.id), { confirm: "Confirm reject" })}
								</>
							)}
							{selected.mentor_status === "rejected" && act(`reopen:${selected.id}`, "Re-open application", () => reopen(selected.id))}
							{selected.id !== meId && selected.role === "mentee" && act(`role:${selected.id}`, "Make admin", () => setRole(selected.id, "admin"), { confirm: "Confirm make admin" })}
							{selected.id !== meId && selected.role === "admin" && act(`role:${selected.id}`, "Remove admin", () => setRole(selected.id, "mentee"), { confirm: "Confirm remove admin" })}
							{selectedMentor && act(
								`active:${selectedMentor.id}`,
								selectedMentor.active ? "Suspend mentor" : "Reactivate mentor",
								() => setMentorActive(selectedMentor.id, !selectedMentor.active),
								selectedMentor.active ? { confirm: "Confirm suspend" } : { primary: true }
							)}
						</div>
						{selected.id === meId && <p className="mt-4 text-xs text-white/35">This is your account, so its role can’t be changed here.</p>}
					</aside>
				</div>
			)}
		</main>
	);
}