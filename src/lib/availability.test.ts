import { describe, it, expect } from "vitest";
import { checkAvailability, labelToMinutes, minutesToLabel } from "@/lib/availability";
import type { Booking } from "@/lib/availability";

const bookings: Booking[] = [{ id: "b1", start: 600, end: 660 }];
// AC5: freeze the fixture so any mutation by checkAvailability throws in every test.
bookings.forEach((b) => Object.freeze(b));
Object.freeze(bookings);
const currentTime = 540;
const check = (start: number, end: number, roomBlocked = false) =>
  checkAvailability({ start, end }, bookings, currentTime, roomBlocked);

describe("AC1 — interval bounds and current time", () => {
  it("rejects start exactly at current time (540)", () => {
    expect(check(540, 600).available).toBe(false);
  });

  it("rejects start before current time (480)", () => {
    expect(check(480, 540).available).toBe(false);
  });

  it("rejects start equal to end (720-720)", () => {
    expect(check(720, 720).available).toBe(false);
  });

  it("rejects start after end (750-720)", () => {
    expect(check(750, 720).available).toBe(false);
  });

  it("rejects end beyond 1440 (end 1441)", () => {
    expect(check(1380, 1441).available).toBe(false);
  });

  it("accepts a booking ending exactly at 1440 (1380-1440)", () => {
    expect(check(1380, 1440).available).toBe(true);
  });
});

describe("AC2 — maximum duration", () => {
  it("accepts exactly 120 minutes (700-820)", () => {
    expect(check(700, 820).available).toBe(true);
  });

  it("rejects 121 minutes (700-821)", () => {
    expect(check(700, 821).available).toBe(false);
  });
});

describe("AC3 — blocked room", () => {
  it("rejects a valid slot when room is blocked (720-780)", () => {
    expect(check(720, 780, true).available).toBe(false);
  });
});

describe("AC4 — overlap with existing booking (600-660)", () => {
  it("rejects an overlapping candidate (630-690)", () => {
    expect(check(630, 690).available).toBe(false);
  });

  it("accepts touching start endpoint (660-720)", () => {
    expect(check(660, 720).available).toBe(true);
  });

  it("accepts touching end endpoint (570-600)", () => {
    expect(check(570, 600).available).toBe(true);
  });
});

describe("AC5 — stored booking data is never modified", () => {
  it("leaves the bookings array unchanged after two checks", () => {
    const before = JSON.stringify(bookings);
    checkAvailability({ start: 700, end: 760 }, bookings, currentTime, false);
    checkAvailability({ start: 610, end: 650 }, bookings, currentTime, true);
    expect(JSON.stringify(bookings)).toBe(before);
  });
});

describe("R-03 — non-finite and non-integer inputs", () => {
  it("rejects NaN start and end", () => {
    expect(checkAvailability({ start: NaN, end: NaN }, bookings, currentTime, false).available).toBe(false);
  });

  it("rejects a non-integer start (700.5-760)", () => {
    expect(check(700.5, 760).available).toBe(false);
  });
});

describe("helper — label round-trip", () => {
  it("labelToMinutes(minutesToLabel(600)) === 600", () => {
    expect(labelToMinutes(minutesToLabel(600))).toBe(600);
  });
});

describe("Issue #2 — duration boundaries and 121-minute feedback (regression)", () => {
  it("rejects 0 minutes (700-700) with the start/end message", () => {
    const r = check(700, 700);
    expect(r.available).toBe(false);
    expect(r.reason).toBe("Start time must be earlier than end time.");
  });

  it("accepts exactly 120 minutes (700-820) with no error message", () => {
    const r = check(700, 820);
    expect(r.available).toBe(true);
    expect(r.reason).toBeUndefined();
  });

  it("rejects 121 minutes (700-821) and explains the limit", () => {
    const r = check(700, 821);
    expect(r.available).toBe(false);
    expect(r.reason).toBe(
      "Booking is too long: 121 minutes requested, the maximum is 120 minutes (2 hours). Shorten it by 1 minute.",
    );
  });

  it("uses the plural for a longer request (700-850, 150 minutes)", () => {
    const reason = check(700, 850).reason;
    expect(reason).toContain("150 minutes requested");
    expect(reason).toContain("Shorten it by 30 minutes.");
  });

  it("accepts the 1-minute lower bound of AC2 (700-701)", () => {
    expect(check(700, 701).available).toBe(true);
  });

  it("still rejects a 121-minute request that also overlaps (590-711) — decision unchanged", () => {
    const r = check(590, 711);
    expect(r.available).toBe(false);
    // Duration rule fires before the overlap rule; pin the order.
    expect(r.reason).toContain("too long");
  });

  it("still rejects a valid slot in a blocked room (720-780)", () => {
    expect(check(720, 780, true).available).toBe(false);
  });

  it("still allows adjacent intervals on both sides of 600-660", () => {
    expect(check(570, 600).available).toBe(true);
    expect(check(660, 780).available).toBe(true);
  });

  it("does not modify bookings when rejecting 121 minutes", () => {
    const before = JSON.stringify(bookings);
    check(700, 821);
    expect(JSON.stringify(bookings)).toBe(before);
  });
});
