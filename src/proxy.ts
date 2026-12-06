import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

type CookieToSet = { name: string; value: string; options: CookieOptions };

const protectedPaths = ["/dashboard", "/mentor", "/admin", "/pending"];

export async function proxy(request: NextRequest) {
	let response = NextResponse.next({ request });

	const supabase = createServerClient(
		process.env.NEXT_PUBLIC_SUPABASE_URL!,
		process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
		{
			cookies: {
				getAll() {
					return request.cookies.getAll();
				},
				setAll(cookiesToSet: CookieToSet[]) {
					cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
					response = NextResponse.next({ request });
					cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
				},
			},
		}
	);

	const { data: { user } } = await supabase.auth.getUser();
	const path = request.nextUrl.pathname;

	if (!user && protectedPaths.some((p) => path.startsWith(p))) {
		const url = request.nextUrl.clone();
		url.pathname = "/login";
		return NextResponse.redirect(url);
	}

	if (user && (path === "/login" || path === "/signup")) {
		const url = request.nextUrl.clone();
		url.pathname = "/dashboard"; // /dashboard routes each role to its own page
		return NextResponse.redirect(url);
	}

	return response;
}

export const config = {
	matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};