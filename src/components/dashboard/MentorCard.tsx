import Link from "next/link";

interface MentorCardProps {
  name: string;
  role: string;
  avatarUrl: string;
  isAvailable: boolean;
}

export default function MentorCard({
  name,
  role,
  avatarUrl,
  isAvailable,
}: MentorCardProps) {
  return (
    <Link
      href="/mentors"
      className="block rounded-2xl bg-[#ff7a22] p-6 text-white shadow-sm transition hover:bg-[#f26e16] hover:shadow-md"
    >

      <h2 className="text-lg font-bold tracking-tight">Your mentor</h2>
      <div className="mt-2 mb-5 h-[1px] w-full bg-white/30" />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <img
            src={avatarUrl}
            alt={name}
            className="h-14 w-14 rounded-full border-2 border-white/20 object-cover bg-neutral-900"
          />
          <div>
            <h3 className="text-xl font-semibold text-neutral-950">{name}</h3>
            <p className="text-sm font-medium text-white/95">{role}</p>
          </div>
        </div>

        {/* Availability Pill */}
        {isAvailable && (
          <span className="inline-flex w-fit items-center rounded-full bg-white px-4 py-1 text-xs font-semibold text-[#ff7a22] shadow-xs">
            Available now
          </span>
        )}
      </div>
    </Link>
  );
}