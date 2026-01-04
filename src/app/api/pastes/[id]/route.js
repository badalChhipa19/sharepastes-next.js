import { NextResponse } from "next/server";
import { getRedis } from "@/lib/redis";
import { getCurrentTime } from "@/lib/time";

export async function GET(req, context) {
  try {
    const { id } = await context.params;
    const key = `paste:${id}`;

    const redis = getRedis();
    const data = await redis.get(key);

    if (!data) {
      return NextResponse.json(
        { status: "fail", message: "Invalid ID or data has expired." },
        { status: 404 }
      );
    }

    const paste = JSON.parse(data);
    const now = getCurrentTime(req.headers);

    if (paste.ttl_seconds) {
      const expiryTime = paste.created_at + paste.ttl_seconds * 1000;
      if (now > expiryTime) {
        await redis.del(key);
        return NextResponse.json(
          { status: "fail", message: "Paste expired (time limit)." },
          { status: 410 }
        );
      }
    }

    if (paste.max_views && paste.views_used >= paste.max_views) {
      await redis.del(key);
      return NextResponse.json(
        { status: "fail", message: "Max view limit reached." },
        { status: 410 }
      );
    }

    paste.views_used += 1;
    await redis.set(key, JSON.stringify(paste), { KEEPTTL: true });

    return NextResponse.json(
      {
        content: paste.content,
        remaining_views: paste.max_views
          ? paste.max_views - paste.views_used
          : null,
        expires_at: paste.ttl_seconds
          ? new Date(paste.created_at + paste.ttl_seconds * 1000).toISOString()
          : null,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("Error fetching paste:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
