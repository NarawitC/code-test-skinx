import type { Request, Response } from "express";
import { AppDataSource } from "../../database/data-source.js";
import { Admin } from "../../entities/index.js";
import { env } from "../../common/env.js";
import { AuthService } from "./auth.service.js";
import type { LoginBody } from "./auth.schema.js";

const service = new AuthService(
  AppDataSource.getRepository(Admin),
  env.JWT_SECRET,
  env.JWT_EXPIRES_IN,
);

export async function login(_req: Request, res: Response): Promise<void> {
  const { username, password } = res.locals.input.body as LoginBody;
  const result = await service.login(username, password);
  res.json(result);
}

export function me(req: Request, res: Response): void {
  // requireAuth guarantees req.user is set.
  const { id, username, role } = req.user!;
  res.json({ id, username, role });
}
