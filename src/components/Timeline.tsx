import { minutesToLabel } from "@/lib/availability";
import type { Booking, Interval } from "@/lib/availability";

interface TimelineProps {
  candidate: Interval | null;
  bookings: Booking[];
  currentTime: number;
  dayStart?: number;
  dayEnd?: number;
}

export default function Timeline({ candidate, bookings, currentTime, dayStart: dayStartProp, dayEnd: dayEndProp }: TimelineProps) {
  const relevantTimes: number[] = [currentTime, ...bookings.flatMap((b) => [b.start, b.end])];
  if (candidate) relevantTimes.push(candidate.start, candidate.end);

  const minTime = Math.min(...relevantTimes);
  const maxTime = Math.max(...relevantTimes);
  const pad = 60;

  const dayStart = dayStartProp ?? Math.max(0, Math.floor(minTime / 30) * 30 - pad);
  const dayEnd = dayEndProp ?? Math.min(1440, Math.ceil(maxTime / 30) * 30 + pad);

  const range = dayEnd - dayStart;

  const pct = (min: number) => `${((min - dayStart) / range) * 100}%`;

  const ticks: number[] = [];
  for (let t = dayStart; t <= dayEnd; t += 30) ticks.push(t);

  const candidateInRange = candidate && candidate.start >= dayStart && candidate.end <= dayEnd;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between text-[10px] font-medium text-slate-400 mb-1.5">
        <span>{minutesToLabel(dayStart)}</span>
        <span className="text-slate-300">Timeline</span>
        <span>{minutesToLabel(dayEnd)}</span>
      </div>

      <div className="relative h-14 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden">
        {ticks.map((t) => (
          <div
            key={t}
            className="absolute top-0 bottom-0 border-l border-slate-200"
            style={{ left: pct(t) }}
          />
        ))}

        {bookings.map((b) => {
          const left = Math.max(b.start, dayStart);
          const right = Math.min(b.end, dayEnd);
          if (right <= dayStart || left >= dayEnd) return null;
          return (
            <div
              key={b.id}
              className="absolute top-1 bottom-1 rounded-md bg-amber-200 border border-amber-300 flex items-center px-1.5 overflow-hidden"
              style={{ left: pct(left), width: `calc(${pct(right)} - ${pct(left)})` }}
              title={`Existing: ${minutesToLabel(b.start)}–${minutesToLabel(b.end)}`}
            >
              <span className="text-[9px] font-semibold text-amber-800 whitespace-nowrap">Booked</span>
            </div>
          );
        })}

        {candidateInRange && (
          <div
            className="absolute top-1 bottom-1 rounded-md border-2 border-dashed flex items-center justify-center overflow-hidden"
            style={{
              left: pct(candidate!.start),
              width: `calc(${pct(candidate!.end)} - ${pct(candidate!.start)})`,
              borderColor: "#0ea5e9",
              background: "rgba(14,165,233,0.10)",
            }}
            title={`Candidate: ${minutesToLabel(candidate!.start)}–${minutesToLabel(candidate!.end)}`}
          >
            <span className="text-[9px] font-bold text-sky-700 whitespace-nowrap">New</span>
          </div>
        )}

        <div
          className="absolute top-0 bottom-0 w-0.5 bg-rose-400 z-10"
          style={{ left: pct(currentTime) }}
          title={`Current time: ${minutesToLabel(currentTime)}`}
        >
          <div className="absolute -top-0 -left-1 w-2 h-2 rounded-full bg-rose-500" />
        </div>
      </div>

      <div className="relative h-4 mt-0.5">
        {ticks.map((t) => (
          <span
            key={t}
            className="absolute text-[9px] text-slate-400 -translate-x-1/2"
            style={{ left: pct(t) }}
          >
            {minutesToLabel(t).replace(":00", "")}
          </span>
        ))}
      </div>
    </div>
  );
}
