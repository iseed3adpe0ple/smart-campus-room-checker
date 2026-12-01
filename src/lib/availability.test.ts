import { describe, it, expect } from "vitest";
import { checkAvailability, labelToMinutes, minutesToLabel } from "@/lib/availability";
import type { Booking } from "@/lib/availability";

const bookings: Booking[] = [{ id: "b1", start: 600, end: 660 }];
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
