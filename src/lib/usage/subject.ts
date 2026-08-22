import "server-only";
import { auth } from "@clerk/nextjs/server";
import { getAnonId } from "./anon";
import { getDb } from "@/lib/db";
import { subscriptions } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import type { AnalysisUsage } from "@/lib/analysis/types";

export interface Subject {
  key: string;
  userId: string | null;
  plan: AnalysisUsage["plan"];
  signedIn: boolean;
}

export async function getSubject(): Promise<Subject> {
  const db = getDb();
  const { userId } = await auth();
  if (userId) {
    let plan: AnalysisUsage["plan"] = "free";
    if (db) {
      try {
        const rows = await db.select({ plan: subscriptions.plan, status: subscriptions.status }).from(subscriptions).where(eq(subscriptions.userId, userId)).limit(1);
        if (rows[0] && rows[0].status === "active") plan = rows[0].plan;
      } catch { /* fall through to free */ }
    }
    return { key: `user:${userId}`, userId, plan, signedIn: true };
  }
  const anon = await getAnonId();
  return { key: `anon:${anon ?? "unknown"}`, userId: null, plan: "free", signedIn: false };
}
