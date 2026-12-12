import type { Request, Response } from "express";
import type { EventService } from "../services/event.service";
import { eventSearchSchema } from "../validation/event-search.schemas";
import { createEventSchema, updateEventSchema } from "../validation/event.schemas";
import { parseBody } from "../validation/parse-body";

/** Drops query parameters sent empty (e.g. "?name=&venue=") so they act as "no filter". */
function withoutBlankValues(query: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(query).filter(([, value]) => value !== ""));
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
    const { id } = req.params as { id: string };
    const input = parseBody(updateEventSchema, req.body);
    const event = await this.eventService.update(id, input);
    res.status(200).json({ event });
  };

  delete = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as { id: string };
    await this.eventService.delete(id);
    res.status(204).send();
  };
}