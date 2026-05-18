import "dotenv/config";
import express, { type Request, type Response } from "express";
import helmet from "helmet";
import cors from "cors";
import passport from "passport";
import { authRouter } from "@/modules/auth/auth.routes.ts";
import { tagsRouter } from "@/modules/tags/tags.routes.ts";
import { postsRouter } from "@/modules/posts/posts.routes.ts";
import { AppDataSource } from "@/database/data-source.ts";
import { errorHandler, notFoundHandler } from "@/common/error-handler.ts";
import { configurePassport } from "@/modules/auth/passport.ts";
import { env } from "@/common/env.ts";

async function bootstrap(): Promise<void> {
  await AppDataSource.initialize();
  configurePassport(env.JWT_SECRET);

  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin:
        env.CORS_ORIGIN === "*"
          ? "*"
          : env.CORS_ORIGIN.split(",").map((s) => s.trim()),
    }),
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(passport.initialize());

  app.get("/health", (_req: Request, res: Response) => {
    res.json({ status: "ok" });
  });

  app.use("/auth", authRouter);
  app.use("/tags", tagsRouter);
  app.use("/posts", postsRouter);

  // Must be registered last: 404 → JSON, then the central error envelope.
  app.use(notFoundHandler);
  app.use(errorHandler);

  app.listen(env.PORT, () => {
    console.log(`Backend listening on http://localhost:${env.PORT}`);
  });
}

bootstrap().catch((err: unknown) => {
  console.error("Failed to start backend:", err);
  process.exit(1);
});
