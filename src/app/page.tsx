import { Suspense, cache } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

type Mentor = {
	id: string;
	name: string;
	role: string;
	category: string;
	bio: string | null;
	rating: number;
};

const COLORS = ["bg-rose-200", "bg-sky-200", "bg-amber-200", "bg-emerald-200", "bg-violet-200"];
const colorOf = (s: string) => COLORS[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length];
const initials = (n: string) =>
	n.split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?";

// cache() means the hero card and the mentors section share one database request
const getMentors = cache(async (): Promise<Mentor[]> => {
	const supabase = await createClient();
	const { data } = await supabase
		.from("mentors")
		.select("id, name, role, category, bio, rating")
		.order("rating", { ascending: false })
		.order("name");
	return (data ?? []) as Mentor[];
});

function Arrow() {
	return <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4"><path d="M5 15 15 5M6 5h9v9" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function Avatar({ name, size = "h-12 w-12 rounded-[14px]" }: { name: string; size?: string }) {
	return (
		<div className={`grid shrink-0 place-items-center text-sm font-bold text-black ${size} ${colorOf(name)}`}>
			{initials(name)}
		</div>
	);
}

/* ---------- Hero card (top 3 mentors) ---------- */
async function HeroMentors() {
	const mentors = (await getMentors()).slice(0, 3);

	if (mentors.length === 0) {
		return <p className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 text-sm text-white/50">Our first mentors are joining soon. Check back shortly.</p>;
	}

	return (
		<div className="space-y-3">
			{mentors.map((mentor, i) => (
				<article key={mentor.id} className={`group flex items-center gap-3.5 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5 transition duration-300 hover:translate-x-1 hover:border-orange-400/35 hover:bg-white/[0.05] ${i === 1 ? "sm:translate-x-4" : ""}`}>
					<Avatar name={mentor.name} />
					<div className="min-w-0 flex-1">
						<h3 className="truncate text-sm font-semibold">{mentor.name}</h3>
						<p className="mt-1 truncate text-xs text-white/45">{mentor.role}</p>
					</div>
					<span className="hidden max-w-[110px] truncate rounded-full bg-white/[0.06] px-2.5 py-1.5 text-[10px] text-white/55 sm:block">{mentor.category}</span>
					<span className="text-white/30 transition group-hover:text-orange-400"><Arrow /></span>
				</article>
			))}
		</div>
	);
}

function HeroMentorsFallback() {
	return (
		<div className="space-y-3" aria-hidden="true">
			{[0, 1, 2].map((i) => <div key={i} className="h-[76px] animate-pulse rounded-2xl border border-white/[0.07] bg-white/[0.025]" />)}
		</div>
	);
}

/* ---------- Mentors section (all mentors) ---------- */
async function MentorCards() {
	const mentors = await getMentors();

	if (mentors.length === 0) {
		return (
			<div className="mt-10 rounded-2xl border border-white/[0.07] bg-[#090909] p-8 text-center">
				<p className="font-semibold">Mentors are joining soon</p>
				<p className="mt-2 text-sm text-white/50">New mentors appear here as soon as they are approved.</p>
				<Link href="/signup" className="mt-5 inline-block text-sm text-orange-400 hover:underline">Apply to become a mentor →</Link>
			</div>
		);
	}

	return (
		<div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
			{mentors.map((mentor) => (
				<article key={mentor.id} className="flex flex-col rounded-2xl border border-white/[0.07] bg-[#090909] p-5 transition duration-300 hover:border-orange-400/30">
					<div className="flex items-center gap-3.5">
						<Avatar name={mentor.name} size="h-12 w-12 rounded-2xl" />
						<div className="min-w-0">
							<h3 className="truncate text-sm font-semibold">{mentor.name}</h3>
							<p className="mt-1 truncate text-xs text-white/45">{mentor.role}</p>
						</div>
					</div>
					<p className="mt-5 line-clamp-3 flex-1 text-sm leading-6 text-white/50">
						{mentor.bio ? mentor.bio : "Ready to share experience and help you take your next step."}
					</p>
					<div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-4">
						<span className="max-w-[60%] truncate rounded-full bg-orange-400/10 px-3 py-1.5 text-xs text-orange-300">{mentor.category}</span>
						<span className="text-xs text-white/40">✦ {mentor.rating} rating</span>
					</div>
					<Link href="/login" className="mt-4 rounded-full border border-white/15 py-2.5 text-center text-sm transition hover:border-orange-400 hover:bg-orange-400 hover:text-black">Book a session</Link>
				</article>
			))}
		</div>
	);
}

function MentorCardsFallback() {
	return (
		<div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
			{[0, 1, 2].map((i) => <div key={i} className="h-56 animate-pulse rounded-2xl border border-white/[0.07] bg-[#090909]" />)}
		</div>
	);
}

export default function Home() {
	return (
		<main className="min-h-screen overflow-hidden bg-[#090909] text-white selection:bg-orange-400 selection:text-black">
			<nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-10">
				<Link href="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight"><span className="grid h-8 w-8 place-items-center rounded-lg bg-orange-400 font-black text-black">m</span>mentor<span className="-ml-2 text-orange-400">me</span></Link>
				<div className="hidden items-center gap-8 text-sm text-white/60 md:flex"><a className="transition hover:text-white" href="#how">How it works</a><a className="transition hover:text-white" href="#mentors">Find a mentor</a><a className="transition hover:text-white" href="#stories">Stories</a></div>
				<div className="flex items-center gap-3">
					<Link href="/login" className="px-4 py-2.5 text-sm text-white/65 transition hover:text-white">Login</Link>
					<Link href="/signup" className="flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm transition hover:border-orange-400 hover:bg-orange-400 hover:text-black">Get started <Arrow /></Link>
				</div>
			</nav>

			<section id="home" className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 pb-24 pt-16 lg:grid-cols-[1.05fr_.95fr] lg:px-10 lg:pb-32 lg:pt-24">
				<div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-orange-500/10 blur-[120px]" />
				<div className="relative z-10 animate-[fadeUp_.7s_ease-out_both]">
					<div className="mb-7 inline-flex items-center gap-2 rounded-full border border-orange-400/25 bg-orange-400/[0.07] px-3.5 py-2 text-xs text-orange-300"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-orange-400" />Your next chapter starts here</div>
					<h1 className="max-w-3xl text-5xl font-semibold leading-[1.06] tracking-[-.055em] sm:text-6xl lg:text-[76px]">Big goals need<br /><span className="text-white/45">the right</span> <span className="text-orange-400">guide.</span></h1>
					<p className="mt-7 max-w-lg text-base leading-7 text-white/55 sm:text-lg sm:leading-8">Meet people who have been where you want to go. Get honest advice, build real momentum, and make your next move count.</p>
					<div className="mt-9 flex flex-wrap items-center gap-4"><a href="#mentors" className="inline-flex items-center gap-3 rounded-full bg-orange-400 px-6 py-3.5 text-sm font-semibold text-black transition duration-300 hover:-translate-y-0.5 hover:bg-orange-300">Find your mentor <Arrow /></a><a href="#how" className="px-5 py-3.5 text-sm text-white/65 transition hover:text-white">See how it works ↓</a></div>
				</div>

				<div className="relative mx-auto w-full max-w-[500px] animate-[fadeUp_.9s_.15s_ease-out_both] lg:ml-auto">
					<div className="absolute -right-7 -top-8 h-44 w-44 rounded-full border border-orange-400/15" /><div className="absolute -bottom-10 -left-9 h-56 w-56 rounded-full bg-orange-500/10 blur-[80px]" />
					<div className="relative rounded-[30px] border border-white/10 bg-[#151515] p-5 shadow-2xl shadow-black/50 sm:p-7">
						<div className="flex items-center justify-between"><div><p className="text-xs text-white/40">A little more clarity</p><h2 className="mt-1 text-lg font-semibold">Your people are here.</h2></div><span className="grid h-10 w-10 place-items-center rounded-full bg-orange-400/10 text-xl text-orange-400">✦</span></div>
						<div className="mt-6">
							<Suspense fallback={<HeroMentorsFallback />}>
								<HeroMentors />
							</Suspense>
						</div>
						<div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-5"><p className="text-xs text-white/45">A good conversation can change everything.</p><a href="#mentors" className="text-xs font-medium text-orange-400">Explore all →</a></div>
					</div>
					<div className="absolute -bottom-7 right-5 flex items-center gap-3 rounded-2xl border border-white/10 bg-[#1a1a1a] px-4 py-3 shadow-xl sm:right-[-18px]"><span className="grid h-9 w-9 place-items-center rounded-xl bg-orange-400 text-black">✦</span><div><p className="text-xs font-semibold">Made for your growth</p><p className="mt-0.5 text-[10px] text-white/45">One conversation at a time</p></div></div>
				</div>
			</section>

			<section id="how" className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-28"><div className="max-w-xl"><p className="text-xs font-semibold uppercase tracking-[.2em] text-orange-400">Simple by design</p><h2 className="mt-4 text-3xl font-semibold tracking-[-.04em] sm:text-4xl">A better way to move forward.</h2><p className="mt-4 leading-7 text-white/50">No awkward networking. Just good people, thoughtful conversations, and practical next steps.</p></div><div className="mt-12 grid gap-4 md:grid-cols-3">{[["01", "Tell us where you’re headed", "Share what you’re working toward and what kind of support would make a difference."], ["02", "Meet your kind of people", "Find experienced mentors who understand your goals and have walked a similar path."], ["03", "Turn advice into action", "Have a real conversation, leave with clarity, and keep building at your own pace."]].map(([number, title, description]) => <article key={number} className="group rounded-3xl border border-white/[0.08] bg-white/[0.025] p-6 transition duration-300 hover:-translate-y-1 hover:border-orange-400/30 sm:p-7"><span className="text-sm text-orange-400">{number}</span><h3 className="mt-8 text-lg font-semibold">{title}</h3><p className="mt-3 text-sm leading-6 text-white/45">{description}</p></article>)}</div></section>

			<section id="mentors" className="mx-6 rounded-[32px] border border-white/[0.08] bg-[#121212] px-6 py-16 sm:px-10 lg:mx-auto lg:max-w-7xl lg:px-14 lg:py-20">
				<div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
					<div><p className="text-xs font-semibold uppercase tracking-[.2em] text-orange-400">Good people, great perspective</p><h2 className="mt-4 text-3xl font-semibold tracking-[-.04em] sm:text-4xl">Mentors ready to meet you.</h2></div>
					<Link href="/login" className="inline-flex items-center gap-2 text-sm text-white/65 transition hover:text-orange-400">Meet all mentors <Arrow /></Link>
				</div>
				<Suspense fallback={<MentorCardsFallback />}>
					<MentorCards />
				</Suspense>
			</section>

			<section id="stories" className="mx-auto max-w-4xl px-6 py-24 text-center lg:py-28"><span className="text-4xl text-orange-400">“</span><blockquote className="mx-auto mt-2 max-w-3xl text-2xl font-medium leading-relaxed tracking-tight sm:text-3xl">I stopped trying to figure it all out alone. One conversation gave me the confidence to make my move.</blockquote><div className="mt-7"><p className="text-sm font-semibold">Maya R.</p><p className="mt-1 text-xs text-white/45">Early-career designer · MentorMe member</p></div></section>

			<section id="start" className="relative mx-6 mb-16 overflow-hidden rounded-[32px] bg-orange-400 px-6 py-14 text-center text-black sm:px-12 sm:py-16 lg:mx-auto lg:max-w-7xl"><div className="pointer-events-none absolute -right-12 -top-32 h-72 w-72 rounded-full border border-black/10" /><div className="pointer-events-none absolute -bottom-48 left-10 h-80 w-80 rounded-full border border-black/10" /><div className="relative"><p className="text-xs font-semibold uppercase tracking-[.2em] text-black/60">Your next step is closer than you think</p><h2 className="mx-auto mt-4 max-w-2xl text-3xl font-semibold tracking-[-.045em] sm:text-5xl">You don’t have to do it alone.</h2><p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-black/65">Find someone who sees your potential—and knows how to help you get there.</p><Link href="/signup" className="mt-8 inline-flex items-center gap-3 rounded-full bg-black px-6 py-3.5 text-sm font-semibold text-white transition duration-300 hover:-translate-y-0.5 hover:bg-black/80">Let’s find your mentor <Arrow /></Link></div></section>

			<footer className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 pb-8 text-xs text-white/35 sm:flex-row lg:px-10"><Link href="/" className="font-semibold text-white/70">mentor<span className="text-orange-400">me</span></Link><p>Good things grow together. © 2026 MentorMe</p><div className="flex gap-5"><Link className="transition hover:text-white" href="/">Privacy</Link><Link className="transition hover:text-white" href="/">Terms</Link><a className="transition hover:text-white" href="mailto:hello@mentor-me.example">Contact</a></div></footer>
			<style>{`@keyframes fadeUp { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }`}</style>
		</main>
	);
}