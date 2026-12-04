"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { createClient } from "../../lib/supabase/client";

export default function SignUpPage() {
  const router = useRouter();
  const supabase = createClient();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // 1. Create the user account in Supabase Auth
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      alert("Sign up error: " + error.message);
      setLoading(false);
      return;
    }

    // 2. Save their First Name and Last Name into your 'profiles' table
    if (data.user) {
      const { error: profileError } = await supabase.from("profiles").insert({
        id: data.user.id,
        first_name: firstName,
        last_name: lastName,
        role: "student",
      });

      if (profileError) {
        alert("Profile error: " + profileError.message);
        setLoading(false);
        return;
      }

      alert("Account created successfully!");
      router.push("/");
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-[#ff7a22] via-[#c8641b] to-[#8f4914] lg:flex-row">
      {/* DESKTOP LEFT BRAND PANEL */}
      <div className="hidden flex-col items-center justify-center px-16 text-center lg:flex lg:w-1/2">
        <Link href="/" className="text-6xl font-extrabold tracking-tight">
          <span className="text-white">mentor</span>
          <span className="text-neutral-950">Me</span>
        </Link>

        <p className="mt-4 max-w-md text-base font-medium text-white/95">
          Start your mentorship journey today. Connect with dedicated industry
          mentors, track your learning progress, and book 1-on-1 guidance
          sessions.
        </p>
      </div>

      {/* FORM CONTAINER */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 sm:px-10 lg:w-1/2">
        <div className="w-full max-w-md">
          <div className="text-center">
            <h1 className="text-3xl font-extrabold tracking-tight text-neutral-950 sm:text-4xl">
              Sign up
            </h1>
            <p className="mt-1.5 text-xs font-medium text-white/95 sm:text-sm">
              Create an account or{" "}
              <Link href="/login" className="underline hover:text-neutral-950">
                sign in
              </Link>
            </p>
          </div>

          <form onSubmit={handleSignUp} className="mt-7">
            <div className="space-y-4 rounded-[32px] bg-white px-6 py-8 shadow-xl sm:px-8">
              <div>
                <label
                  htmlFor="firstName"
                  className="mb-1.5 block text-xs font-semibold text-neutral-800 sm:text-sm"
                >
                  First name
                </label>
                <input
                  id="firstName"
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Sineth"
                  className="h-11 w-full rounded-full bg-[#e5e5e5] px-5 text-sm text-neutral-900 placeholder-neutral-400 outline-none transition focus:bg-neutral-200 focus:ring-2 focus:ring-[#ff7a22]"
                />
              </div>

              <div>
                <label
                  htmlFor="lastName"
                  className="mb-1.5 block text-xs font-semibold text-neutral-800 sm:text-sm"
                >
                  Last name
                </label>
                <input
                  id="lastName"
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Perera"
                  className="h-11 w-full rounded-full bg-[#e5e5e5] px-5 text-sm text-neutral-900 placeholder-neutral-400 outline-none transition focus:bg-neutral-200 focus:ring-2 focus:ring-[#ff7a22]"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-xs font-semibold text-neutral-800 sm:text-sm"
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
                  className="h-11 w-full rounded-full bg-[#e5e5e5] px-5 text-sm text-neutral-900 placeholder-neutral-400 outline-none transition focus:bg-neutral-200 focus:ring-2 focus:ring-[#ff7a22]"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-xs font-semibold text-neutral-800 sm:text-sm"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="h-11 w-full rounded-full bg-[#e5e5e5] pr-12 pl-5 text-sm text-neutral-900 placeholder-neutral-400 outline-none transition focus:bg-neutral-200 focus:ring-2 focus:ring-[#ff7a22]"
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
            </div>

            <div className="mt-7 px-3">
              <button
                type="submit"
                disabled={loading}
                className="h-12 w-full cursor-pointer rounded-full bg-white text-sm font-bold text-[#ff7a22] shadow-md transition hover:bg-orange-50 active:scale-[0.99] disabled:opacity-50"
              >
                {loading ? "Creating account..." : "Sign up"}
              </button>
            </div>
          </form>

          <div className="mt-4 text-center">
            <Link
              href="/login"
              className="text-xs font-medium text-white/95 hover:underline sm:text-sm"
            >
              Already have an account ? <span className="font-bold">Log in</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}