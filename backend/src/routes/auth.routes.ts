import { Router } from "express";
import type { AuthController } from "../controllers/auth.controller";

/** /api/auth/register and /api/auth/login */
export function createAuthRouter(controller: AuthController): Router {
  const router = Router();
  router.post("/register", controller.register);
  router.post("/login", controller.login);
  return router;
}