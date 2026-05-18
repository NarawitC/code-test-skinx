import type { Repository } from "typeorm";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { UnauthorizedError } from "@/common/http-error.ts";
import { Admin } from "@/entities/admin.entity.ts";

export interface LoginResult {
  token: string;
}

export class AuthService {
  constructor(
    private readonly jwtSecret: string,
    private readonly jwtExpiresIn: string,
  ) {}

  async login(username: string, password: string): Promise<LoginResult> {
    const admin = await Admin.findOne({ where: { username } });
    if (!admin) throw new UnauthorizedError("Invalid credentials");

    const ok = await bcrypt.compare(password, admin.passwordHash);
    if (!ok) throw new UnauthorizedError("Invalid credentials");

    const token = jwt.sign(
      { sub: admin.id, username: admin.username, role: admin.role },
      this.jwtSecret,
      { expiresIn: this.jwtExpiresIn as jwt.SignOptions["expiresIn"] },
    );
    return { token };
  }
}
