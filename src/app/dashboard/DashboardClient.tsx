"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export type Mentor = { id: string; name: string; role: string; category: string; bio: string | null; rating: number };
export type Session = {
	id: string;
	mentor_id: string;
	scheduled_at: string;
	topic: string | null;
	status: "pending" | "confirmed" | "completed" | "cancelled";
	mentors: { name: string; role: string } | null;
};
export type Goal = { id: string; title: string; done: boolean };
type Tab = "overview" | "mentors" | "sessions" | "goals";

const TABS: { id: Tab; label: string }[] = [
	{ id: "overview", label: "Overview" },
	{ id: "mentors", label: "Find a mentor" },
	{ id: "sessions", label: "My sessions" },
	{ id: "goals", label: "Goals" },
];

const COLORS = ["bg-rose-200", "bg-sky-200", "bg-amber-200", "bg-emerald-200", "bg-violet-200"];
const colorOf = (s: string) => COLORS[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length];
const initials = (n: string) => n.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
const fmt = (iso: string) =>
	new Date(iso).toLocaleString("en-LK", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Colombo" });

const STATUS: Record<Session["status"], string> = {
	pending: "bg-amber-400/10 text-amber-300",
	confirmed: "bg-emerald-400/10 text-emerald-300",
	completed: "bg-sky-400/10 text-sky-300",
	cancelled: "bg-white/5 text-white/40",
};

const inputClass =
	"w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm outline-none transition placeholder:text-white/25 focus:border-orange-400";
const card = "rounded-2xl border border-white/[0.08] bg-[#121212] p-4 sm:p-5";

function Avatar({ name }: { name: string }) {
	return (
		<div className={`grid h-11 w-11 shrink-0 place-items-center rounded-[14px] text-sm font-bold text-black ${colorOf(name)}`}>
			{initials(name)}
		</div>
	);
}

function SessionRow({ s, onCancel, disabled }: { s: Session; onCancel?: () => void; disabled: boolean }) {
	return (
		<div className="flex items-center gap-3.5 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3.5">
			<Avatar name={s.mentors?.name ?? "?"} />
			<div className="min-w-0 flex-1">
				<p className="truncate text-sm font-semibold">{s.mentors?.name}</p>
				<p className="truncate text-xs text-white/45">{fmt(s.scheduled_at)}{s.topic ? ` · ${s.topic}` : ""}</p>
			</div>
			<span className={`rounded-full px-2.5 py-1 text-[10px] capitalize ${STATUS[s.status]}`}>{s.status}</span>
			{onCancel && (
				<button onClick={onCancel} disabled={disabled} className="text-xs text-white/40 transition hover:text-red-400 disabled:opacity-50">
					Cancel
				</button>
			)}
		</div>
	);
}

export default function DashboardClient(props: {
	firstName: string;
	memberSince: string | null;
	mentorApplicationStatus: "pending" | "approved" | "rejected" | null;
	mentors: Mentor[];
	sessions: Session[];
	goals: Goal[];
	signOut: () => Promise<void>;
}) {
	const { firstName, memberSince, mentorApplicationStatus, mentors, sessions, goals, signOut } = props;
	const router = useRouter();
	const supabase = createClient();

	const [tab, setTab] = useState<Tab>("overview");
	const [query, setQuery] = useState("");
	const [category, setCategory] = useState("All");
	const [booking, setBooking] = useState<Mentor | null>(null);
	const [when, setWhen] = useState("");
	const [topic, setTopic] = useState("");
	const [goalText, setGoalText] = useState("");
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");

	const categories = ["All", ...Array.from(new Set(mentors.map((m) => m.category)))];
	const filtered = useMemo(
		() =>
			mentors.filter(
				(m) =>
					(category === "All" || m.category === category) &&
					`${m.name} ${m.role} ${m.category}`.toLowerCase().includes(query.trim().toLowerCase())
			),
		[mentors, query, category]
	);

	const now = new Date();
	const isUpcoming = (s: Session) => (s.status === "pending" || s.status === "confirmed") && new Date(s.scheduled_at) > now;
	const upcoming = sessions.filter(isUpcoming);
	const past = sessions.filter((s) => !isUpcoming(s)).reverse();
	const completed = sessions.filter((s) => s.status === "completed").length;
	const goalsDone = goals.filter((g) => g.done).length;
	const progress = goals.length ? Math.round((goalsDone / goals.length) * 100) : 0;

	async function run(action: () => PromiseLike<{ error: { message: string } | null }>) {
		setBusy(true);
		setError("");
		const { error } = await action();
		setBusy(false);
		if (error) {
			setError(error.message);
			return false;
		}
		router.refresh();
		return true;
	}

	async function book(e: React.FormEvent) {
		e.preventDefault();
		if (!booking) return;
		if (!when || new Date(when) <= new Date()) return setError("Pick a date and time in the future.");
		const ok = await run(() =>
			supabase.from("sessions").insert({
				mentor_id: booking.id,
				scheduled_at: new Date(when).toISOString(),
				topic: topic.trim() || null,
			})
		);
		if (ok) {
			setBooking(null);
			setWhen("");
			setTopic("");
			setTab("sessions");
		}
	}

	async function addGoal(e: React.FormEvent) {
		e.preventDefault();
		const title = goalText.trim();
		if (!title) return;
		if (await run(() => supabase.from("goals").insert({ title }))) setGoalText("");
	}

	const minDateTime = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);

	return (
		<main className="min-h-dvh bg-[#090909] text-white selection:bg-orange-400 selection:text-black">
			<header className="sticky top-0 z-20 border-b border-white/[0.07] bg-[#090909]/90 backdrop-blur">
				<div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
					<Link href="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
						<span className="grid h-8 w-8 place-items-center rounded-lg bg-orange-400 font-black text-black">m</span>
						mentor<span className="-ml-2 text-orange-400">me</span>
					</Link>
					<form action={signOut}>
						<button className="rounded-full border border-white/15 px-4 py-2 text-xs transition hover:border-orange-400 hover:bg-orange-400 hover:text-black">Log out</button>
					</form>
				</div>
				<nav aria-label="Dashboard" className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-3 sm:px-6">
					{TABS.map((t) => (
						<button
							key={t.id}
							onClick={() => { setTab(t.id); setError(""); }}
							className={`whitespace-nowrap rounded-full px-4 py-2 text-sm transition ${
								tab === t.id ? "bg-orange-400 font-semibold text-black" : "text-white/55 hover:text-white"
							}`}
						>
							{t.label}
						</button>
					))}
				</nav>
			</header>

			<div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
				{error && !booking && <p className="mb-5 rounded-xl border border-red-400/20 bg-red-400/5 px-4 py-3 text-sm text-red-400">{error}</p>}

				{tab === "overview" && (
					<div className="space-y-6">
						{mentorApplicationStatus === "pending" && (
							<p className="rounded-xl border border-amber-400/20 bg-amber-400/5 px-4 py-3 text-sm text-amber-300">
								Your application is pending for review from administration.
							</p>
						)}
						<div>
							<h1 className="break-words text-2xl font-semibold tracking-tight sm:text-3xl">Hi {firstName} 👋</h1>
							<p className="mt-1.5 text-sm text-white/50">
								{memberSince ? `Member since ${new Date(memberSince).toLocaleDateString("en-LK", { dateStyle: "long", timeZone: "Asia/Colombo" })}. ` : ""}
								Here’s where you stand today.
							</p>
						</div>

						<div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
							{[
								["Upcoming sessions", upcoming.length],
								["Sessions completed", completed],
								["Goals achieved", `${goalsDone}/${goals.length}`],
								["Mentors available", mentors.length],
							].map(([label, value]) => (
								<div key={label} className={card}>
									<p className="text-2xl font-semibold text-orange-400">{value}</p>
									<p className="mt-1.5 text-xs text-white/45">{label}</p>
								</div>
							))}
						</div>

						<div className="grid gap-6 lg:grid-cols-2">
							<section className={card}>
								<div className="mb-4 flex items-center justify-between">
									<h2 className="font-semibold">Next sessions</h2>
									<button onClick={() => setTab("sessions")} className="text-xs text-orange-400">View all →</button>
								</div>
								{upcoming.length === 0 ? (
									<div className="py-6 text-center text-sm text-white/45">
										No sessions booked yet.
										<button onClick={() => setTab("mentors")} className="mt-3 block w-full text-orange-400">Find your mentor →</button>
									</div>
								) : (
									<div className="space-y-3">{upcoming.slice(0, 3).map((s) => <SessionRow key={s.id} s={s} disabled={busy} />)}</div>
								)}
							</section>

							<section className={card}>
								<div className="mb-4 flex items-center justify-between">
									<h2 className="font-semibold">Goal progress</h2>
									<button onClick={() => setTab("goals")} className="text-xs text-orange-400">Manage →</button>
								</div>
								<div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-orange-400 transition-all" style={{ width: `${progress}%` }} /></div>
								<p className="mt-2 text-xs text-white/45">{progress}% complete</p>
								<ul className="mt-4 space-y-2 text-sm text-white/70">
									{goals.filter((g) => !g.done).slice(0, 4).map((g) => <li key={g.id} className="truncate">○ {g.title}</li>)}
									{goals.length === 0 && <li className="text-white/45">Add a goal to track your progress.</li>}
								</ul>
							</section>
						</div>
					</div>
				)}

				{tab === "mentors" && (
					<div className="space-y-6">
						<div className="flex flex-col gap-4 sm:flex-row sm:items-center">
							<input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, role or topic" className={`${inputClass} sm:max-w-sm`} />
							<div className="flex flex-wrap gap-2">
								{categories.map((c) => (
									<button key={c} onClick={() => setCategory(c)} className={`rounded-full border px-3.5 py-2 text-xs transition ${category === c ? "border-orange-400 bg-orange-400/10 text-orange-300" : "border-white/10 text-white/55 hover:border-white/25"}`}>{c}</button>
								))}
							</div>
						</div>
						{filtered.length === 0 && <p className="text-sm text-white/45">No mentors match your search.</p>}
						<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
							{filtered.map((m) => (
								<article key={m.id} className={`${card} flex flex-col`}>
									<div className="flex items-center gap-3.5">
										<Avatar name={m.name} />
										<div className="min-w-0"><h3 className="truncate text-sm font-semibold">{m.name}</h3><p className="truncate text-xs text-white/45">{m.role}</p></div>
									</div>
									<p className="mt-4 flex-1 text-sm leading-6 text-white/50">{m.bio}</p>
									<div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-4">
										<span className="rounded-full bg-orange-400/10 px-3 py-1.5 text-xs text-orange-300">{m.category}</span>
										<span className="text-xs text-white/40">✦ {m.rating}</span>
									</div>
									<button onClick={() => { setBooking(m); setError(""); }} className="mt-4 rounded-full bg-orange-400 py-2.5 text-sm font-semibold text-black transition hover:bg-orange-300">Book a session</button>
								</article>
							))}
						</div>
					</div>
				)}

				{tab === "sessions" && (
					<div className="space-y-8">
						<section>
							<h2 className="mb-4 font-semibold">Upcoming</h2>
							{upcoming.length === 0 ? <p className="text-sm text-white/45">Nothing scheduled. Book a session from “Find a mentor”.</p> : (
								<div className="space-y-3">
									{upcoming.map((s) => (
										<SessionRow key={s.id} s={s} disabled={busy} onCancel={() => run(() => supabase.from("sessions").update({ status: "cancelled" }).eq("id", s.id))} />
									))}
								</div>
							)}
						</section>
						{past.length > 0 && (
							<section>
								<h2 className="mb-4 font-semibold">Past & cancelled</h2>
								<div className="space-y-3">{past.map((s) => <SessionRow key={s.id} s={s} disabled={busy} />)}</div>
							</section>
						)}
					</div>
				)}

				{tab === "goals" && (
					<div className="mx-auto max-w-2xl space-y-5">
						<form onSubmit={addGoal} className="flex gap-2 sm:gap-3">
							<input value={goalText} onChange={(e) => setGoalText(e.target.value)} maxLength={120} placeholder="What are you working toward?" className={`${inputClass} min-w-0 flex-1`} />
							<button disabled={busy} className="shrink-0 rounded-full bg-orange-400 px-5 text-sm font-semibold text-black transition hover:bg-orange-300 disabled:opacity-50 sm:px-6">Add</button>
						</form>
						{goals.length === 0 && <p className="text-sm text-white/45">No goals yet. Start with one small step.</p>}
						<ul className="space-y-2">
							{goals.map((g) => (
								<li key={g.id} className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] px-4 py-3">
									<input type="checkbox" checked={g.done} disabled={busy} onChange={() => run(() => supabase.from("goals").update({ done: !g.done }).eq("id", g.id))} className="h-4 w-4 accent-orange-400" />
									<span className={`flex-1 text-sm ${g.done ? "text-white/35 line-through" : ""}`}>{g.title}</span>
									<button onClick={() => run(() => supabase.from("goals").delete().eq("id", g.id))} disabled={busy} className="text-xs text-white/35 transition hover:text-red-400">Delete</button>
								</li>
							))}
						</ul>
					</div>
				)}
			</div>

			{booking && (
				<div className="fixed inset-0 z-30 grid place-items-center overflow-y-auto bg-black/70 p-4 sm:p-6" onClick={() => setBooking(null)}>
				<form onSubmit={book} onClick={(e) => e.stopPropagation()} className="my-auto w-full max-w-md rounded-[24px] border border-white/10 bg-[#151515] p-5 sm:rounded-[28px] sm:p-7">
						<div className="flex items-center gap-3.5"><Avatar name={booking.name} /><div><h2 className="font-semibold">Book {booking.name}</h2><p className="text-xs text-white/45">{booking.role}</p></div></div>
						<label className="mt-6 block text-xs text-white/60" htmlFor="when">Date & time</label>
						<input id="when" type="datetime-local" min={minDateTime} value={when} onChange={(e) => setWhen(e.target.value)} className={`${inputClass} mt-2 [color-scheme:dark]`} />
						<label className="mt-4 block text-xs text-white/60" htmlFor="topic">What would you like to discuss? (optional)</label>
						<input id="topic" maxLength={200} value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Portfolio review" className={`${inputClass} mt-2`} />
						{error && <p className="mt-4 text-xs text-red-400">{error}</p>}
						<div className="mt-6 flex gap-3">
							<button type="button" onClick={() => setBooking(null)} className="flex-1 rounded-full border border-white/15 py-3 text-sm transition hover:border-white/30">Cancel</button>
							<button disabled={busy} className="flex-1 rounded-full bg-orange-400 py-3 text-sm font-semibold text-black transition hover:bg-orange-300 disabled:opacity-50">{busy ? "Booking..." : "Confirm booking"}</button>
						</div>
					</form>
				</div>
			)}
		</main>
	);
}