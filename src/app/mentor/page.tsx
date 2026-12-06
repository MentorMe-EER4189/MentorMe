import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import MentorClient, { type Mentee, type MentorProfile, type MentorSession } from "./MentorClient";

async function signOut() {
	"use server";
	const supabase = await createClient();
	await supabase.auth.signOut();
	redirect("/login");
}

async function MentorContent() {
	const supabase = await createClient();
	const { data: { user } } = await supabase.auth.getUser();
	if (!user) redirect("/login");

	const { data: mentor } = await supabase.from("mentors").select("*").eq("user_id", user.id).maybeSingle();
	if (!mentor) redirect("/dashboard"); // not an approved mentor

	const [sessions, mentees] = await Promise.all([
		supabase.from("sessions").select("id, scheduled_at, topic, status").eq("mentor_id", mentor.id).order("scheduled_at"),
		supabase.from("mentor_session_mentees").select("*"),
	]);

	return (
		<MentorClient
			mentor={mentor as MentorProfile}
			sessions={(sessions.data ?? []) as MentorSession[]}
			mentees={(mentees.data ?? []) as Mentee[]}
			signOut={signOut}
		/>
	);
}

export default function MentorPage() {
	return (
		<Suspense fallback={<main className="min-h-screen bg-[#090909]" />}>
			<MentorContent />
		</Suspense>
	);
}