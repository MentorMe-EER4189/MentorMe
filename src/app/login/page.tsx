"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
	const router = useRouter();
	const supabase = createClient();

	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState("");
	const [showSignupHint, setShowSignupHint] = useState(false);
	const [loading, setLoading] = useState(false);

	async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setLoading(true);
		setError("");
		setShowSignupHint(false);

		const { data, error } = await supabase.auth.signInWithPassword({ email, password });

		if (error) {
			if (error.code === "invalid_credentials") {
				setError("Invalid email or password.");
				setShowSignupHint(true);
			} else if (error.code === "email_not_confirmed") {
				setError("Please confirm your email first. Check your inbox.");
			} else {
				setError(error.message);
			}
			setLoading(false);
			return;
		}

		// Look up the role so each user goes straight to the right dashboard
		const { data: profile } = await supabase
			.from("profiles")
			.select("role")
			.eq("id", data.user.id)
			.maybeSingle();

		const destination =
			profile?.role === "admin" ? "/admin" :
			profile?.role === "mentor" ? "/mentor" :
			"/dashboard"; // mentees, and pending or rejected mentor applicants

		router.replace(destination);
		router.refresh();
	}

	const inputClass = "mt-2 w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm outline-none transition placeholder:text-white/25 focus:border-orange-400";

	return (
		<main className="relative grid min-h-dvh place-items-center bg-[#090909] px-4 py-20 text-white selection:bg-orange-400 selection:text-black sm:px-6 sm:py-12">
			<Link
				href="/"
				className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-2 text-xs text-white/65 transition hover:border-orange-400 hover:bg-orange-400 hover:text-black sm:left-6 sm:top-6 sm:px-4 sm:text-sm"
			>
				<span aria-hidden="true">←</span> Back to home
			</Link>

			<div className="w-full max-w-md">
				<Link href="/" className="mb-8 flex items-center justify-center gap-2 text-lg font-semibold tracking-tight">
					<span className="grid h-8 w-8 place-items-center rounded-lg bg-orange-400 font-black text-black">m</span>
					mentor<span className="-ml-2 text-orange-400">me</span>
				</Link>

				<form onSubmit={handleSubmit} className="rounded-[24px] border border-white/10 bg-[#151515] p-5 shadow-2xl shadow-black/50 sm:rounded-[30px] sm:p-9">
					<h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
					<p className="mt-2 text-sm text-white/50">Log in to continue your mentorship journey.</p>

					<label className="mt-7 block text-xs text-white/60" htmlFor="email">Email</label>
					<input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputClass} />

					<div className="mt-5 flex items-center justify-between">
						<label className="block text-xs text-white/60" htmlFor="password">Password</label>
						<Link href="/forgot-password" className="text-xs text-orange-400 hover:underline">Forgot password?</Link>
					</div>
					<input id="password" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className={inputClass} />

					{error && <p className="mt-4 text-xs text-red-400">{error}</p>}
					{showSignupHint && (
						<p className="mt-2 text-xs text-white/60">
							No account yet?{" "}
							<Link href="/signup" className="font-medium text-orange-400 hover:underline">
								Create one
							</Link>
						</p>
					)}

					<button type="submit" disabled={loading} className="mt-7 w-full rounded-full bg-orange-400 py-3.5 text-sm font-semibold text-black transition duration-300 hover:-translate-y-0.5 hover:bg-orange-300 disabled:opacity-50">
						{loading ? "Please wait..." : "Log in"}
					</button>

					<p className="mt-6 text-center text-xs text-white/45">
						Don’t have an account?{" "}
						<Link href="/signup" className="text-orange-400 hover:underline">Create account</Link>
					</p>
				</form>
			</div>
		</main>
	);
}