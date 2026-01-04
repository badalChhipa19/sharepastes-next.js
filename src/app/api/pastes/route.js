import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { getRedis } from "@/lib/redis";
import { getCurrentTime } from "@/lib/time";

export async function POST(req) {
  try {
    const body = await req.json();

    if (!body || typeof body.content !== "string" || !body.content.trim()) {
      return NextResponse.json(
        { error: "Content is required and must be a non-empty string" },
        { status: 400 }
      );
    }

    const { content, ttl_seconds, max_views } = body;

    if (
      ttl_seconds !== undefined &&
      (!Number.isInteger(ttl_seconds) || ttl_seconds < 1)
    ) {
      return NextResponse.json(
        { error: "ttl_seconds must be an integer ≥ 1" },
        { status: 400 }
      );
    }

    if (
      max_views !== undefined &&
      (!Number.isInteger(max_views) || max_views < 1)
    ) {
      return NextResponse.json(
        { error: "max_views must be an integer ≥ 1" },
        { status: 400 }
      );
    }

    const id = nanoid(10);
    const key = `paste:${id}`;

    const now = getCurrentTime(req.headers);

    const pasteData = {
      content,
      ttl_seconds: ttl_seconds ?? null,
      max_views: max_views ?? null,
      views_used: 0,
      created_at: now,
    };

    const redis = getRedis();
    await redis.set(key, JSON.stringify(pasteData));
    if (ttl_seconds) {
      await redis.expire(key, ttl_seconds);
    }

    // Build canonical URL based on request origin
    const origin = req.headers.get("x-forwarded-host")
      ? `${req.headers.get("x-forwarded-proto") || "https"}://${req.headers.get(
          "x-forwarded-host"
        )}`
      : `${process.env.VERCEL_URL ? "https://" + process.env.VERCEL_URL : ""}`;

    const url = origin ? `${origin}/p/${id}` : `/p/${id}`;

    return NextResponse.json({ id, url }, { status: 201 });
  } catch (err) {
    console.error("Error creating paste:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
