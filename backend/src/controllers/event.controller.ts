import type { Request, Response } from "express";
import type { EventService } from "../services/event.service";
import { eventSearchSchema } from "../validation/event-search.schemas";
import {
  addSeatsSchema,
  createEventSchema,
  updateEventSchema,
} from "../validation/event.schemas";
import { parseBody, withoutBlankValues } from "../validation/parse-body";

/** Reads the ":id" part of the URL (these routes always have it). */
function getEventId(req: Request): string {
  return (req.params as { id: string }).id;
}

/** HTTP layer for events. */
export class EventController {
  constructor(private readonly eventService: EventService) {}

  list = async (_req: Request, res: Response): Promise<void> => {
    const events = await this.eventService.listUpcoming();
    res.status(200).json({ events });
  };

  search = async (req: Request, res: Response): Promise<void> => {
    const filters = parseBody(eventSearchSchema, withoutBlankValues(req.query));
    const events = await this.eventService.search(filters);
    res.status(200).json({ events });
  };

  create = async (req: Request, res: Response): Promise<void> => {
    const input = parseBody(createEventSchema, req.body);
    const event = await this.eventService.create(input);
    res.status(201).json({ event });
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const input = parseBody(updateEventSchema, req.body);
    const event = await this.eventService.update(getEventId(req), input);
    res.status(200).json({ event });
  };

  delete = async (req: Request, res: Response): Promise<void> => {
    await this.eventService.delete(getEventId(req));
    res.status(204).send();
  };

  addSeats = async (req: Request, res: Response): Promise<void> => {
    const { seats } = parseBody(addSeatsSchema, req.body);
    const event = await this.eventService.addSeats(getEventId(req), seats);
    res.status(200).json({ event });
  };
}