import { Strategy as JwtStrategy, ExtractJwt } from "passport-jwt";
import type { Repository } from "typeorm";
import type { Admin } from "../../entities/index.js";

interface JwtPayload {
  sub: string;
  username: string;
  role: string;
}

/** Build the passport-jwt strategy. The token is only trusted if the
 *  referenced admin still exists. */
export function createJwtStrategy(
  admins: Repository<Admin>,
  secret: string,
): JwtStrategy {
  return new JwtStrategy(
    {
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: secret,
    },
    (payload: JwtPayload, done) => {
      admins
        .findOne({ where: { id: payload.sub } })
        .then((admin) => {
          if (!admin) return done(null, false);
          done(null, {
            id: admin.id,
            username: admin.username,
            role: admin.role,
          });
        })
        .catch((err: unknown) => done(err, false));
    },
  );
}
