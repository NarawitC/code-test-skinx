import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { authConfig } from "@/auth.config";
import { env } from "@/lib/env";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const username = credentials?.username;
        const password = credentials?.password;
        if (typeof username !== "string" || typeof password !== "string") {
          return null;
        }

        const loginRes = await fetch(`${env.API_URL}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password }),
        });
        if (!loginRes.ok) return null;

        const { token } = (await loginRes.json()) as { token: string };
        if (!token) return null;

        const meRes = await fetch(`${env.API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!meRes.ok) return null;

        const me = (await meRes.json()) as {
          id: number | string;
          username: string;
          role: string;
        };

        return {
          id: String(me.id),
          name: me.username,
          username: me.username,
          role: me.role,
          accessToken: token,
        };
      },
    }),
  ],
});
