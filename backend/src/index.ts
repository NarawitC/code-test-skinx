import "dotenv/config";
import express, { type Request, type Response } from "express";
import { authRouter } from "@/modules/auth/auth.routes.ts";
import { tagsRouter } from "@/modules/tags/tags.routes.ts";
import { postsRouter } from "@/modules/posts/posts.routes.ts";
import { AppDataSource } from "@/database/data-source.ts";
import { errorHandler, notFoundHandler } from "@/common/error-handler.ts";
import passport from "passport";
import { configurePassport } from "@/modules/auth/passport.ts";
import { env } from "@/common/env.ts";

const app = express();
const PORT = Number(process.env.PORT) || 3001;

await AppDataSource.initialize();
configurePassport(env.JWT_SECRET);

app.use(express.json());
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

app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});
