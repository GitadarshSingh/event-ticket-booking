import { Router, type RequestHandler } from "express";
import type { EventController } from "../controllers/event.controller";
import { requireAdmin } from "../middleware/require-admin";

/** /api/events routes. Create, update and delete are admin-only. */
export function createEventRouter(controller: EventController, auth: RequestHandler): Router {
  const router = Router();
  router.post("/", auth, requireAdmin, controller.create);
  router.put("/:id", auth, requireAdmin, controller.update);
  router.delete("/:id", auth, requireAdmin, controller.delete);
  return router;
}