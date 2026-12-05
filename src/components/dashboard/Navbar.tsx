"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  MoreVertical,
  User,
  TrendingUp,
  LogOut,
} from "lucide-react";

const navItems = [
  { name: "Dashboard", href: "/" },
  { name: "Find Mentors", href: "/mentors" },
  { name: "Book session", href: "/book-session" },
  { name: "Message", href: "/messages" },
  { name: "Documents", href: "/documents" },
  { name: "History", href: "/history" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [desktopMenuOpen, setDesktopMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="w-full bg-[#ff7a22] px-6 pt-5 pb-7 text-white md:px-8 md:pt-4 md:pb-8">
      <div className="mx-auto flex max-w-6xl items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="text-2xl font-extrabold tracking-tight">
          <span className="text-white">mentor</span>
          <span className="text-neutral-950">Me</span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden items-center gap-10 md:flex">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`text-sm transition-colors ${
                  isActive
                    ? "font-bold text-neutral-950"
                    : "font-medium text-white/95 hover:text-neutral-950"
                }`}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Desktop More Options Dropdown Button */}
        <div className="relative hidden md:block">
          <button
            type="button"
            onClick={() => setDesktopMenuOpen(!desktopMenuOpen)}
            aria-label="More options"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
          >
            <MoreVertical className="h-5 w-5" />
          </button>

          {desktopMenuOpen && (
            <div className="absolute right-0 z-50 mt-2 w-48 rounded-2xl border border-orange-100 bg-white py-2 text-sm font-medium text-neutral-800 shadow-lg">
              <Link
                href="/profile"
                onClick={() => setDesktopMenuOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-orange-50"
              >
                <User className="h-4 w-4 text-[#ff7a22]" />
                Profile
              </Link>
              <Link
                href="/progress"
                onClick={() => setDesktopMenuOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-orange-50"
              >
                <TrendingUp className="h-4 w-4 text-[#ff7a22]" />
                Progress Report
              </Link>
              <div className="my-1 h-[1px] bg-neutral-100" />
              <Link
                href="/login"
                onClick={() => setDesktopMenuOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2.5 text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                Log out
              </Link>
            </div>
          )}
        </div>

        {/* Mobile More Options / Hamburger Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle mobile menu"
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-white/15 text-white transition hover:bg-white/25 md:hidden"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Collapsible Drawer */}
      {mobileMenuOpen && (
        <nav className="mx-auto mt-4 flex max-w-6xl flex-col gap-1 rounded-2xl bg-white p-3 text-sm font-semibold text-neutral-900 shadow-lg md:hidden">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`rounded-xl px-4 py-2.5 transition ${
                  isActive
                    ? "bg-[#fde8d7] font-bold text-[#ff7a22]"
                    : "hover:bg-orange-50"
                }`}
              >
                {item.name}
              </Link>
            );
          })}

          <div className="my-1 h-[1px] bg-neutral-100" />

          <Link
            href="/progress"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2.5 rounded-xl px-4 py-2.5 hover:bg-orange-50"
          >
            <TrendingUp className="h-4 w-4 text-[#ff7a22]" />
            Progress Report
          </Link>
          <Link
            href="/profile"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2.5 rounded-xl px-4 py-2.5 hover:bg-orange-50"
          >
            <User className="h-4 w-4 text-[#ff7a22]" />
            Profile
          </Link>
          <Link
            href="/login"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-red-600 hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </Link>
        </nav>
      )}
    </header>
  );
}