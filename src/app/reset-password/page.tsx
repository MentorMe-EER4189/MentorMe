"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
	const router = useRouter();
	const supabase = createClient();

	const [ready, setReady] = useState<"checking" | "ok" | "invalid">("checking");
	const [password, setPassword] = useState("");
	const [confirm, setConfirm] = useState("");
	const [error, setError] = useState("");
	const [loading, setLoading] = useState(false);

	// The reset link signs the user in briefly; without that session the link is invalid or expired
	useEffect(() => {
		supabase.auth.getUser().then(({ data }) => setReady(data.user ? "ok" : "invalid"));
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	function check(): string {
		if (password.length < 8) return "Password must be at least 8 characters.";
		if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password))
			return "Include an uppercase letter, a lowercase letter, and a number.";
		if (confirm !== password) return "Passwords do not match.";
		return "";
	}

	async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const problem = check();
		if (problem) return setError(problem);

		setLoading(true);
		setError("");
		const { error } = await supabase.auth.updateUser({ password });
		setLoading(false);

		if (error) {
			setError(
				error.code === "same_password"
					? "Your new password must be different from the old one."
					: error.message
			);
			return;
		}

		router.replace("/dashboard"); // /dashboard forwards admins and mentors to their own pages
		router.refresh();
	}

	const inputClass = "mt-2 w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm outline-none transition placeholder:text-white/25 focus:border-orange-400";

	return (
		<main className="grid min-h-dvh place-items-center bg-[#090909] px-4 py-10 text-white selection:bg-orange-400 selection:text-black sm:px-6">
			<div className="w-full max-w-md">
				<Link href="/" className="mb-8 flex items-center justify-center gap-2 text-lg font-semibold tracking-tight">
					<span className="grid h-8 w-8 place-items-center rounded-lg bg-orange-400 font-black text-black">m</span>
					mentor<span className="-ml-2 text-orange-400">me</span>
				</Link>

				{ready === "checking" && <div className="h-64 rounded-[30px] border border-white/10 bg-[#151515]" />}

				{ready === "invalid" && (
					<div className="rounded-[24px] border border-white/10 bg-[#151515] p-5 text-center shadow-2xl shadow-black/50 sm:rounded-[30px] sm:p-9">
						<h1 className="text-2xl font-semibold tracking-tight">This link has expired</h1>
						<p className="mt-3 text-sm leading-6 text-white/55">
							Reset links work once and expire after a short time. Request a new one and open it in the same browser.
						</p>
						<Link href="/forgot-password" className="mt-7 block w-full rounded-full bg-orange-400 py-3.5 text-sm font-semibold text-black transition hover:bg-orange-300">
							Request a new link
						</Link>
					</div>
				)}

				{ready === "ok" && (
					<form onSubmit={handleSubmit} noValidate className="rounded-[24px] border border-white/10 bg-[#151515] p-5 shadow-2xl shadow-black/50 sm:rounded-[30px] sm:p-9">
						<h1 className="text-2xl font-semibold tracking-tight">Set a new password</h1>
						<p className="mt-2 text-sm text-white/50">Choose a strong password you haven’t used before.</p>

						<label className="mt-7 block text-xs text-white/60" htmlFor="password">New password</label>
						<input id="password" type="password" autoComplete="new-password" value={password} onChange={(e) => { setPassword(e.target.value); setError(""); }} placeholder="••••••••" className={inputClass} />

						<label className="mt-5 block text-xs text-white/60" htmlFor="confirm">Confirm new password</label>
						<input id="confirm" type="password" autoComplete="new-password" value={confirm} onChange={(e) => { setConfirm(e.target.value); setError(""); }} placeholder="••••••••" className={inputClass} />

						<p className="mt-3 text-[11px] text-white/35">At least 8 characters with an uppercase letter, a lowercase letter, and a number.</p>

						{error && <p className="mt-4 text-xs text-red-400">{error}</p>}

						<button type="submit" disabled={loading} className="mt-7 w-full rounded-full bg-orange-400 py-3.5 text-sm font-semibold text-black transition duration-300 hover:-translate-y-0.5 hover:bg-orange-300 disabled:opacity-50">
							{loading ? "Saving..." : "Update password"}
						</button>
					</form>
				)}
			</div>
		</main>
	);
}