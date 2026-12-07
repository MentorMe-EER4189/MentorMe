"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Status = "pending" | "confirmed" | "completed" | "cancelled";
export type MentorProfile = {
	id: string;
	name: string;
	role: string;
	category: string;
	bio: string | null;
	rating: number;
	accepting_bookings: boolean;
};
export type MentorSession = {
	id: string;
	scheduled_at: string;
	topic: string | null;
	status: Status;
	meeting_link: string | null;
};
export type Mentee = {
	session_id: string;
	mentee_id: string;
	first_name: string | null;
	last_name: string | null;
	district: string | null;
};
export type Note = { session_id: string; note: string };
type Tab = "overview" | "requests" | "schedule" | "mentees" | "history" | "profile";
type HistoryFilter = "all" | "completed" | "cancelled" | "expired";

const COLORS = ["bg-rose-200", "bg-sky-200", "bg-amber-200", "bg-emerald-200", "bg-violet-200"];
const colorOf = (s: string) => COLORS[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length];
const initials = (n: string) => n.split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?";
const TZ = "Asia/Colombo";
const fmt = (iso: string) => new Date(iso).toLocaleString("en-LK", { dateStyle: "medium", timeStyle: "short", timeZone: TZ });
const timeOnly = (iso: string) => new Date(iso).toLocaleTimeString("en-LK", { timeStyle: "short", timeZone: TZ });
const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TZ });
const dayTitle = (key: string) =>
	new Date(`${key}T12:00:00+05:30`).toLocaleDateString("en-LK", { weekday: "long", day: "numeric", month: "long", timeZone: TZ });

const STATUS_STYLE: Record<string, string> = {
	pending: "bg-amber-400/10 text-amber-300",
	confirmed: "bg-emerald-400/10 text-emerald-300",
	completed: "bg-sky-400/10 text-sky-300",
	cancelled: "bg-white/5 text-white/40",
	expired: "bg-white/5 text-white/40",
};

const inputClass =
	"w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm outline-none transition placeholder:text-white/25 focus:border-orange-400";
const card = "rounded-2xl border border-white/[0.08] bg-[#121212] p-4 sm:p-5";
const btnPrimary = "rounded-full bg-orange-400 px-4 py-2 text-xs font-semibold text-black transition hover:bg-orange-300 disabled:opacity-50";
const btnGhost = "rounded-full border border-white/15 px-4 py-2 text-xs transition hover:border-red-400 hover:text-red-400 disabled:opacity-50";
const btnNeutral = "rounded-full border border-white/15 px-4 py-2 text-xs transition hover:border-orange-400 hover:text-orange-300 disabled:opacity-50";
const chip = (on: boolean) =>
	`rounded-full border px-3.5 py-2 text-xs capitalize transition ${
		on ? "border-orange-400 bg-orange-400/10 text-orange-300" : "border-white/10 text-white/55 hover:border-white/25"
	}`;

// Sessions have no stored length, so the calendar link assumes one hour
function calendarUrl(mentee: string, s: MentorSession) {
	const start = new Date(s.scheduled_at);
	const end = new Date(start.getTime() + 3600000);
	const f = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
	const params = new URLSearchParams({
		action: "TEMPLATE",
		text: `MentorMe session with ${mentee}`,
		dates: `${f(start)}/${f(end)}`,
		details: s.topic ?? "",
		location: s.meeting_link ?? "",
	});
	return `https://calendar.google.com/calendar/render?${params.toString()}`;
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

function Row(props: {
	name: string;
	district: string | null;
	s: MentorSession;
	label: string;
	showDate?: "full" | "time";
	actions?: ReactNode;
	panel?: ReactNode;
	onToggle?: () => void;
	open?: boolean;
}) {
	const { name, district, s, label, showDate = "full", actions, panel, onToggle, open } = props;
	return (
		<div className="rounded-xl border border-white/[0.07] bg-white/[0.025]">
			<div className="flex flex-wrap items-center gap-3.5 p-3.5">
				<div className={`grid h-11 w-11 shrink-0 place-items-center rounded-[14px] text-sm font-bold text-black ${colorOf(name)}`}>{initials(name)}</div>
				<div className="min-w-0 flex-1 basis-48">
					<p className="truncate text-sm font-semibold">
						{name}
						{district ? <span className="font-normal text-white/40"> · {district}</span> : null}
					</p>
					<p className="truncate text-xs text-white/45">{showDate === "time" ? timeOnly(s.scheduled_at) : fmt(s.scheduled_at)}</p>
					{s.topic && <p className="mt-1 truncate text-xs text-white/60">“{s.topic}”</p>}
				</div>
				<span className={`rounded-full px-2.5 py-1 text-[10px] capitalize ${STATUS_STYLE[label]}`}>{label}</span>
				{(actions || onToggle) && (
					<div className="flex flex-wrap gap-2">
						{actions}
						{onToggle && (
							<button onClick={onToggle} className={btnNeutral}>
								{open ? "Hide details" : "Details"}
							</button>
						)}
					</div>
				)}
			</div>
			{open && panel && <div className="border-t border-white/[0.07] p-4">{panel}</div>}
		</div>
	);
}

export default function MentorClient(props: {
	mentor: MentorProfile;
	sessions: MentorSession[];
	mentees: Mentee[];
	notes: Note[];
	signOut: () => Promise<void>;
}) {
	const { mentor, sessions, mentees, notes, signOut } = props;
	const router = useRouter();
	const supabase = createClient();

	const [tab, setTab] = useState<Tab>("overview");
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const [notice, setNotice] = useState("");
	const [openId, setOpenId] = useState<string | null>(null);
	const [linkDraft, setLinkDraft] = useState("");
	const [noteDraft, setNoteDraft] = useState("");
	const [menteeQuery, setMenteeQuery] = useState("");
	const [historyFilter, setHistoryFilter] = useState<HistoryFilter>("all");
	const [historyQuery, setHistoryQuery] = useState("");
	const [form, setForm] = useState({ name: mentor.name, role: mentor.role, category: mentor.category, bio: mentor.bio ?? "" });

	const menteeBySession = useMemo(() => new Map(mentees.map((m) => [m.session_id, m])), [mentees]);
	const noteBySession = useMemo(() => new Map(notes.map((n) => [n.session_id, n.note])), [notes]);

	const menteeOf = (sessionId: string) => {
		const m = menteeBySession.get(sessionId);
		const name = [m?.first_name, m?.last_name].filter(Boolean).join(" ");
		return { name: name || "Mentee", district: m?.district ?? null };
	};

	const now = new Date();
	const isFuture = (s: MentorSession) => new Date(s.scheduled_at) > now;
	const labelOf = (s: MentorSession) => (s.status === "pending" && !isFuture(s) ? "expired" : s.status);

	const requests = sessions.filter((s) => s.status === "pending" && isFuture(s));
	const upcoming = sessions.filter((s) => s.status === "confirmed" && isFuture(s));
	const awaiting = sessions.filter((s) => s.status === "confirmed" && !isFuture(s));
	const history = sessions
		.filter((s) => s.status === "completed" || s.status === "cancelled" || (s.status === "pending" && !isFuture(s)))
		.reverse();
	const completed = sessions.filter((s) => s.status === "completed");
	const todayKey = dayKey(now);
	const today = sessions.filter((s) => s.status === "confirmed" && dayKey(new Date(s.scheduled_at)) === todayKey);
	const thisMonth = completed.filter((s) => dayKey(new Date(s.scheduled_at)).slice(0, 7) === todayKey.slice(0, 7)).length;

	const upcomingByDay = useMemo(() => {
		const groups = new Map<string, MentorSession[]>();
		upcoming.forEach((s) => {
			const k = dayKey(new Date(s.scheduled_at));
			groups.set(k, [...(groups.get(k) ?? []), s]);
		});
		return [...groups];
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [sessions]);

	const weekly = useMemo(() => {
		const week = 7 * 86400000;
		const t = Date.now();
		const buckets = Array.from({ length: 8 }, (_, i) => ({
			label: dayKey(new Date(t - (7 - i) * week)).slice(5),
			value: 0,
		}));
		sessions.forEach((s) => {
			if (s.status !== "completed") return;
			const age = t - new Date(s.scheduled_at).getTime();
			if (age < 0) return;
			const idx = 7 - Math.floor(age / week);
			if (idx >= 0 && idx <= 7) buckets[idx].value++;
		});
		return buckets;
	}, [sessions]);

	const menteeList = useMemo(() => {
		const map = new Map<string, { id: string; name: string; district: string | null; total: number; completed: number; next: string | null; last: string | null }>();
		const t = Date.now();
		sessions.forEach((s) => {
			const m = menteeBySession.get(s.id);
			if (!m) return;
			const name = [m.first_name, m.last_name].filter(Boolean).join(" ") || "Mentee";
			const cur = map.get(m.mentee_id) ?? { id: m.mentee_id, name, district: m.district, total: 0, completed: 0, next: null, last: null };
			if (s.status !== "cancelled") cur.total++;
			if (s.status === "completed") cur.completed++;
			const when = new Date(s.scheduled_at).getTime();
			if (s.status === "confirmed" && when > t && (!cur.next || s.scheduled_at < cur.next)) cur.next = s.scheduled_at;
			if (s.status === "completed" && (!cur.last || s.scheduled_at > cur.last)) cur.last = s.scheduled_at;
			map.set(m.mentee_id, cur);
		});
		return [...map.values()].sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
	}, [sessions, menteeBySession]);

	const filteredMentees = menteeList.filter((m) => m.name.toLowerCase().includes(menteeQuery.trim().toLowerCase()));
	const filteredHistory = history.filter((s) => {
		const m = menteeOf(s.id);
		return (
			(historyFilter === "all" || labelOf(s) === historyFilter) &&
			`${m.name} ${s.topic ?? ""}`.toLowerCase().includes(historyQuery.trim().toLowerCase())
		);
	});

	function friendly(message: string, code?: string) {
		if (code === "23505") return "You already have an active booking at that time.";
		return message;
	}

	async function setStatus(id: string, status: Status, success: string) {
		setBusy(true);
		setError("");
		setNotice("");
		const { error } = await supabase.from("sessions").update({ status }).eq("id", id);
		setBusy(false);
		if (error) return setError(friendly(error.message, error.code));
		setNotice(success);
		router.refresh();
	}

	function toggle(s: MentorSession) {
		if (openId === s.id) return setOpenId(null);
		setOpenId(s.id);
		setLinkDraft(s.meeting_link ?? "");
		setNoteDraft(noteBySession.get(s.id) ?? "");
		setError("");
		setNotice("");
	}

	async function saveLink(s: MentorSession) {
		const link = linkDraft.trim();
		if (link && !/^https:\/\/\S+$/.test(link)) return setError("Enter a valid link starting with https://");
		setBusy(true);
		setError("");
		setNotice("");
		const { error } = await supabase.rpc("mentor_set_meeting_link", { target: s.id, link });
		setBusy(false);
		if (error) return setError(error.message);
		setNotice(link ? "Meeting link saved. Your mentee can see it." : "Meeting link removed.");
		router.refresh();
	}

	async function saveNote(s: MentorSession) {
		const note = noteDraft.trim();
		setBusy(true);
		setError("");
		setNotice("");
		const { error } = note
			? await supabase.from("session_notes").upsert({ session_id: s.id, mentor_id: mentor.id, note })
			: await supabase.from("session_notes").delete().eq("session_id", s.id);
		setBusy(false);
		if (error) return setError(error.message);
		setNotice(note ? "Note saved. Only you can see it." : "Note removed.");
		router.refresh();
	}

	async function setAccepting(value: boolean) {
		setBusy(true);
		setError("");
		setNotice("");
		const { error } = await supabase.from("mentors").update({ accepting_bookings: value }).eq("id", mentor.id);
		setBusy(false);
		if (error) return setError(error.message);
		setNotice(value ? "You’re accepting new bookings again." : "New bookings are paused. Existing sessions are unaffected.");
		router.refresh();
	}

	async function saveProfile(e: React.FormEvent) {
		e.preventDefault();
		setError("");
		setNotice("");
		const name = form.name.trim();
		const role = form.role.trim();
		const category = form.category.trim();
		if (!name || !role || !category) return setError("Name, role and category are required.");

		setBusy(true);
		const { error } = await supabase
			.from("mentors")
			.update({ name, role, category, bio: form.bio.trim() || null })
			.eq("id", mentor.id);
		setBusy(false);
		if (error) return setError(error.message);
		setNotice("Profile saved.");
		router.refresh();
	}

	function panel(s: MentorSession) {
		const { name } = menteeOf(s.id);
		const active = s.status === "pending" || s.status === "confirmed";
		return (
			<div className="grid gap-5 md:grid-cols-2">
				{active ? (
					<div>
						<label className="block text-xs text-white/60" htmlFor={`link-${s.id}`}>Meeting link (visible to your mentee)</label>
						<div className="mt-2 flex gap-2">
							<input id={`link-${s.id}`} value={linkDraft} onChange={(e) => setLinkDraft(e.target.value)} maxLength={300} placeholder="https://meet.google.com/..." className={`${inputClass} min-w-0 flex-1`} />
							<button disabled={busy} onClick={() => saveLink(s)} className={`${btnPrimary} shrink-0`}>Save</button>
						</div>
						{s.status === "confirmed" && (
							<a href={calendarUrl(name, s)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-xs text-orange-400 hover:underline">
								Add to Google Calendar (1 hour) →
							</a>
						)}
					</div>
				) : (
					<div className="text-xs text-white/45">
						{s.meeting_link ? <>Meeting link used: <span className="break-all text-white/60">{s.meeting_link}</span></> : "No meeting link was set."}
					</div>
				)}
				<div>
					<label className="block text-xs text-white/60" htmlFor={`note-${s.id}`}>Private notes (only you can see these)</label>
					<textarea id={`note-${s.id}`} rows={3} maxLength={1000} value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} placeholder="Goals discussed, homework, follow-ups..." className={`${inputClass} mt-2 resize-none`} />
					<div className="mt-2 flex items-center justify-between">
						<span className="text-[11px] text-white/35">{noteDraft.length}/1000</span>
						<button disabled={busy} onClick={() => saveNote(s)} className={btnPrimary}>Save note</button>
					</div>
				</div>
			</div>
		);
	}

	const detailProps = (s: MentorSession) => ({ onToggle: () => toggle(s), open: openId === s.id, panel: panel(s) });

	const tabs: { id: Tab; label: string; count?: number }[] = [
		{ id: "overview", label: "Overview" },
		{ id: "requests", label: "Requests", count: requests.length },
		{ id: "schedule", label: "Schedule", count: awaiting.length },
		{ id: "mentees", label: "Mentees" },
		{ id: "history", label: "History" },
		{ id: "profile", label: "My profile" },
	];

	return (
		<main className="min-h-dvh bg-[#090909] text-white selection:bg-orange-400 selection:text-black">
			<header className="sticky top-0 z-20 border-b border-white/[0.07] bg-[#090909]/90 backdrop-blur">
				<div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
					<Link href="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
						<span className="grid h-8 w-8 place-items-center rounded-lg bg-orange-400 font-black text-black">m</span>
						mentor<span className="-ml-2 text-orange-400">me</span>
						<span className="ml-2 rounded-full bg-orange-400/10 px-2.5 py-1 text-[10px] font-medium text-orange-300">Mentor</span>
					</Link>
					<form action={signOut}>
						<button className="rounded-full border border-white/15 px-4 py-2 text-xs transition hover:border-orange-400 hover:bg-orange-400 hover:text-black">Log out</button>
					</form>
				</div>
				<nav aria-label="Mentor dashboard" className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-3 sm:px-6">
					{tabs.map((t) => (
						<button
							key={t.id}
							onClick={() => { setTab(t.id); setError(""); setNotice(""); setOpenId(null); }}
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
						<div className="flex flex-wrap items-start justify-between gap-4">
							<div>
								<h1 className="break-words text-2xl font-semibold tracking-tight sm:text-3xl">Welcome, {mentor.name.split(" ")[0]} 👋</h1>
								<p className="mt-1.5 text-sm text-white/50">
									{requests.length > 0
										? `You have ${requests.length} booking request${requests.length > 1 ? "s" : ""} waiting for a reply.`
										: "You’re all caught up."}
								</p>
							</div>
							<label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-white/10 bg-[#121212] px-4 py-3">
								<input type="checkbox" role="switch" checked={mentor.accepting_bookings} disabled={busy} onChange={(e) => setAccepting(e.target.checked)} className="h-4 w-4 accent-orange-400" />
								<span>
									<span className="block text-sm font-medium">Accepting new bookings</span>
									<span className="block text-[11px] text-white/40">{mentor.accepting_bookings ? "Mentees can book you" : "Hidden from mentees"}</span>
								</span>
							</label>
						</div>

						<div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
							<Stat label="Pending requests" value={requests.length} />
							<Stat label="Upcoming sessions" value={upcoming.length} />
							<Stat label="Completed this month" value={thisMonth} />
							<Stat label="Total completed" value={completed.length} />
							<Stat label="Mentees helped" value={menteeList.filter((m) => m.completed > 0).length} />
							<Stat label="Your rating" value={`✦ ${mentor.rating}`} />
						</div>

						<div className="grid gap-6 lg:grid-cols-2">
							<section className={card}>
								<h2 className="mb-4 font-semibold">Today</h2>
								{today.length === 0 ? (
									<p className="py-6 text-center text-sm text-white/45">No sessions today.</p>
								) : (
									<div className="space-y-3">
										{today.map((s) => {
											const m = menteeOf(s.id);
											return <Row key={s.id} name={m.name} district={m.district} s={s} label="confirmed" showDate="time" />;
										})}
									</div>
								)}
							</section>
							<section className={card}>
								<h2 className="mb-5 font-semibold">Completed sessions, last 8 weeks</h2>
								<Columns data={weekly} />
							</section>
							<section className={card}>
								<div className="mb-4 flex items-center justify-between">
									<h2 className="font-semibold">Needs your reply</h2>
									<button onClick={() => setTab("requests")} className="text-xs text-orange-400">View all →</button>
								</div>
								{requests.length === 0 ? (
									<p className="py-6 text-center text-sm text-white/45">No pending requests.</p>
								) : (
									<div className="space-y-3">
										{requests.slice(0, 3).map((s) => {
											const m = menteeOf(s.id);
											return <Row key={s.id} name={m.name} district={m.district} s={s} label="pending" />;
										})}
									</div>
								)}
							</section>
							<section className={card}>
								<div className="mb-4 flex items-center justify-between">
									<h2 className="font-semibold">Next sessions</h2>
									<button onClick={() => setTab("schedule")} className="text-xs text-orange-400">View all →</button>
								</div>
								{upcoming.length === 0 ? (
									<p className="py-6 text-center text-sm text-white/45">Nothing confirmed yet.</p>
								) : (
									<div className="space-y-3">
										{upcoming.slice(0, 3).map((s) => {
											const m = menteeOf(s.id);
											return <Row key={s.id} name={m.name} district={m.district} s={s} label="confirmed" />;
										})}
									</div>
								)}
							</section>
						</div>
					</div>
				)}

				{/* ───────── Requests ───────── */}
				{tab === "requests" && (
					<section className="space-y-3">
						<h2 className="mb-4 font-semibold">Booking requests</h2>
						{requests.length === 0 && <p className="text-sm text-white/45">No pending requests right now.</p>}
						{requests.map((s) => {
							const m = menteeOf(s.id);
							return (
								<Row
									key={s.id}
									name={m.name}
									district={m.district}
									s={s}
									label="pending"
									actions={
										<>
											<button disabled={busy} onClick={() => setStatus(s.id, "confirmed", "Session accepted. Add a meeting link under Schedule.")} className={btnPrimary}>Accept</button>
											<button disabled={busy} onClick={() => setStatus(s.id, "cancelled", "Request declined.")} className={btnGhost}>Decline</button>
										</>
									}
								/>
							);
						})}
					</section>
				)}

				{/* ───────── Schedule ───────── */}
				{tab === "schedule" && (
					<div className="space-y-8">
						{awaiting.length > 0 && (
							<section className="space-y-3">
								<h2 className="mb-4 font-semibold">Did these sessions happen?</h2>
								{awaiting.map((s) => {
									const m = menteeOf(s.id);
									return (
										<Row
											key={s.id}
											name={m.name}
											district={m.district}
											s={s}
											label="confirmed"
											{...detailProps(s)}
											actions={
												<>
													<button disabled={busy} onClick={() => setStatus(s.id, "completed", "Session marked as completed.")} className={btnPrimary}>Mark completed</button>
													<button disabled={busy} onClick={() => setStatus(s.id, "cancelled", "Session cancelled.")} className={btnGhost}>No-show / cancel</button>
												</>
											}
										/>
									);
								})}
							</section>
						)}

						<section className="space-y-6">
							<h2 className="font-semibold">Upcoming</h2>
							{upcoming.length === 0 && <p className="text-sm text-white/45">No confirmed sessions yet. Accept a request to see it here.</p>}
							{upcomingByDay.map(([key, list]) => (
								<div key={key} className="space-y-3">
									<h3 className="text-xs font-medium uppercase tracking-wider text-white/40">
										{key === todayKey ? "Today · " : ""}{dayTitle(key)}
									</h3>
									{list.map((s) => {
										const m = menteeOf(s.id);
										return (
											<Row
												key={s.id}
												name={m.name}
												district={m.district}
												s={s}
												label="confirmed"
												showDate="time"
												{...detailProps(s)}
												actions={<button disabled={busy} onClick={() => setStatus(s.id, "cancelled", "Session cancelled.")} className={btnGhost}>Cancel</button>}
											/>
										);
									})}
								</div>
							))}
						</section>
					</div>
				)}

				{/* ───────── Mentees ───────── */}
				{tab === "mentees" && (
					<section className="space-y-5">
						<input value={menteeQuery} onChange={(e) => setMenteeQuery(e.target.value)} placeholder="Search your mentees" className={`${inputClass} sm:max-w-sm`} />
						{filteredMentees.length === 0 && <p className="text-sm text-white/45">No mentees yet. They appear here after they book you.</p>}
						<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
							{filteredMentees.map((m) => (
								<article key={m.id} className={card}>
									<div className="flex items-center gap-3.5">
										<div className={`grid h-11 w-11 shrink-0 place-items-center rounded-[14px] text-sm font-bold text-black ${colorOf(m.name)}`}>{initials(m.name)}</div>
										<div className="min-w-0">
											<h3 className="truncate text-sm font-semibold">{m.name}</h3>
											<p className="truncate text-xs text-white/45">{m.district ?? "—"}</p>
										</div>
									</div>
									<dl className="mt-4 space-y-1.5 border-t border-white/[0.07] pt-4 text-xs">
										<div className="flex justify-between"><dt className="text-white/40">Sessions</dt><dd>{m.total}</dd></div>
										<div className="flex justify-between"><dt className="text-white/40">Completed</dt><dd>{m.completed}</dd></div>
										<div className="flex justify-between"><dt className="text-white/40">Last session</dt><dd>{m.last ? fmt(m.last) : "—"}</dd></div>
										<div className="flex justify-between"><dt className="text-white/40">Next session</dt><dd>{m.next ? fmt(m.next) : "—"}</dd></div>
									</dl>
								</article>
							))}
						</div>
					</section>
				)}

				{/* ───────── History ───────── */}
				{tab === "history" && (
					<section className="space-y-5">
						<div className="flex flex-col gap-3 lg:flex-row lg:items-center">
							<input value={historyQuery} onChange={(e) => setHistoryQuery(e.target.value)} placeholder="Search by mentee or topic" className={`${inputClass} lg:max-w-sm lg:flex-1`} />
							<div className="flex flex-wrap gap-2">
								{(["all", "completed", "cancelled", "expired"] as const).map((f) => (
									<button key={f} onClick={() => setHistoryFilter(f)} className={chip(historyFilter === f)}>{f}</button>
								))}
							</div>
						</div>
						{filteredHistory.length === 0 && <p className="text-sm text-white/45">Nothing to show. Completed, declined and expired sessions appear here.</p>}
						<div className="space-y-3">
							{filteredHistory.map((s) => {
								const m = menteeOf(s.id);
								return <Row key={s.id} name={m.name} district={m.district} s={s} label={labelOf(s)} {...detailProps(s)} />;
							})}
						</div>
					</section>
				)}

				{/* ───────── Profile ───────── */}
				{tab === "profile" && (
					<form onSubmit={saveProfile} className="mx-auto max-w-xl space-y-5">
						<div>
							<h2 className="font-semibold">Your public profile</h2>
							<p className="mt-1 text-xs text-white/45">This is what mentees see when they browse mentors.</p>
						</div>
						<div>
							<label className="block text-xs text-white/60" htmlFor="name">Name</label>
							<input id="name" maxLength={60} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={`${inputClass} mt-2`} />
						</div>
						<div>
							<label className="block text-xs text-white/60" htmlFor="role">Role</label>
							<input id="role" maxLength={80} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="Product Designer · Company" className={`${inputClass} mt-2`} />
						</div>
						<div>
							<label className="block text-xs text-white/60" htmlFor="category">Category</label>
							<input id="category" maxLength={40} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Engineering" className={`${inputClass} mt-2`} />
						</div>
						<div>
							<label className="block text-xs text-white/60" htmlFor="bio">Bio</label>
							<textarea id="bio" rows={4} maxLength={300} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className={`${inputClass} mt-2 resize-none`} />
							<p className="mt-1 text-right text-[11px] text-white/35">{form.bio.length}/300</p>
						</div>
						<button disabled={busy} className="w-full rounded-full bg-orange-400 py-3.5 text-sm font-semibold text-black transition hover:bg-orange-300 disabled:opacity-50">
							{busy ? "Saving..." : "Save profile"}
						</button>
					</form>
				)}
			</div>
		</main>
	);
}