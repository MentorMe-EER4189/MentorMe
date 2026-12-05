import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface ProgressCardProps {
  percentage: number;
}

export default function ProgressCard({ percentage }: ProgressCardProps) {
  const clamped = Math.min(100, Math.max(0, percentage));

  return (
    <Link
      href="/progress"
      className="group block rounded-2xl bg-[#ff7a22] p-6 text-white shadow-sm transition hover:bg-[#f26e16] hover:shadow-md"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold tracking-tight">Progress</h2>
        <span className="flex items-center gap-1 text-xs font-semibold text-white/90 transition-transform group-hover:translate-x-0.5">
          View details
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>

      <div className="mt-2 mb-4 h-[1px] w-4/5 bg-white/30" />

      <div className="mb-2 text-sm font-bold">{clamped}%</div>

      {/* Progress Track */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-white">
        <div
          className="h-full rounded-full bg-[#f5b082] transition-all duration-500"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </Link>
  );
}