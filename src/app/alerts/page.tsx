import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Shell } from "@/components/layout/Shell";
import { Container } from "@/components/ui/Section";
import { AccountHeader, DatabaseNotice } from "@/components/account/Gate";
import { AlertsManager } from "@/components/account/AlertsManager";
import { listAlerts } from "@/lib/account/service";
import { getSubject } from "@/lib/usage/subject";

export const metadata: Metadata = { title: "Alerts" };
export const dynamic = "force-dynamic";

export default async function AlertsPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in?redirect_url=/alerts");
  const [rows, subject] = await Promise.all([listAlerts(userId), getSubject()]);
  return (
    <Shell>
      <AccountHeader eyebrow="Alerts" title={<>Know when<br /><em>conditions change.</em></>} lede="Define the observable changes you care about. Alert rules are stored and evaluated server-side; delivery channels are configured per deployment." />
      <Container className="mt-12">
        {rows === null ? <DatabaseNotice /> : (
          <AlertsManager alerts={rows.map((r) => ({ id: r.id, symbol: r.symbol, type: r.type, active: r.active, lastTriggeredAt: r.lastTriggeredAt ? r.lastTriggeredAt.toISOString() : null }))} canCreate={subject.plan !== "free"} />
        )}
        <p className="mt-8 text-[12px] text-muted-2">Honest note: alert rules are persisted and ready for evaluation, but email/push delivery is not wired in this deployment. Nothing is reported as delivered unless it was.</p>
      </Container>
    </Shell>
  );
}
