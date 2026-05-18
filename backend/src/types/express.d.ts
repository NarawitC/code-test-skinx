import "express";

declare global {
  namespace Express {
    // The principal attached by the passport-jwt strategy / requireAuth.
    interface User {
      id: string;
      username: string;
      role: string;
    }
  }
}

export {};
