import "dotenv/config";
import express, { type Request, type Response } from "express";
import { authRouter } from "@/modules/auth/auth.routes.ts";
import { AppDataSource } from "@/database/data-source.ts";

const app = express();
const PORT = Number(process.env.PORT) || 3001;

await AppDataSource.initialize();

app.use(express.json());

app.get("/health", (_req: Request, res: Response) => {
  res.json({ status: "ok" });
});

app.use("/auth", authRouter);

app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});
