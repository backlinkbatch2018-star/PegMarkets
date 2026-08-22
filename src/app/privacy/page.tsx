import type { Metadata } from "next";
import { LegalPage } from "@/components/ui/Prose";
export const metadata: Metadata = { title: "Privacy" };
export default function Page() {
  return (
    <LegalPage eyebrow="Privacy" title={<>What we collect,<br /><em>and what we don&apos;t.</em></>} updated="August 2026">
      <h2>Anonymous use</h2>
      <p>You can use PEG Markets without an account. To apply the free daily limit we set a signed, HttpOnly cookie containing a random identifier. It is not linked to your identity and we do not fingerprint your device. We record the symbols analyzed against that identifier for usage accounting.</p>
      <h2>Accounts</h2>
      <p>Authentication is provided by Clerk. When you sign up we store your Clerk user ID and email address, together with your saved analyses, watchlists, alerts and subscription status. Payment details are handled by our payment processor and never stored by PEG Markets.</p>
      <h2>AI processing</h2>
      <p>Calculated market values for the symbol you analyze are sent to OpenAI to generate the written read. No personal data is included in those requests.</p>
      <h2>Share links</h2>
      <p>When you create a share link, a public snapshot of the analysis (ticker, scores, signals and read) is stored under an unguessable ID. It contains no account details.</p>
      <h2>Cookies and analytics</h2>
      <p>We use strictly necessary cookies for sessions and usage limits. We do not sell personal data.</p>
      <h2>Your rights</h2>
      <p>You may request deletion of your account and associated data at any time by contacting privacy@pegmarkets.com.</p>
    </LegalPage>
  );
}
