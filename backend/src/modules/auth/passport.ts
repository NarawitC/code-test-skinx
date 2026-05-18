import passport from "passport";
import { AppDataSource } from "../../database/data-source.js";
import { Admin } from "../../entities/index.js";
import { createJwtStrategy } from "./jwt.strategy.js";

/** Register the JWT strategy. Call once, after AppDataSource is
 *  initialized and before mounting protected routes. */
export function configurePassport(secret: string): void {
  passport.use(
    "jwt",
    createJwtStrategy(AppDataSource.getRepository(Admin), secret),
  );
}
