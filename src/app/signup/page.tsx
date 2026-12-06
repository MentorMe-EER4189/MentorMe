"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const DISTRICTS = [
	"Ampara", "Anuradhapura", "Badulla", "Batticaloa", "Colombo",
	"Galle", "Gampaha", "Hambantota", "Jaffna", "Kalutara",
	"Kandy", "Kegalle", "Kilinochchi", "Kurunegala", "Mannar",
	"Matale", "Matara", "Monaragala", "Mullaitivu", "Nuwara Eliya",
	"Polonnaruwa", "Puttalam", "Ratnapura", "Trincomalee", "Vavuniya",
];

const GENDERS = [
	{ value: "male", label: "Male" },
	{ value: "female", label: "Female" },
	{ value: "other", label: "Other" },
];

const MIN_AGE = 16;

type FormValues = {
	firstName: string;
	lastName: string;
	mobile: string;
	email: string;
	dob: string;
	gender: string;
	district: string;
	password: string;
	confirmPassword: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

const NAME_REGEX = /^[A-Za-z\u0D80-\u0DFF\u0B80-\u0BFF][A-Za-z\u0D80-\u0DFF\u0B80-\u0BFF' -]{1,49}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MOBILE_REGEX = /^(?:\+94|0)7[0124-8]\d{7}$/;

function cleanMobile(raw: string) {
	return raw.replace(/[\s-]/g, "");
}

function toE164(raw: string) {
	const digits = cleanMobile(raw);
	return "+94" + (digits.startsWith("+94") ? digits.slice(3) : digits.slice(1));
}

function getAge(dob: string) {
	const birth = new Date(dob);
	const now = new Date();
	let age = now.getFullYear() - birth.getFullYear();
	const m = now.getMonth() - birth.getMonth();
	if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
	return age;
}

function validate(v: FormValues): FormErrors {
	const e: FormErrors = {};

	if (!v.firstName.trim()) e.firstName = "First name is required.";
	else if (!NAME_REGEX.test(v.firstName.trim())) e.firstName = "Use letters only (2–50 characters).";

	if (!v.lastName.trim()) e.lastName = "Last name is required.";
	else if (!NAME_REGEX.test(v.lastName.trim())) e.lastName = "Use letters only (2–50 characters).";

	if (!v.mobile.trim()) e.mobile = "Mobile number is required.";
	else if (!MOBILE_REGEX.test(cleanMobile(v.mobile))) e.mobile = "Enter a valid Sri Lankan mobile, e.g. 0771234567 or +94771234567.";

	if (!v.email.trim()) e.email = "Email is required.";
	else if (!EMAIL_REGEX.test(v.email.trim())) e.email = "Enter a valid email address.";

	if (!v.dob) e.dob = "Date of birth is required.";
	else if (new Date(v.dob) > new Date()) e.dob = "Date of birth can't be in the future.";
	else if (getAge(v.dob) > 120) e.dob = "Enter a valid date of birth.";
	else if (getAge(v.dob) < MIN_AGE) e.dob = `You must be at least ${MIN_AGE} years old.`;

	if (!v.gender) e.gender = "Please select a gender.";

	if (!v.district) e.district = "Please select your district.";

	if (!v.password) e.password = "Password is required.";
	else if (v.password.length < 8) e.password = "Password must be at least 8 characters.";
	else if (!/[a-z]/.test(v.password) || !/[A-Z]/.test(v.password) || !/\d/.test(v.password))
		e.password = "Include an uppercase letter, a lowercase letter, and a number.";

	if (!v.confirmPassword) e.confirmPassword = "Please confirm your password.";
	else if (v.confirmPassword !== v.password) e.confirmPassword = "Passwords do not match.";

	return e;
}

const inputClass =
	"mt-2 w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm outline-none transition placeholder:text-white/25 focus:border-orange-400";

function Field({ label, id, error, children }: { label: string; id: string; error?: string; children: React.ReactNode }) {
	return (
		<div>
			<label className="block text-xs text-white/60" htmlFor={id}>{label}</label>
			{children}
			{error && <p className="mt-1.5 text-xs text-red-400">{error}</p>}
		</div>
	);
}

function SignupForm() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const supabase = createClient();

	const [values, setValues] = useState<FormValues>({
		firstName: "",
		lastName: "",
		mobile: "",
		email: searchParams.get("email") ?? "",
		dob: "",
		gender: "",
		district: "",
		password: "",
		confirmPassword: "",
	});
	const [errors, setErrors] = useState<FormErrors>({});
	const [serverError, setServerError] = useState("");
	const [message, setMessage] = useState("");
	const [loading, setLoading] = useState(false);

	const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD in local time

	function update(field: keyof FormValues, value: string) {
		setValues((prev) => ({ ...prev, [field]: value }));
		if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
	}

	async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setServerError("");
		setMessage("");

		const found = validate(values);
		setErrors(found);
		if (Object.keys(found).length > 0) return;

		setLoading(true);

		const { data, error } = await supabase.auth.signUp({
			email: values.email.trim(),
			password: values.password,
			options: {
				emailRedirectTo: `${location.origin}/auth/callback`,
				data: {
					first_name: values.firstName.trim(),
					last_name: values.lastName.trim(),
					mobile: toE164(values.mobile),
					date_of_birth: values.dob,
					gender: values.gender,
					district: values.district,
				},
			},
		});

		setLoading(false);

		if (error) {
			setServerError(error.message);
			return;
		}

		// With email confirmation on, an existing email returns a user with no identities and no error.
		if (data.user && data.user.identities?.length === 0) {
			setServerError("An account with this email already exists. Try logging in instead.");
			return;
		}

		if (data.session) {
			router.push("/dashboard");
			router.refresh();
		} else {
			setMessage("Account created! Check your email to confirm your account.");
		}
	}

	return (
		<form onSubmit={handleSubmit} noValidate className="rounded-[30px] border border-white/10 bg-[#151515] p-7 shadow-2xl shadow-black/50 sm:p-9">
			<h1 className="text-2xl font-semibold tracking-tight">Create your account</h1>
			<p className="mt-2 text-sm text-white/50">Join MentorMe and find your guide.</p>

			<div className="mt-7 space-y-5">
				<div className="grid gap-5 sm:grid-cols-2">
					<Field label="First name" id="firstName" error={errors.firstName}>
						<input id="firstName" type="text" autoComplete="given-name" value={values.firstName} onChange={(e) => update("firstName", e.target.value)} placeholder="Nimal" className={inputClass} />
					</Field>
					<Field label="Last name" id="lastName" error={errors.lastName}>
						<input id="lastName" type="text" autoComplete="family-name" value={values.lastName} onChange={(e) => update("lastName", e.target.value)} placeholder="Perera" className={inputClass} />
					</Field>
				</div>

				<Field label="Mobile number" id="mobile" error={errors.mobile}>
					<input id="mobile" type="tel" autoComplete="tel" value={values.mobile} onChange={(e) => update("mobile", e.target.value)} placeholder="0771234567" className={inputClass} />
				</Field>

				<Field label="Email" id="email" error={errors.email}>
					<input id="email" type="email" autoComplete="email" value={values.email} onChange={(e) => update("email", e.target.value)} placeholder="you@example.com" className={inputClass} />
				</Field>

				<div className="grid gap-5 sm:grid-cols-2">
					<Field label="Date of birth" id="dob" error={errors.dob}>
						<input id="dob" type="date" max={today} value={values.dob} onChange={(e) => update("dob", e.target.value)} className={`${inputClass} [color-scheme:dark]`} />
					</Field>
					<Field label="District" id="district" error={errors.district}>
						<select id="district" value={values.district} onChange={(e) => update("district", e.target.value)} className={`${inputClass} [color-scheme:dark]`}>
							<option value="">Select district</option>
							{DISTRICTS.map((d) => (
								<option key={d} value={d}>{d}</option>
							))}
						</select>
					</Field>
				</div>

				<fieldset>
					<legend className="block text-xs text-white/60">Gender</legend>
					<div className="mt-2 flex flex-wrap gap-3">
						{GENDERS.map((g) => (
							<label
								key={g.value}
								className={`flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2.5 text-sm transition ${
									values.gender === g.value ? "border-orange-400 bg-orange-400/10 text-orange-300" : "border-white/10 text-white/60 hover:border-white/25"
								}`}
							>
								<input type="radio" name="gender" value={g.value} checked={values.gender === g.value} onChange={(e) => update("gender", e.target.value)} className="accent-orange-400" />
								{g.label}
							</label>
						))}
					</div>
					{errors.gender && <p className="mt-1.5 text-xs text-red-400">{errors.gender}</p>}
				</fieldset>

				<div className="grid gap-5 sm:grid-cols-2">
					<Field label="Password" id="password" error={errors.password}>
						<input id="password" type="password" autoComplete="new-password" value={values.password} onChange={(e) => update("password", e.target.value)} placeholder="••••••••" className={inputClass} />
					</Field>
					<Field label="Confirm password" id="confirmPassword" error={errors.confirmPassword}>
						<input id="confirmPassword" type="password" autoComplete="new-password" value={values.confirmPassword} onChange={(e) => update("confirmPassword", e.target.value)} placeholder="••••••••" className={inputClass} />
					</Field>
				</div>
				<p className="text-[11px] text-white/35">Password: at least 8 characters with an uppercase letter, a lowercase letter, and a number.</p>
			</div>

			{serverError && <p className="mt-5 text-xs text-red-400">{serverError}</p>}
			{message && <p className="mt-5 text-xs text-emerald-400">{message}</p>}

			<button type="submit" disabled={loading} className="mt-7 w-full rounded-full bg-orange-400 py-3.5 text-sm font-semibold text-black transition duration-300 hover:-translate-y-0.5 hover:bg-orange-300 disabled:opacity-50">
				{loading ? "Creating account..." : "Create account"}
			</button>

			<p className="mt-6 text-center text-xs text-white/45">
				Already have an account?{" "}
				<Link href="/login" className="text-orange-400 hover:underline">Log in</Link>
			</p>
		</form>
	);
}

export default function SignupPage() {
	return (
		<main className="grid min-h-screen place-items-center bg-[#090909] px-6 py-10 text-white selection:bg-orange-400 selection:text-black">
			<div className="w-full max-w-xl">
				<Link href="/" className="mb-8 flex items-center justify-center gap-2 text-lg font-semibold tracking-tight">
					<span className="grid h-8 w-8 place-items-center rounded-lg bg-orange-400 font-black text-black">m</span>
					mentor<span className="-ml-2 text-orange-400">me</span>
				</Link>
				<Suspense>
					<SignupForm />
				</Suspense>
			</div>
		</main>
	);
}