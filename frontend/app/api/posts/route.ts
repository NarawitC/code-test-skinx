import { NextResponse, type NextRequest } from "next/server";

import { auth } from "@/auth";
import { env } from "@/lib/env";

const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

function clampInt(
  value: string | null,
  fallback: number,
  min: number,
  max: number,
) {
  if (value === null) return fallback;
  const n = Number.parseInt(value, 10);
  if (Number.isNaN(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const incoming = request.nextUrl.searchParams;
  const tag = incoming.get("tag");
  const page = clampInt(incoming.get("page"), 1, 1, Number.MAX_SAFE_INTEGER);
  const pageSize = clampInt(
    incoming.get("pageSize"),
    DEFAULT_PAGE_SIZE,
    1,
    MAX_PAGE_SIZE,
  );

  const outgoing = new URLSearchParams();
  outgoing.set("page", String(page));
  outgoing.set("pageSize", String(pageSize));
  if (tag) outgoing.append("tags", tag);

  const res = await fetch(`${env.API_URL}/posts?${outgoing.toString()}`, {
    headers: { Authorization: `Bearer ${session.accessToken}` },
    cache: "no-store",
  });

  const body = await res.text();
  return new NextResponse(body, {
    status: res.status,
    headers: {
      "content-type": res.headers.get("content-type") ?? "application/json",
    },
  });
}
