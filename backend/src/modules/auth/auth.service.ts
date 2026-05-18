import type { Repository } from "typeorm";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { Admin } from "../../entities/index.js";
import { UnauthorizedError } from "../../common/http-error.js";

export interface LoginResult {
  token: string;
}

export class AuthService {
  constructor(
    private readonly admins: Repository<Admin>,
    private readonly jwtSecret: string,
    private readonly jwtExpiresIn: string,
  ) {}

  async login(username: string, password: string): Promise<LoginResult> {
    const admin = await this.admins.findOne({ where: { username } });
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
