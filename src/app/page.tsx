import { Bell, Settings } from "lucide-react";
import Navbar from "../components/dashboard/Navbar";
import MentorCard from "../components/dashboard/MentorCard";
import ProgressCard from "../components/dashboard/ProgressCard";
import UpcomingSessionsCard from "../components/dashboard/UpcomingSessionsCard";

export default function DashboardPage() {
  return (
<<<<<<< HEAD
    <div className="min-h-screen bg-[#ff7a22]">
      {/* Responsive Top Header with Mobile & Desktop More Options */}
      <Navbar />

      {/* Rounded Peach Main Canvas */}
      <main className="min-h-[calc(100vh-80px)] rounded-t-[32px] bg-[#fde6d6] px-5 pt-7 pb-12 sm:px-8 md:px-12 md:py-8">
        <div className="mx-auto max-w-5xl space-y-6">
          {/* Greeting & Action Icons Row */}
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950 md:text-3xl">
              Hello, Sineth
            </h1>

            <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                aria-label="Notifications"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#ff7a22] text-white transition hover:bg-[#e66815]"
              >
                <Bell className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Settings"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-neutral-800 transition hover:bg-orange-200/60"
              >
                <Settings className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Mentor Info Card */}
          <MentorCard
            name="Dr. Dilum Rathnayake"
            role="Software Engineer"
            avatarUrl="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80"
            isAvailable={true}
          />

          {/* Mentorship Progress Card (Clickable -> /progress) */}
          <ProgressCard percentage={62} />

          {/* Upcoming Sessions Container */}
          <UpcomingSessionsCard sessions={[]} />
        </div>
      </main>
=======
    <div className="flex min-h-screen flex-col items-left justify-between p-24">
      <h1 className="text-6xl font-bold color-green-500">MentorMe</h1>

>>>>>>> parent of 311c563 (Merge branch 'main' of https://github.com/MentorMe-EER4189/MentorMe)
    </div>
  );
}