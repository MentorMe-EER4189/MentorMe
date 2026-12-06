import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import DashboardClient, { type Goal, type Mentor, type Session } from "./DashboardClient";

async function signOut() {
	"use server";
	const supabase = await createClient();
	await supabase.auth.signOut();
	redirect("/login");
}

async function DashboardContent() {
	const supabase = await createClient();
	const { data: { user } } = await supabase.auth.getUser();
	if (!user) redirect("/login");

	const [profile, mentors, sessions, goals] = await Promise.all([
		supabase.from("profiles").select("first_name, created_at").eq("id", user.id).single(),
		supabase.from("mentors").select("*").order("rating", { ascending: false }),
		supabase.from("sessions").select("*, mentors(name, role)").order("scheduled_at"),
		supabase.from("goals").select("*").order("created_at", { ascending: false }),
	]);

	return (
		<DashboardClient
			firstName={profile.data?.first_name ?? user.email ?? "there"}
			memberSince={profile.data?.created_at ?? null}
			mentors={(mentors.data ?? []) as Mentor[]}
			sessions={(sessions.data ?? []) as Session[]}
			goals={(goals.data ?? []) as Goal[]}
			signOut={signOut}
		/>
	);
}

export default function Dashboard() {
	return (
		<Suspense fallback={<main className="min-h-screen bg-[#090909]" />}>
			<DashboardContent />
		</Suspense>
	);
}