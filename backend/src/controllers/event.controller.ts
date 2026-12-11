import type { Request, Response } from "express";
import type { EventService } from "../services/event.service";
import { createEventSchema, updateEventSchema } from "../validation/event.schemas";
import { parseBody } from "../validation/parse-body";

/** HTTP layer for admin event management. */
export class EventController {
  constructor(private readonly eventService: EventService) {}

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