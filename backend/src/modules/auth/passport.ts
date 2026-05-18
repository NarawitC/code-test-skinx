import passport from "passport";
import { AppDataSource } from "@/database/data-source.ts";
import { Admin } from "@/entities/index.ts";
import { createJwtStrategy } from "@/modules/auth/jwt.strategy.ts";

/** Register the JWT strategy. Call once, after AppDataSource is
 *  initialized and before mounting protected routes. */
export function configurePassport(secret: string): void {
  passport.use(
    "jwt",
    createJwtStrategy(AppDataSource.getRepository(Admin), secret),
  );
}
