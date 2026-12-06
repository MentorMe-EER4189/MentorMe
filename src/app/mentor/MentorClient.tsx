"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Status = "pending" | "confirmed" | "completed" | "cancelled";
export type MentorProfile = { id: string; name: string; role: string; category: string; bio: string | null; rating: number };
export type MentorSession = { id: string; scheduled_at: string; topic: string | null; status: Status };
export type Mentee = { session_id: string; first_name: string | null; last_name: string | null; district: string | null };
type Tab = "overview" | "requests" | "schedule" | "history" | "profile";

const COLORS = ["bg-rose-200", "bg-sky-200", "bg-amber-200", "bg-emerald-200", "bg-violet-200"];
const colorOf = (s: string) => COLORS[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length];
const initials = (n: string) => n.split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?";
const fmt = (iso: string) =>
	new Date(iso).toLocaleString("en-LK", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Colombo" });

const STATUS_STYLE: Record<string, string> = {
	pending: "bg-amber-400/10 text-amber-300",
	confirmed: "bg-emerald-400/10 text-emerald-300",
	completed: "bg-sky-400/10 text-sky-300",
	cancelled: "bg-white/5 text-white/40",
	expired: "bg-white/5 text-white/40",
};

const inputClass =
	"w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm outline-none transition placeholder:text-white/25 focus:border-orange-400";
const card = "rounded-2xl border border-white/[0.08] bg-[#121212] p-5";

function Row({ name, district, s, label, children }: {
	name: string; district: string | null; s: MentorSession; label: string; children?: React.ReactNode;
}) {
	return (
		<div className="flex flex-wrap items-center gap-3.5 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3.5">
			<div className={`grid h-11 w-11 shrink-0 place-items-center rounded-[14px] text-sm font-bold text-black ${colorOf(name)}`}>{initials(name)}</div>
			<div className="min-w-0 flex-1 basis-48">
				<p className="truncate text-sm font-semibold">{name}{district ? <span className="font-normal text-white/40"> · {district}</span> : null}</p>
				<p className="truncate text-xs text-white/45">{fmt(s.scheduled_at)}</p>
				{s.topic && <p className="mt-1 truncate text-xs text-white/60">“{s.topic}”</p>}
			</div>
			<span className={`rounded-full px-2.5 py-1 text-[10px] capitalize ${STATUS_STYLE[label]}`}>{label}</span>
			{children && <div className="flex gap-2">{children}</div>}
		</div>
	);
}

export default function MentorClient(props: {
	mentor: MentorProfile;
	sessions: MentorSession[];
	mentees: Mentee[];
	signOut: () => Promise<void>;
}) {
	const { mentor, sessions, mentees, signOut } = props;
	const router = useRouter();
	const supabase = createClient();

	const [tab, setTab] = useState<Tab>("overview");
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const [saved, setSaved] = useState(false);
	const [form, setForm] = useState({
		name: mentor.name,
		role: mentor.role,
		category: mentor.category,
		bio: mentor.bio ?? "",
	});

	const menteeOf = (id: string) => {
		const m = mentees.find((x) => x.session_id === id);
		const name = [m?.first_name, m?.last_name].filter(Boolean).join(" ");
		return { name: name || "Mentee", district: m?.district ?? null };
	};

	const now = new Date();
	const isFuture = (s: MentorSession) => new Date(s.scheduled_at) > now;
	const requests = sessions.filter((s) => s.status === "pending" && isFuture(s));
	const upcoming = sessions.filter((s) => s.status === "confirmed" && isFuture(s));
	const awaiting = sessions.filter((s) => s.status === "confirmed" && !isFuture(s));
	const history = sessions
		.filter((s) => s.status === "completed" || s.status === "cancelled" || (s.status === "pending" && !isFuture(s)))
		.reverse();
	const completed = sessions.filter((s) => s.status === "completed").length;
	const labelOf = (s: MentorSession) => (s.status === "pending" && !isFuture(s) ? "expired" : s.status);

	async function setStatus(id: string, status: Status) {
		setBusy(true);
		setError("");
		const { error } = await supabase.from("sessions").update({ status }).eq("id", id);
		setBusy(false);
		if (error) return setError(error.message);
		router.refresh();
	}

	async function saveProfile(e: React.FormEvent) {
		e.preventDefault();
		setError("");
		setSaved(false);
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
		setSaved(true);
		router.refresh();
	}

	const btnPrimary = "rounded-full bg-orange-400 px-4 py-2 text-xs font-semibold text-black transition hover:bg-orange-300 disabled:opacity-50";
	const btnGhost = "rounded-full border border-white/15 px-4 py-2 text-xs transition hover:border-red-400 hover:text-red-400 disabled:opacity-50";

	const tabs: { id: Tab; label: string; count?: number }[] = [
		{ id: "overview", label: "Overview" },
		{ id: "requests", label: "Requests", count: requests.length },
		{ id: "schedule", label: "Schedule", count: awaiting.length },
		{ id: "history", label: "History" },
		{ id: "profile", label: "My profile" },
	];

	return (
		<main className="min-h-screen bg-[#090909] text-white selection:bg-orange-400 selection:text-black">
			<header className="sticky top-0 z-20 border-b border-white/[0.07] bg-[#090909]/90 backdrop-blur">
				<div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
					<Link href="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
						<span className="grid h-8 w-8 place-items-center rounded-lg bg-orange-400 font-black text-black">m</span>
						mentor<span className="-ml-2 text-orange-400">me</span>
						<span className="ml-2 rounded-full bg-orange-400/10 px-2.5 py-1 text-[10px] font-medium text-orange-300">Mentor</span>
					</Link>
					<form action={signOut}>
						<button className="rounded-full border border-white/15 px-4 py-2 text-xs transition hover:border-orange-400 hover:bg-orange-400 hover:text-black">Log out</button>
					</form>
				</div>
				<nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-6 pb-3">
					{tabs.map((t) => (
						<button
							key={t.id}
							onClick={() => { setTab(t.id); setError(""); setSaved(false); }}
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

			<div className="mx-auto max-w-6xl px-6 py-8">
				{error && <p className="mb-5 rounded-xl border border-red-400/20 bg-red-400/5 px-4 py-3 text-sm text-red-400">{error}</p>}

				{tab === "overview" && (
					<div className="space-y-6">
						<div>
							<h1 className="text-3xl font-semibold tracking-tight">Welcome, {mentor.name.split(" ")[0]} 👋</h1>
							<p className="mt-1.5 text-sm text-white/50">
								{requests.length > 0
									? `You have ${requests.length} booking request${requests.length > 1 ? "s" : ""} waiting for a reply.`
									: "You’re all caught up."}
							</p>
						</div>

						<div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
							{[
								["Pending requests", requests.length],
								["Upcoming sessions", upcoming.length],
								["Sessions completed", completed],
								["Your rating", `✦ ${mentor.rating}`],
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

				{tab === "requests" && (
					<section className="space-y-3">
						<h2 className="mb-4 font-semibold">Booking requests</h2>
						{requests.length === 0 && <p className="text-sm text-white/45">No pending requests right now.</p>}
						{requests.map((s) => {
							const m = menteeOf(s.id);
							return (
								<Row key={s.id} name={m.name} district={m.district} s={s} label="pending">
									<button disabled={busy} onClick={() => setStatus(s.id, "confirmed")} className={btnPrimary}>Accept</button>
									<button disabled={busy} onClick={() => setStatus(s.id, "cancelled")} className={btnGhost}>Decline</button>
								</Row>
							);
						})}
					</section>
				)}

				{tab === "schedule" && (
					<div className="space-y-8">
						{awaiting.length > 0 && (
							<section className="space-y-3">
								<h2 className="mb-4 font-semibold">Did these sessions happen?</h2>
								{awaiting.map((s) => {
									const m = menteeOf(s.id);
									return (
										<Row key={s.id} name={m.name} district={m.district} s={s} label="confirmed">
											<button disabled={busy} onClick={() => setStatus(s.id, "completed")} className={btnPrimary}>Mark completed</button>
											<button disabled={busy} onClick={() => setStatus(s.id, "cancelled")} className={btnGhost}>No-show / cancel</button>
										</Row>
									);
								})}
							</section>
						)}
						<section className="space-y-3">
							<h2 className="mb-4 font-semibold">Upcoming</h2>
							{upcoming.length === 0 && <p className="text-sm text-white/45">No confirmed sessions yet. Accept a request to see it here.</p>}
							{upcoming.map((s) => {
								const m = menteeOf(s.id);
								return (
									<Row key={s.id} name={m.name} district={m.district} s={s} label="confirmed">
										<button disabled={busy} onClick={() => setStatus(s.id, "cancelled")} className={btnGhost}>Cancel</button>
									</Row>
								);
							})}
						</section>
					</div>
				)}

				{tab === "history" && (
					<section className="space-y-3">
						<h2 className="mb-4 font-semibold">Past sessions</h2>
						{history.length === 0 && <p className="text-sm text-white/45">Completed, declined and expired sessions will show here.</p>}
						{history.map((s) => {
							const m = menteeOf(s.id);
							return <Row key={s.id} name={m.name} district={m.district} s={s} label={labelOf(s)} />;
						})}
					</section>
				)}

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
						{saved && <p className="text-xs text-emerald-400">Profile saved.</p>}
						<button disabled={busy} className="w-full rounded-full bg-orange-400 py-3.5 text-sm font-semibold text-black transition hover:bg-orange-300 disabled:opacity-50">
							{busy ? "Saving..." : "Save profile"}
						</button>
					</form>
				)}
			</div>
		</main>
	);
}