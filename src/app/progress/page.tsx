"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Bell,
  Settings,
  Menu,
  User,
  Home,
  Mail,
  ArrowLeft,
  X,
} from "lucide-react";
import Navbar from "../../components/dashboard/Navbar";

const weeklyMinutes = [
  { day: "Mon", value: 115 },
  { day: "Tue", value: 230 },
  { day: "Wed", value: 145 },
  { day: "Thu", value: 75 },
  { day: "Fri", value: 65 },
  { day: "Sat", value: 105 },
  { day: "Sun", value: 125 },
];

const timeLabels = ["12a", "2a", "4a", "6a", "8a", "10a", "12p", "2p", "4p", "6p", "8p", "10p"];

// 7 days (Su - Sa) x 12 two-hour slots matching your activity matrix
const heatmapRows: { day: string; values: number[] }[] = [
  { day: "Su", values: [2, 0, 0, 0, 0, 1, 2, 1, 3, 4, 0, 1, 2, 2, 6] },
  { day: "Mo", values: [2, 1, 3, 0, 0, 2, 4, 1, 5, 1, 5, 7, 1, 6, 5] },
  { day: "Tu", values: [1, 3, 0, 1, 0, 2, 4, 4, 2, 4, 4, 1, 1, 8, 5] },
  { day: "We", values: [7, 3, 0, 0, 0, 1, 5, 4, 7, 1, 1, 7, 9, 5, 5] },
  { day: "Th", values: [1, 1, 0, 0, 0, 0, 3, 2, 1, 9, 8, 1, 6, 5, 5] },
  { day: "Fr", values: [7, 0, 0, 0, 0, 0, 5, 2, 2, 6, 9, 7, 6, 7, 8] },
  { day: "Sa", values: [5, 1, 0, 0, 0, 0, 2, 4, 1, 1, 3, 4, 6, 4, 4] },
];

function getHeatColor(val: number) {
  if (val === 0) return "bg-neutral-100 text-transparent";
  if (val <= 2) return "bg-[#ffdfb8] text-neutral-800";
  if (val <= 4) return "bg-[#ffb76b] text-neutral-900";
  if (val <= 6) return "bg-[#ff9436] text-neutral-950";
  return "bg-[#ff7a22] text-neutral-950 font-semibold";
}

export default function StudentProgressPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const maxBar = 240;

  return (
    <div className="min-h-screen bg-[#ff7a22] pb-24 lg:pb-12">
      {/* Desktop Top Navbar */}
      <div className="hidden lg:block">
        <Navbar />
      </div>

      {/* Mobile Top Header */}
      <header className="flex items-center justify-between px-6 pt-6 pb-8 text-white lg:hidden">
        <Link href="/" className="text-2xl font-extrabold tracking-tight">
          <span className="text-white">mentor</span>
          <span className="text-neutral-950">Me</span>
        </Link>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle Menu"
          className="rounded-lg p-1.5 text-white hover:bg-white/15"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </header>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <nav className="mx-6 mb-4 flex flex-col gap-2 rounded-2xl bg-white/95 p-4 text-sm font-semibold text-neutral-900 shadow-lg lg:hidden">
          <Link href="/" className="rounded-lg px-3 py-2 hover:bg-orange-50">
            Dashboard
          </Link>
          <Link href="/book-session" className="rounded-lg px-3 py-2 hover:bg-orange-50">
            Book session
          </Link>
          <Link href="/messages" className="rounded-lg px-3 py-2 hover:bg-orange-50">
            Message
          </Link>
          <Link href="/documents" className="rounded-lg px-3 py-2 hover:bg-orange-50">
            Documents
          </Link>
          <Link href="/history" className="rounded-lg px-3 py-2 hover:bg-orange-50">
            History
          </Link>
        </nav>

        
      )
    
      
      }

      {/* Main White Rounded Sheet */}
      <main className="mx-auto min-h-[calc(100vh-88px)] max-w-5xl rounded-t-[36px] bg-white px-6 pt-6 pb-12 shadow-sm lg:rounded-[32px] lg:px-10 lg:py-8">
        {/* Top Utility Icons Row */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 transition hover:text-[#ff7a22]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>

          <div className="flex items-center gap-2.5">
            <button
              aria-label="Notifications"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ff7a22] text-white transition hover:bg-[#e56815]"
            >
              <Bell className="h-4 w-4" />
            </button>
            <button
              aria-label="Settings"
              className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-700 transition hover:bg-orange-50"
            >
              <Settings className="h-4 w-4" />
            </button>
            <div className="h-8 w-8 rounded-full bg-[#ff7a22]" />
          </div>
        </div>

        {/* Section 1: Progress Stats + Weekly Bar Chart */}
        <div className="mt-4 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Column on Desktop: Heading + 2 Stat Cards */}
          <div className="lg:col-span-5">
            <h1 className="text-lg font-bold text-[#ff7a22] lg:text-xl">
              Progress
            </h1>

            <div className="mt-3 grid grid-cols-2 gap-3.5">
              {/* Progress Time Box */}
              <div className="rounded-2xl border border-[#ff7a22]/60 bg-[#fde8d7] px-4 py-4">
                <p className="text-xs font-bold text-[#ff7a22]">
                  Progress Time
                </p>
                <div className="mt-2 flex items-baseline justify-center gap-1">
                  <span className="text-4xl font-extrabold tracking-tight text-[#ff7a22] sm:text-5xl">
                    21
                  </span>
                  <span className="text-xs font-semibold text-[#ff7a22]">
                    hr
                  </span>
                </div>
              </div>

              {/* Avg Time Box */}
              <div className="rounded-2xl border border-[#ff7a22]/60 bg-[#fde8d7] px-4 py-4">
                <p className="text-xs font-bold text-[#ff7a22]">Avg Time</p>
                <div className="mt-2 flex items-baseline justify-center gap-1">
                  <span className="text-4xl font-extrabold tracking-tight text-[#ff7a22] sm:text-5xl">
                    14.5
                  </span>
                  <span className="text-xs font-semibold text-[#ff7a22]">
                    hr
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column on Desktop: Pill Bar Chart */}
          <div className="lg:col-span-7">
            <div className="relative pt-4">
              {/* Y-Axis Gridlines */}
              <div className="flex">
                <div className="flex w-9 flex-col justify-between pb-6 text-right text-[11px] font-medium text-neutral-500">
                  <span>200</span>
                  <span>150</span>
                  <span>100</span>
                  <span>50</span>
                  <span>0</span>
                </div>

                <div className="relative flex-1 pl-3">
                  {/* Horizontal Grid Lines */}
                  <div className="pointer-events-none absolute inset-x-3 top-1.5 bottom-6 flex flex-col justify-between">
                    {[0, 1, 2, 3, 4].map((line) => (
                      <div
                        key={line}
                        className="h-[1px] w-full bg-neutral-100"
                      />
                    ))}
                  </div>

                  {/* Pill Bars */}
                  <div className="relative z-10 flex h-48 items-end justify-between gap-2 px-1">
                    {weeklyMinutes.map((item) => {
                      const heightPercent = Math.round(
                        (item.value / maxBar) * 100
                      );
                      return (
                        <div
                          key={item.day}
                          className="flex h-full flex-1 flex-col items-center justify-end"
                        >
                          <div className="flex w-full flex-1 items-end justify-center">
                            <div
                              title={`${item.day}: ${item.value} mins`}
                              style={{ height: `${heightPercent}%` }}
                              className="w-6 max-w-[30px] rounded-full bg-[#ff7a22] transition-all duration-500 hover:bg-[#e56815] sm:w-7"
                            />
                          </div>
                          <span className="mt-2 text-[11px] font-medium text-neutral-600">
                            {item.day}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Upcoming Sessions Activity Heatmap */}
        <section className="mt-8">
          <h2 className="text-base font-bold text-[#ff7a22]">
            Upcoming Sessions
          </h2>

          <div className="mt-3 overflow-x-auto">
            <div className="min-w-[320px]">
              {/* Heatmap Rows */}
              <div className="space-y-[2px]">
                {heatmapRows.map((row) => (
                  <div key={row.day} className="flex items-center gap-2">
                    <span className="w-6 text-right text-[11px] font-medium text-neutral-600">
                      {row.day}
                    </span>
                    <div className="grid flex-1 grid-cols-15 gap-[2px]">
                      {row.values.map((val, idx) => (
                        <div
                          key={idx}
                          className={`flex h-6 items-center justify-center rounded-[2px] text-[10px] transition hover:opacity-85 lg:h-8 lg:text-xs ${getHeatColor(
                            val
                          )}`}
                        >
                          {val > 0 ? val : ""}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* X-Axis Hour Labels */}
              <div className="mt-2 flex items-center gap-2">
                <span className="w-6" />
                <div className="grid flex-1 grid-cols-12 text-center text-[10px] font-medium text-neutral-500">
                  {timeLabels.map((label) => (
                    <span key={label}>{label}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Mobile Bottom Curved Orange Dock */}
      <footer className="fixed inset-x-0 bottom-0 z-30 lg:hidden">
        <div className="relative mx-auto flex h-16 max-w-md items-center justify-around rounded-t-[28px] bg-[#ff7a22] px-8 shadow-lg">
          <Link
            href="/profile"
            aria-label="Profile"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#fde8d7] text-[#ff7a22] transition hover:scale-105"
          >
            <User className="h-5 w-5" />
          </Link>

          {/* Elevated Center Home Button */}
          <Link
            href="/"
            aria-label="Dashboard Home"
            className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-[#fde8d7] text-[#ff7a22] shadow-md transition hover:scale-105"
          >
            <Home className="h-6 w-6" />
          </Link>

          <Link
            href="/messages"
            aria-label="Messages"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#fde8d7] text-[#ff7a22] transition hover:scale-105"
          >
            <Mail className="h-5 w-5" />
          </Link>
        </div>
      </footer>
    </div>
  );
}