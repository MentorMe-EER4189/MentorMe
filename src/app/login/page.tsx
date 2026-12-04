"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { createClient } from "../../lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Check email and password against Supabase Auth
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      alert("Login failed: " + error.message);
      setLoading(false);
      return;
    }

    router.push("/");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-[#f6a623] via-[#ff7a22] to-[#f46b3f] lg:flex-row">
      {/* BRAND PANEL */}
      <div className="flex flex-col items-center justify-center px-8 pt-16 pb-12 text-center lg:w-1/2 lg:px-16 lg:py-0">
        <Link
          href="/"
          className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl"
        >
          <span className="text-white">mentor</span>
          <span className="text-neutral-950">Me</span>
        </Link>

        <p className="mt-4 hidden max-w-md text-base font-medium text-white/95 lg:block">
          Connect with experienced industry mentors, schedule 1-on-1 guidance
          sessions, and accelerate your growth journey.
        </p>
      </div>

      {/* FORM PANEL */}
      <div className="flex flex-1 flex-col justify-center rounded-t-[40px] bg-white px-7 py-10 shadow-xl sm:px-12 lg:w-1/2 lg:rounded-none lg:px-20 lg:shadow-none">
        <div className="mx-auto w-full max-w-md">
          <div className="text-center">
            <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-3xl">
              Welcome back !
            </h1>
            <p className="mt-1.5 text-xs font-medium text-neutral-400 sm:text-sm">
              Login to your mentor me account
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-8 space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-semibold text-neutral-800"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-12 w-full rounded-full bg-[#e5e5e5] px-5 text-sm text-neutral-900 placeholder-neutral-400 outline-none transition focus:bg-neutral-200 focus:ring-2 focus:ring-[#ff7a22]"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-semibold text-neutral-800"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-12 w-full rounded-full bg-[#e5e5e5] pr-12 pl-5 text-sm text-neutral-900 placeholder-neutral-400 outline-none transition focus:bg-neutral-200 focus:ring-2 focus:ring-[#ff7a22]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-4 -translate-y-1/2 text-neutral-500 hover:text-neutral-800"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="pt-1 text-center text-xs font-medium text-neutral-800 sm:text-sm">
              Forgot your password?{" "}
              <Link
                href="/reset-password"
                className="font-semibold text-[#ff7a22] hover:underline"
              >
                Reset
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="h-12 w-full cursor-pointer rounded-full bg-[#ff7a22] text-sm font-bold text-neutral-950 shadow-xs transition hover:bg-[#eb6914] active:scale-[0.99] disabled:opacity-50"
            >
              {loading ? "Logging in..." : "Log in"}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="mb-3 text-xs font-medium text-neutral-800 sm:text-sm">
              New to mentor<span className="text-[#ff7a22]">Me</span> ?
            </p>
            <Link
              href="/signup"
              className="flex h-12 w-full items-center justify-center rounded-full bg-[#ff7a22] text-sm font-bold text-white shadow-xs transition hover:bg-[#eb6914] active:scale-[0.99]"
            >
              Sign up
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}