export interface Session {
  id: string;
  title: string;
  date: string;
  time: string;
}

interface UpcomingSessionsCardProps {
  sessions?: Session[];
}

export default function UpcomingSessionsCard({
  sessions = [],
}: UpcomingSessionsCardProps) {
  return (
    <section className="min-h-[260px] rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="text-sm font-semibold text-[#ff7a22]">
        Upcoming Sessions
      </h2>
      <div className="mt-2 mb-4 h-[1px] w-full bg-neutral-100" />

      {sessions.length === 0 ? (
        <div className="flex h-40 items-center justify-center text-sm text-neutral-400">
          No upcoming sessions scheduled yet.
        </div>
      ) : (
        <ul className="space-y-3">
          {sessions.map((session) => (
            <li
              key={session.id}
              className="flex items-center justify-between rounded-xl border border-orange-100 bg-orange-50/40 px-4 py-3"
            >
              <div>
                <p className="font-semibold text-neutral-900">{session.title}</p>
                <p className="text-xs text-neutral-500">
                  {session.date} • {session.time}
                </p>
              </div>
              <button className="rounded-lg bg-[#ff7a22] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#e56715]">
                Join
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}