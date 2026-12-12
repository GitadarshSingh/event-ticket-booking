import type { Category, Event } from "@prisma/client";

/** Data needed to create an event. */
export interface CreateEventData {
  eventCode: string;
  name: string;
  venue: string;
  category: Category;
  dateTime: Date;
  ticketPrice: number;
  seatsAvailable: number;
}

/** On update, any field may be changed, so all fields are optional. */
export type UpdateEventData = Partial<CreateEventData>;

/** Optional search filters; any combination can be used together. */
export interface EventSearchFilters {
  name?: string;
  venue?: string;
  category?: Category;
  dateFrom?: Date;
  dateTo?: Date;
  minPrice?: number;
  maxPrice?: number;
  /** When true, past events are included too. Default: upcoming only. */
  includePast?: boolean;
}

/** Everything the app needs to read and write events. */
export interface EventRepository {
  create(data: CreateEventData): Promise<Event>;
  findById(id: string): Promise<Event | null>;
  findByCode(eventCode: string): Promise<Event | null>;
  update(id: string, data: UpdateEventData): Promise<Event>;
  delete(id: string): Promise<void>;
  /** Events whose dateTime is after `now`, earliest first. */
  findUpcoming(now: Date): Promise<Event[]>;
  /** Events matching the filters (upcoming only, unless includePast), earliest first. */
  search(filters: EventSearchFilters, now: Date): Promise<Event[]>;
  addSeats(id: string, seats: number): Promise<Event>;
}