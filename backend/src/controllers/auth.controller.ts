import type { Request, Response } from "express";
import type { AuthService } from "../services/auth.service";
import { loginSchema, registerSchema } from "../validation/auth.schemas";
import { parseBody } from "../validation/parse-body";

/** Handles HTTP for auth: reads the request, calls the service, sends the response. */
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  register = async (req: Request, res: Response): Promise<void> => {
    const input = parseBody(registerSchema, req.body);
    const user = await this.authService.register(input);
    res.status(201).json({ user });
  };

  login = async (req: Request, res: Response): Promise<void> => {
    const input = parseBody(loginSchema, req.body);
    const result = await this.authService.login(input);
    res.status(200).json(result);
  };
}