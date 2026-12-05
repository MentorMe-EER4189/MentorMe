"use client";

import { use } from "react";
import Link from "next/link";
import {
  Mail,
  Calendar,
  Star,
  User,
  Home,
  ArrowLeft,
} from "lucide-react";
import Navbar from "../../../components/dashboard/Navbar";
import { mentorsData } from "../../../data/mentors";

const dummySkills = [
  { label: "Mentorship & Guidance", level: 82 },
  { label: "Industry Strategy", level: 92 },
  { label: "Communication", level: 88 },
  { label: "Problem Solving", level: 95 },
];

export default function MentorProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const mentor =
    mentorsData.find((item) => item.id === id) || mentorsData[2];

  return (
    <div className="min-h-screen bg-[#ff7a22] pb-20 md:pb-12">
      {/* Unified Mobile & Desktop Navbar */}
      <Navbar/>

      {/* Orange Hero Profile Header */}
      <section className="mx-auto max-w-5xl px-6 pt-2 pb-8 text-center text-white">
        <div className="mb-3 flex justify-start">
          <Link className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold text-white transition hover:bg-white/25" href="/mentors">
            <ArrowLeft className="h-3.5 w-3.5"/>
            All Mentors
          </Link>
        </div>

        {/* Circular Mentor Portrait */}
        <div className="mx-auto h-28 w-28 overflow-hidden rounded-full border-4 border-white/25 bg-[#c95224] shadow-md md:h-32 md:w-32">
          <img
            src={mentor.avatarUrl}
            alt={mentor.name}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Dynamic Mentor Name & Role */}
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-neutral-950 md:text-3xl">
          {mentor.name}
        </h1>
        <p className="mt-1 text-sm font-medium text-white/95 md:text-base">
          {mentor.role}
        </p>
      </section>

      {/* Rounded Peach Content Sheet */}
      <main className="mx-auto min-h-[calc(100vh-320px)] max-w-5xl rounded-t-[36px] bg-[#fde6d6] px-6 pt-7 pb-14 shadow-sm md:rounded-[32px] md:px-12 md:py-10">
        {/* Action Buttons Row: Message & Schedule */}
        <div className="mx-auto flex max-w-md items-center justify-center gap-4">
          <Link className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#ff7a22] px-5 py-3 text-sm font-bold text-neutral-950 shadow-xs transition hover:bg-[#e56815]" href="{`/messages?mentor=${mentor.id}`}">
            <Mail className="h-4 w-4"/>
            Message
          </Link>
          <Link className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#ff7a22] px-5 py-3 text-sm font-bold text-neutral-950 shadow-xs transition hover:bg-[#e56815]" href="{`/book-session?mentor=${mentor.id}`}">
            <Calendar className="h-4 w-4"/>
            Schedule
          </Link>
        </div>

        {/* Responsive Grid: About + Skills on Desktop, Stacked on Mobile */}
        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* About Section */}
          <section className="md:col-span-6">
            <h2 className="text-base font-bold text-[#ff7a22] md:text-lg">
              About {mentor.shortName}.
            </h2>
            <p className="mt-2.5 text-xs leading-relaxed text-neutral-700 md:text-sm">
              Dedicated {mentor.role.toLowerCase()} with hands-on industry
              experience guiding students and early-career professionals.
              Focused on practical skill-building, clear career roadmaps, and
              personalized 1-on-1 mentorship tailored to your learning pace.
            </p>
          </section>

          {/* Skills Section */}
          <section className="md:col-span-6">
            <h2 className="text-base font-bold text-[#ff7a22] md:text-lg">
              Skills
            </h2>

            <div className="mt-3 space-y-3.5">
              {dummySkills.map((skill) => (
                <div key={skill.label}>
                  <p className="mb-1 text-[11px] font-medium text-neutral-700 md:text-xs">
                    {skill.label}
                  </p>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/70">
                    <div
                      className="h-full rounded-full bg-[#ff7a22]"
                      style={{ width: `${skill.level}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Children's Thoughts / Student Reviews Section */}
        <section className="mt-8 border-t border-orange-200/70 pt-6">
          <h2 className="text-base font-bold text-[#ff7a22] md:text-lg">
            Children&apos;s thoughts,
          </h2>

          <div className="mt-4 flex items-start gap-3.5 rounded-2xl bg-white/50 p-4">
            <img
              src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80"
              alt="Hiran Sankha"
              className="h-10 w-10 shrink-0 rounded-full object-cover"
            />

            <div className="flex-1">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-neutral-900 md:text-sm">
                    Hiran Sankha
                  </h3>
                  {/* 4-Star Rating Row */}
                  <div className="mt-0.5 flex items-center gap-0.5 text-[#ff7a22]">
                    {[1, 2, 3, 4].map((star) => (
                      <Star className="h-3 w-3 fill-[#ff7a22]" key="{star}"/>
                    ))}
                    <Star className="h-3 w-3 text-[#ff7a22]"/>
                  </div>
                </div>

                <Star className="h-4 w-4 text-[#ff7a22]"/>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-neutral-600">
                Very supportive and easy to talk to. Every session gave me clear
                direction and practical steps I could apply immediately.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Mobile Curved Bottom Navigation Dock */}
      <footer className="fixed inset-x-0 bottom-0 z-30 md:hidden">
        <div className="relative mx-auto flex h-16 max-w-md items-center justify-around rounded-t-[28px] bg-[#ff7a22] px-8 shadow-lg">
          <Link aria-label="Profile" className="flex h-10 w-10 items-center justify-center rounded-full bg-[#fde8d7] text-[#ff7a22] transition hover:scale-105" href="/profile">
            <User className="h-5 w-5"/>
          </Link>

          <Link aria-label="Dashboard Home" className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-[#fde8d7] text-[#ff7a22] shadow-md transition hover:scale-105" href="/">
            <Home className="h-6 w-6"/>
          </Link>

          <Link aria-label="Messages" className="flex h-10 w-10 items-center justify-center rounded-full bg-[#fde8d7] text-[#ff7a22] transition hover:scale-105" href="/messages">
            <Mail className="h-5 w-5"/>
          </Link>
        </div>
      </footer>
    </div>
  );
}