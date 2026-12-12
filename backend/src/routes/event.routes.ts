import { Router, type RequestHandler } from "express";
import type { EventController } from "../controllers/event.controller";
import { requireAdmin } from "../middleware/require-admin";

/**
 * /api/events routes. Everything needs a login;
 * create, update and delete are admin-only.
 */
export function createEventRouter(controller: EventController, auth: RequestHandler): Router {
  const router = Router();
  router.get("/", auth, controller.list);
  router.get("/search", auth, controller.search);
  router.post("/", auth, requireAdmin, controller.create);
  router.put("/:id", auth, requireAdmin, controller.update);
  router.delete("/:id", auth, requireAdmin, controller.delete);
  return router;
}