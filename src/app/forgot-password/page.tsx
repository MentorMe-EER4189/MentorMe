"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function ForgotPasswordPage() {
	const supabase = createClient();

	const [email, setEmail] = useState("");
	const [error, setError] = useState("");
	const [sent, setSent] = useState(false);
	const [loading, setLoading] = useState(false);

	async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setError("");

		const clean = email.trim();
		if (!EMAIL_REGEX.test(clean)) return setError("Enter a valid email address.");

		setLoading(true);
		const { error } = await supabase.auth.resetPasswordForEmail(clean, {
			redirectTo: `${location.origin}/reset-password`,
		});
		setLoading(false);

		if (error) {
			setError(
				error.code === "over_email_send_rate_limit"
					? "Too many requests. Please wait a few minutes and try again."
					: error.message
			);
			return;
		}
		setSent(true);
	}

	const inputClass = "mt-2 w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm outline-none transition placeholder:text-white/25 focus:border-orange-400";

	return (
		<main className="relative grid min-h-dvh place-items-center bg-[#090909] px-4 py-20 text-white selection:bg-orange-400 selection:text-black sm:px-6 sm:py-12">
			<Link
				href="/login"
				className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-2 text-xs text-white/65 transition hover:border-orange-400 hover:bg-orange-400 hover:text-black sm:left-6 sm:top-6 sm:px-4 sm:text-sm"
			>
				<span aria-hidden="true">←</span> Back to login
			</Link>

			<div className="w-full max-w-md">
				<Link href="/" className="mb-8 flex items-center justify-center gap-2 text-lg font-semibold tracking-tight">
					<span className="grid h-8 w-8 place-items-center rounded-lg bg-orange-400 font-black text-black">m</span>
					mentor<span className="-ml-2 text-orange-400">me</span>
				</Link>

				{sent ? (
					<div className="rounded-[24px] border border-white/10 bg-[#151515] p-5 text-center shadow-2xl shadow-black/50 sm:rounded-[30px] sm:p-9">
						<span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-orange-400/10 text-2xl" aria-hidden="true">✉</span>
						<h1 className="mt-5 text-2xl font-semibold tracking-tight">Check your email</h1>
						<p className="mt-3 text-sm leading-6 text-white/55">
							If an account exists for <span className="text-white">{email.trim()}</span>, we’ve sent a link to reset your password. It may take a minute, and it’s worth checking your spam folder.
						</p>
						<p className="mt-3 text-xs text-white/40">Open the link in the same browser you used here.</p>
						<Link href="/login" className="mt-7 block w-full rounded-full bg-orange-400 py-3.5 text-sm font-semibold text-black transition hover:bg-orange-300">
							Back to login
						</Link>
					</div>
				) : (
					<form onSubmit={handleSubmit} noValidate className="rounded-[24px] border border-white/10 bg-[#151515] p-5 shadow-2xl shadow-black/50 sm:rounded-[30px] sm:p-9">
						<h1 className="text-2xl font-semibold tracking-tight">Forgot your password?</h1>
						<p className="mt-2 text-sm text-white/50">Enter your email and we’ll send you a link to reset it.</p>

						<label className="mt-7 block text-xs text-white/60" htmlFor="email">Email</label>
						<input id="email" type="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} placeholder="you@example.com" className={inputClass} />

						{error && <p className="mt-4 text-xs text-red-400">{error}</p>}

						<button type="submit" disabled={loading} className="mt-7 w-full rounded-full bg-orange-400 py-3.5 text-sm font-semibold text-black transition duration-300 hover:-translate-y-0.5 hover:bg-orange-300 disabled:opacity-50">
							{loading ? "Sending..." : "Send reset link"}
						</button>

						<p className="mt-6 text-center text-xs text-white/45">
							Remembered it?{" "}
							<Link href="/login" className="text-orange-400 hover:underline">Log in</Link>
						</p>
					</form>
				)}
			</div>
		</main>
	);
}