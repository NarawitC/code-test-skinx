import NextAuth from "next-auth";

import { authConfig } from "@/auth.config";

export const { auth: middleware } = NextAuth(authConfig);

export const config = {
  // Run on everything except NextAuth internals, Next.js assets, and files.
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico).*)"],
};
