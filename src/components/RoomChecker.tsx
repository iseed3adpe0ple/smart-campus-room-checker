import { useState, useMemo } from "react";
import { Clock, Lock, Unlock, CheckCircle2, XCircle, Building2, CalendarCheck } from "lucide-react";
import { checkAvailability, minutesToLabel, labelToMinutes } from "@/lib/availability";
import type { Booking, Interval, AvailabilityCheck } from "@/lib/availability";
import Timeline from "@/components/Timeline";

const CURRENT_TIME = 540;

const SAMPLE_BOOKINGS: Booking[] = [
  { id: "b1", start: 600, end: 660 },
];

const ROOM_NAME = "Library Study Room A";

const TIME_OPTIONS: string[] = (() => {
  const opts: string[] = [];
  for (let h = 0; h < 24; h++) {
    for (const m of [0, 30]) {
      opts.push(minutesToLabel(h * 60 + m));
    }
  }
  return opts;
})();

const END_OF_DAY_LABEL = "12:00 AM (end of day)";
const END_TIME_OPTIONS: string[] = [...TIME_OPTIONS, END_OF_DAY_LABEL];

function parseInterval(startLabel: string, endLabel: string): Interval | null {
  const start = labelToMinutes(startLabel);
  const end = endLabel === END_OF_DAY_LABEL ? 1440 : labelToMinutes(endLabel);
  if (isNaN(start) || isNaN(end)) return null;
  return { start, end };
}

export default function RoomChecker() {
  const [startTime, setStartTime] = useState("10:00 AM");
  const [endTime, setEndTime] = useState("10:30 AM");
  const [roomBlocked, setRoomBlocked] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const candidate = useMemo(() => parseInterval(startTime, endTime), [startTime, endTime]);

  const result: AvailabilityCheck = useMemo(() => {
    if (!candidate) return { available: false, reason: "Please enter valid times." };
    return checkAvailability(candidate, SAMPLE_BOOKINGS, CURRENT_TIME, roomBlocked);
  }, [candidate, roomBlocked]);

  const handleCheck = () => setSubmitted(true);

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Card */}
      <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-800 to-slate-700 px-6 py-5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-white/10 ring-1 ring-white/20">
              <Building2 className="w-5 h-5 text-sky-300" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-white tracking-tight">Smart Campus Room Availability</h1>
              <p className="text-sm text-slate-300">{ROOM_NAME}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-sm text-slate-300">
            <Clock className="w-4 h-4 text-sky-300" />
            <span>Current time: <span className="font-semibold text-white">{minutesToLabel(CURRENT_TIME)}</span> (minute 540)</span>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-6 sm:px-8 space-y-6">
          {/* Existing booking info */}
          <div className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-3">
            <p className="text-sm text-amber-900">
              <span className="font-semibold">Existing booking:</span>{" "}
              {SAMPLE_BOOKINGS.map((b) => `${minutesToLabel(b.start)}–${minutesToLabel(b.end)} (minutes ${b.start}–${b.end})`).join(", ")}
            </p>
          </div>

          {/* Time selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="start-select" className="block text-sm font-medium text-slate-700 mb-1.5">
                Start time
              </label>
              <select
                id="start-select"
                value={startTime}
                onChange={(e) => { setStartTime(e.target.value); setSubmitted(false); }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition"
              >
                {TIME_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="end-select" className="block text-sm font-medium text-slate-700 mb-1.5">
                End time
              </label>
              <select
                id="end-select"
                value={endTime}
                onChange={(e) => { setEndTime(e.target.value); setSubmitted(false); }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition"
              >
                {END_TIME_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          {/* Room blocked toggle */}
          <button
            onClick={() => { setRoomBlocked((v) => !v); setSubmitted(false); }}
            className={`w-full flex items-center justify-between rounded-lg border px-4 py-3 transition ${
              roomBlocked
                ? "bg-rose-50 border-rose-300"
                : "bg-emerald-50 border-emerald-300"
            }`}
          >
            <div className="flex items-center gap-2.5">
              {roomBlocked
                ? <Lock className="w-5 h-5 text-rose-600" />
                : <Unlock className="w-5 h-5 text-emerald-600" />}
              <span className={`text-sm font-medium ${roomBlocked ? "text-rose-900" : "text-emerald-900"}`}>
                Room status: {roomBlocked ? "Blocked" : "Open"}
              </span>
            </div>
            <span className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${roomBlocked ? "bg-rose-500" : "bg-emerald-500"}`}>
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${roomBlocked ? "translate-x-6" : "translate-x-1"}`} />
            </span>
          </button>

          {/* Timeline */}
          <Timeline candidate={candidate} bookings={SAMPLE_BOOKINGS} currentTime={CURRENT_TIME} />

          {/* Check button */}
          <button
            onClick={handleCheck}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-sky-600 hover:bg-sky-700 active:bg-sky-800 text-white font-semibold py-3 text-sm transition focus:outline-none focus:ring-2 focus:ring-sky-400 focus:ring-offset-2"
          >
            <CalendarCheck className="w-4 h-4" />
            Check Availability
          </button>

          {/* Result */}
          {submitted && (
            <div className={`rounded-lg border px-4 py-4 transition ${
              result.available
                ? "bg-emerald-50 border-emerald-300"
                : "bg-rose-50 border-rose-300"
            }`}>
              <div className="flex items-start gap-3">
                {result.available
                  ? <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                  : <XCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />}
                <div>
                  <p className={`text-base font-bold ${result.available ? "text-emerald-900" : "text-rose-900"}`}>
                    {result.available ? "Available" : "Unavailable"}
                  </p>
                  {result.reason && (
                    <p className={`text-sm mt-0.5 ${result.available ? "text-emerald-700" : "text-rose-700"}`}>
                      {result.reason}
                    </p>
                  )}
                  {result.available && candidate && (
                    <p className="text-sm text-emerald-700 mt-1">
                      You can book {minutesToLabel(candidate.start)}–{minutesToLabel(candidate.end)} ({candidate.end - candidate.start} min).
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          <p className="text-xs text-slate-400 text-center">
            This is a read-only checker — existing bookings are never modified.
          </p>
        </div>
      </div>
    </div>
  );
}
