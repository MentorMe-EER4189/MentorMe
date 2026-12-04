"use client";

import { useState, useRef, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  ChevronLeft,
  Phone,
  Mail,
  Video,
  Send,
  User,
  Home,
} from "lucide-react";
import Navbar from "../../components/dashboard/Navbar";
import { mentorsData } from "../../data/mentors";

interface ChatMessage {
  id: string;
  sender: "mentor" | "student";
  text: string;
  timestamp: string;
  dayDivider?: string;
}

const initialMessages: ChatMessage[] = [
  {
    id: "m1",
    sender: "mentor",
    text: "Hello! Feel free to share what topics or career goals you would like to focus on in our next mentoring session.",
    timestamp: "10:15 AM",
    dayDivider: "Yesterday",
  },
  {
    id: "m2",
    sender: "student",
    text: "Hi! I would love to review my project roadmap and get advice on preparing for technical interviews.",
    timestamp: "10:18 AM",
  },
  {
    id: "m3",
    sender: "mentor",
    text: "That sounds like a great plan. Send over your current portfolio or draft notes whenever you're ready, and we will walk through them step by step.",
    timestamp: "10:22 AM",
  },
  {
    id: "m4",
    sender: "student",
    text: "Thank you! I will upload the documents today and book a slot for this week.",
    timestamp: "09:40 AM",
    dayDivider: "Today",
  },
];

function MessagesContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const mentorIdParam = searchParams.get("mentor");

  // Default to Mr. Supun Vithanage (id: "3") if opened directly from Navbar
  const activeMentor =
    mentorsData.find((m) => m.id === mentorIdParam) || mentorsData[2];

  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [inputText, setInputText] = useState("");
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, activeMentor.id]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed) return;

    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: "student",
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputText("");
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#ff7a22] pb-20 md:pb-8">
      {/* Unified Mobile & Desktop Top Navbar */}
      <Navbar />

      {/* Main Container */}
      <div className="mx-auto flex w-full max-w-6xl flex-1 gap-6 px-3 pt-1 pb-6 sm:px-6 md:px-8">
        {/* Desktop Conversation Sidebar (Visible on md+ screens) */}
        <aside className="hidden w-80 shrink-0 flex-col rounded-[32px] bg-[#fde6d6] p-5 shadow-sm md:flex">
          <h2 className="px-2 text-lg font-extrabold text-neutral-950">
            Messages
          </h2>
          <p className="px-2 text-xs text-neutral-500">
            Select a mentor to chat
          </p>

          <div className="mt-4 space-y-2 overflow-y-auto">
            {mentorsData.map((mentor) => {
              const isSelected = mentor.id === activeMentor.id;
              return (
                <Link
                  key={mentor.id}
                  href={`/messages?mentor=${mentor.id}`}
                  className={`flex items-center gap-3 rounded-2xl p-3 transition ${
                    isSelected
                      ? "bg-[#ff7a22] text-white shadow-xs"
                      : "bg-white/60 text-neutral-900 hover:bg-white"
                  }`}
                >
                  <div className="relative shrink-0">
                    <img
                      src={mentor.avatarUrl}
                      alt={mentor.name}
                      className="h-11 w-11 rounded-full object-cover"
                    />
                    {mentor.available && (
                      <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{mentor.name}</p>
                    <p
                      className={`truncate text-xs ${
                        isSelected ? "text-white/90" : "text-neutral-500"
                      }`}
                    >
                      {mentor.role}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </aside>

        {/* Active Chat Window (Matches your Mobile UI & Desktop Right Pane) */}
        <main className="flex flex-1 flex-col justify-between rounded-[36px] bg-[#fde6d6] px-4 pt-5 pb-5 shadow-sm sm:px-6">
          {/* Chat Header Bar */}
          <div className="flex items-center justify-between border-b border-orange-200/60 pb-3.5">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => router.back()}
                aria-label="Go back"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-neutral-900 transition hover:bg-white/60"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <Link
                href={`/mentors/${activeMentor.id}`}
                className="flex items-center gap-3"
              >
                <img
                  src={activeMentor.avatarUrl}
                  alt={activeMentor.name}
                  className="h-11 w-11 rounded-full border-2 border-white object-cover"
                />
                <div>
                  <h1 className="text-sm font-extrabold text-neutral-950 sm:text-base">
                    {activeMentor.name}
                  </h1>
                  <p className="text-[11px] font-medium text-neutral-500">
                    {activeMentor.available ? "online" : "offline"}
                  </p>
                </div>
              </Link>
            </div>

            {/* Right Action Icons: Phone, Email, Video */}
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                aria-label="Voice Call"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#ff7a22] transition hover:bg-white/70"
              >
                <Phone className="h-4 w-4" />
              </button>
              <Link
                href={`/mentors/${activeMentor.id}`}
                aria-label="Mentor Profile"
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#ff7a22] transition hover:bg-white/70"
              >
                <Mail className="h-4 w-4" />
              </Link>
              <Link
                href={`/book-session?mentor=${activeMentor.id}`}
                aria-label="Video Session"
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#ff7a22] transition hover:bg-white/70"
              >
                <Video className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Chat Message Feed */}
          <div className="my-4 flex-1 space-y-4 overflow-y-auto px-1">
            {messages.map((msg) => (
              <div key={msg.id}>
                {/* Date Pill Divider */}
                {msg.dayDivider && (
                  <div className="my-3 flex justify-center">
                    <span className="rounded-md bg-white px-3 py-0.5 text-[10px] font-medium text-neutral-500 shadow-2xs">
                      {msg.dayDivider}
                    </span>
                  </div>
                )}

                {msg.sender === "mentor" ? (
                  /* Incoming Mentor Bubble */
                  <div className="flex items-end gap-2.5">
                    <img
                      src={activeMentor.avatarUrl}
                      alt={activeMentor.name}
                      className="h-8 w-8 shrink-0 rounded-full border border-white object-cover"
                    />
                    <div className="max-w-[78%] rounded-2xl rounded-bl-xs bg-white px-4 py-2.5 shadow-2xs sm:max-w-[68%]">
                      <p className="mb-1 text-[10px] font-semibold text-[#ff7a22]">
                        {activeMentor.name}
                      </p>
                      <p className="text-xs leading-relaxed text-neutral-800 sm:text-sm">
                        {msg.text}
                      </p>
                    </div>
                  </div>
                ) : (
                  /* Outgoing Student ("You") Bubble */
                  <div className="flex justify-end">
                    <div className="max-w-[78%] rounded-2xl rounded-br-xs bg-white px-4 py-2.5 shadow-2xs sm:max-w-[68%]">
                      <p className="mb-1 text-right text-[10px] font-semibold text-[#ff7a22]">
                        You
                      </p>
                      <p className="text-xs leading-relaxed text-neutral-800 sm:text-sm">
                        {msg.text}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          {/* Bottom Message Input Bar */}
          <form
            onSubmit={handleSendMessage}
            className="mt-2 flex items-center gap-2.5"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type Your Message"
              className="h-12 flex-1 rounded-full bg-white px-5 text-xs text-neutral-900 placeholder-neutral-400 shadow-xs outline-none transition focus:ring-2 focus:ring-[#ff7a22] sm:text-sm"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#ff7a22] text-white shadow-sm transition hover:bg-[#e56815] active:scale-95"
            >
              <Send className="h-5 w-5" />
            </button>
          </form>
        </main>
      </div>

      {/* Mobile Curved Bottom Navigation Dock */}
      <footer className="fixed inset-x-0 bottom-0 z-30 md:hidden">
        <div className="relative mx-auto flex h-16 max-w-md items-center justify-around rounded-t-[28px] bg-[#ff7a22] px-8 shadow-lg">
          <Link
            href="/profile"
            aria-label="Profile"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#fde8d7] text-[#ff7a22] transition hover:scale-105"
          >
            <User className="h-5 w-5" />
          </Link>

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
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#ff7a22] ring-2 ring-white transition hover:scale-105"
          >
            <Mail className="h-5 w-5" />
          </Link>
        </div>
      </footer>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#ff7a22] text-white">
          Loading chat...
        </div>
      }
    >
      <MessagesContent />
    </Suspense>
  );
}