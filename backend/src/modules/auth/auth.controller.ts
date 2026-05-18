import type { Request, Response } from "express";
import { env } from "@/common/env.ts";
import { AuthService } from "@/modules/auth/auth.service.ts";
import type { LoginBody } from "@/modules/auth/auth.schema.ts";

const service = new AuthService(env.JWT_SECRET, env.JWT_EXPIRES_IN);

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
