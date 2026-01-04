import { NextResponse } from "next/server";
import { getRedis } from "@/lib/redis";

export async function GET() {
  try {
    const redis = getRedis();
    await redis.ping();

    return NextResponse.json(
      { status: "ok", message: "Service healthy", redis: "connected" },
      { status: 200 }
    );
  } catch (err) {
    console.error("Health check failed:", err);
    return NextResponse.json(
      { status: "fail", message: "Service unhealthy", redis: "error" },
      { status: 500 }
    );
  }
}
