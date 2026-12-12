import type { Role } from "@prisma/client";
import type { CreateEventData } from "../repositories/event.repository";

const DAY_IN_MS = 24 * 60 * 60 * 1000;

/** A demo login created by the seed script. */
export interface SeedUser {
  name: string;
  email: string;
  password: string;
  role: Role;
}

export const SEED_USERS: SeedUser[] = [
  { name: "Admin User", email: "admin@example.com", password: "Admin@1234", role: "ADMIN" },
  { name: "Demo User", email: "user@example.com", password: "User@1234", role: "USER" },
];

/** `days` from `now` (negative = in the past) at the given UTC time of day. */
function daysFrom(now: Date, days: number, hourUtc = 13, minuteUtc = 30): Date {
  const date = new Date(now.getTime() + days * DAY_IN_MS);
  date.setUTCHours(hourUtc, minuteUtc, 0, 0);
  return date;
}

/**
 * 12 demo events: all four categories, one sold out, one already in the past.
 * Dates are relative to `now`, so the demo data always looks fresh.
 */
export function buildSeedEvents(now: Date): CreateEventData[] {
  return [
    { eventCode: "CON-001", name: "Bollywood Live Night", venue: "JLN Stadium, Delhi", category: "concert", dateTime: daysFrom(now, 10), ticketPrice: 1500, seatsAvailable: 200 },
    { eventCode: "CON-002", name: "Indie Rock Night", venue: "Hauz Khas Social, Delhi", category: "concert", dateTime: daysFrom(now, 17), ticketPrice: 800, seatsAvailable: 120 },
    { eventCode: "CON-003", name: "Sold Out: Rock Revival", venue: "Siri Fort Auditorium, Delhi", category: "concert", dateTime: daysFrom(now, 7), ticketPrice: 2500, seatsAvailable: 0 },
    { eventCode: "CNF-001", name: "Tech Summit Delhi", venue: "Noida Expo Centre", category: "conference", dateTime: daysFrom(now, 21, 4, 0), ticketPrice: 2000, seatsAvailable: 300 },
    { eventCode: "CNF-002", name: "AI & Cloud Conference", venue: "Bharat Mandapam, Delhi", category: "conference", dateTime: daysFrom(now, 35, 4, 0), ticketPrice: 3500, seatsAvailable: 500 },
    { eventCode: "CNF-003", name: "Startup Founders Meetup (Free)", venue: "Cyber Hub, Gurugram", category: "conference", dateTime: daysFrom(now, 5, 12, 0), ticketPrice: 0, seatsAvailable: 80 },
    { eventCode: "SPT-001", name: "Cricket Premier League Match", venue: "Arun Jaitley Stadium, Delhi", category: "sports", dateTime: daysFrom(now, 12), ticketPrice: 800, seatsAvailable: 400 },
    { eventCode: "SPT-002", name: "Pro Kabaddi Night", venue: "Indira Gandhi Arena, Delhi", category: "sports", dateTime: daysFrom(now, 20), ticketPrice: 600, seatsAvailable: 350 },
    { eventCode: "SPT-003", name: "Delhi Half Marathon", venue: "Jawaharlal Nehru Stadium, Delhi", category: "sports", dateTime: daysFrom(now, 45, 0, 30), ticketPrice: 500, seatsAvailable: 1000 },
    { eventCode: "THR-001", name: "Hamlet (Hindi Adaptation)", venue: "Kamani Auditorium, Delhi", category: "theatre", dateTime: daysFrom(now, 14, 13, 0), ticketPrice: 400, seatsAvailable: 150 },
    { eventCode: "THR-002", name: "Stand-up Comedy Night", venue: "Akshara Theatre, Delhi", category: "theatre", dateTime: daysFrom(now, 9, 14, 30), ticketPrice: 700, seatsAvailable: 90 },
    { eventCode: "CON-004", name: "Winter Jazz Festival (Past)", venue: "India Habitat Centre, Delhi", category: "concert", dateTime: daysFrom(now, -14), ticketPrice: 1200, seatsAvailable: 60 },
  ];
}