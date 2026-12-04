"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Bell, Settings, Search, SlidersHorizontal, X } from "lucide-react";
import Navbar from "../../components/dashboard/Navbar";
import { mentorsData } from "../../data/mentors";



const categories = ["All", "Engineering", "Education", "Finance", "HR"] as const;

export default function MentorListPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [showFilters, setShowFilters] = useState(false);

  const filteredMentors = useMemo(() => {
    return mentorsData.filter((mentor) => {
      const matchesQuery =
        mentor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        mentor.role.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        selectedCategory === "All" || mentor.category === selectedCategory;
      return matchesQuery && matchesCategory;
    });
  }, [searchQuery, selectedCategory]);

  return (
    <div className="flex min-h-screen flex-col bg-[#ff7a22]">
      {/* Unified Mobile & Desktop Top Navbar (with Hamburger + More Options) */}
      <Navbar />

      {/* Rounded Peach Main Container with Curved Bottom Accent */}
      <main className="relative flex-1 rounded-t-[36px] bg-[#fde6d6] px-5 pt-6 pb-20 sm:px-8 md:px-12 md:pt-8">
        <div className="mx-auto max-w-5xl">
          {/* Top-right Utility Icons (Bell & Settings) */}
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              aria-label="Notifications"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#ff7a22] text-white shadow-xs transition hover:bg-[#e66815]"
            >
              <Bell className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Settings"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[#ff7a22] transition hover:bg-orange-200/50"
            >
              <Settings className="h-6 w-6" />
            </button>
          </div>

          {/* Page Title */}
          <div className="mt-1 flex flex-col justify-between gap-2 md:flex-row md:items-end">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950 md:text-3xl">
                Find your mentor
              </h1>
              <p className="mt-1 hidden text-sm text-neutral-600 md:block">
                Browse verified mentors across engineering, education, finance,
                and HR.
              </p>
            </div>
          </div>

          {/* Search Pill Bar */}
          <div className="mt-4">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-4 h-4 w-4 text-neutral-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Your Mentor"
                className="h-11 w-full rounded-full bg-white pr-10 pl-11 text-sm text-neutral-900 placeholder-neutral-400 shadow-xs outline-none transition focus:ring-2 focus:ring-[#ff7a22]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-4 text-neutral-400 hover:text-neutral-700"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Filter Trigger & Category Pills */}
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
              {showFilters ? (
                <div className="flex flex-wrap items-center gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                        selectedCategory === cat
                          ? "bg-[#ff7a22] text-white"
                          : "bg-white/80 text-neutral-700 hover:bg-white"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              ) : (
                <span className="text-xs font-medium text-neutral-500">
                  Showing {filteredMentors.length} mentors
                </span>
              )}

              <button
                type="button"
                onClick={() => setShowFilters(!showFilters)}
                className="ml-auto inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-neutral-900 transition hover:text-[#ff7a22]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                {showFilters ? "Hide Filter" : "Filter"}
              </button>
            </div>
          </div>

          {/* Mentor List (Clean Rows on Mobile, 2-Column Cards on Desktop) */}
          {filteredMentors.length === 0 ? (
            <div className="mt-10 rounded-2xl bg-white/70 p-8 text-center text-sm font-medium text-neutral-500">
              No mentors match &ldquo;{searchQuery}&rdquo;. Try another name or
              role.
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-2 md:gap-4">
              {filteredMentors.map((mentor) => (
                <div
                  key={mentor.id}
                  className="flex items-center justify-between gap-3 rounded-2xl px-2 py-2 transition hover:bg-white/60 md:bg-white/75 md:p-4 md:shadow-xs"
                >
                  {/* Left: Avatar + Name & Role */}
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div className="relative shrink-0">
                      <img
                        src={mentor.avatarUrl}
                        alt={mentor.name}
                        className="h-12 w-12 rounded-full object-cover ring-2 ring-white md:h-14 md:w-14"
                      />
                      {mentor.available && (
                        <span
                          title="Available now"
                          className="absolute right-0 bottom-0 h-3 w-3 rounded-full border-2 border-[#fde6d6] bg-emerald-500 md:border-white"
                        />
                      )}
                    </div>

                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-bold text-neutral-950 md:text-base">
                        {mentor.name}
                      </h2>
                      <p className="truncate text-xs font-medium text-neutral-500">
                        {mentor.role}
                      </p>
                    </div>
                  </div>

                  {/* Right: View More & Send Message Action Pills */}
                  <div className="flex shrink-0 items-center gap-2">
                    <Link
                      href={`/mentors/${mentor.id}`}
                      className="rounded-full bg-[#f8d0b3] px-3 py-1.5 text-[11px] font-semibold text-[#d96214] transition hover:bg-[#f3be97] md:px-3.5 md:text-xs"
                    >
                      View More
                    </Link>
                    <Link
                      href={`/messages?mentor=${mentor.id}`}
                      className="rounded-full bg-[#ff7a22] px-3 py-1.5 text-[11px] font-semibold text-white shadow-2xs transition hover:bg-[#e56815] md:px-3.5 md:text-xs"
                    >
                      Send message
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Bottom Curved Orange Footer Band matching your mockup */}
      <footer className="-mt-8 h-14 rounded-t-[36px] bg-[#ff7a22]" />
    </div>
  );
}