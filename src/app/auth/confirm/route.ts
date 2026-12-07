import { type EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
	const { searchParams, origin } = new URL(request.url);
	const tokenHash = searchParams.get("token_hash");
	const type = searchParams.get("type") as EmailOtpType | null;

	// Only allow redirects to pages on this site
	const nextParam = searchParams.get("next") ?? "/dashboard";
	const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/dashboard";

	if (tokenHash && type) {
		const supabase = await createClient();
		const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
		if (!error) return NextResponse.redirect(`${origin}${next}`);
	}

	// Expired, already used, or invalid link
	return NextResponse.redirect(`${origin}/reset-password`);
}