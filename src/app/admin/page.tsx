import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminClient, { type AdminMentor, type AdminSession, type Person } from "./AdminClient";

async function signOut() {
	"use server";
	const supabase = await createClient();
	await supabase.auth.signOut();
	redirect("/login");
}

async function AdminContent() {
	const supabase = await createClient();
	const { data: { user } } = await supabase.auth.getUser();
	if (!user) redirect("/login");

	const { data: me } = await supabase.from("profiles").select("role").eq("id", user.id).single();
	if (me?.role !== "admin") redirect("/dashboard");

	const [people, mentors, sessions] = await Promise.all([
		supabase
			.from("profiles")
			.select("id, email, first_name, last_name, mobile, date_of_birth, gender, district, role, mentor_status, mentor_title, mentor_category, mentor_bio, created_at")
			.order("created_at", { ascending: false })
			.limit(1000),
		supabase.from("mentors").select("id, user_id, name, role, category, rating, active").order("name"),
		supabase
			.from("sessions")
			.select("id, user_id, mentor_id, scheduled_at, topic, status, created_at")
			.order("scheduled_at", { ascending: false })
			.limit(1000),
	]);

	return (
		<AdminClient
			meId={user.id}
			people={(people.data ?? []) as Person[]}
			mentors={(mentors.data ?? []) as AdminMentor[]}
			sessions={(sessions.data ?? []) as AdminSession[]}
			signOut={signOut}
		/>
	);
}

export default function AdminPage() {
	return (
		<Suspense fallback={<main className="min-h-screen bg-[#090909]" />}>
			<AdminContent />
		</Suspense>
	);
}