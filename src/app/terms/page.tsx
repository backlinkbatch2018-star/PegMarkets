import type { Metadata } from "next";
import { LegalPage } from "@/components/ui/Prose";
export const metadata: Metadata = { title: "Terms" };
export default function Page() {
  return (
    <LegalPage eyebrow="Terms" title={<>Terms of<br /><em>service.</em></>} updated="August 2026">
      <p>By using PEG Markets (pegmarkets.com) you agree to these terms. If you do not agree, do not use the service.</p>
      <h2>Service</h2>
      <p>PEG Markets provides market research and educational information. It is not a broker, adviser or exchange and does not execute trades. See the Disclaimer for important limitations.</p>
      <h2>Accounts and plans</h2>
      <p>An account is required to run analyses. Free accounts are limited to a number of analyses per rolling 24 hours. Paid plans are billed monthly and may be cancelled at any time; access continues until the end of the billing period. Usage limits for each plan are described on the Pricing page and may be adjusted with notice.</p>
      <h2>Acceptable use</h2>
      <ul><li>Do not attempt to circumvent usage limits or access controls.</li><li>Do not scrape, resell or redistribute data or generated content at scale.</li><li>Do not use the service for unlawful purposes.</li></ul>
      <h2>Intellectual property</h2>
      <p>The PEG Markets name, logo, PEG Score methodology and design are the property of PEG Markets. You may share public analysis links and share images for personal, non-commercial purposes.</p>
      <h2>Limitation of liability</h2>
      <p>The service is provided &ldquo;as is&rdquo; without warranties of any kind. To the fullest extent permitted by law, PEG Markets is not liable for any loss arising from use of, or reliance on, the service or its content.</p>
      <h2>Changes</h2>
      <p>We may update these terms; continued use after changes constitutes acceptance.</p>
    </LegalPage>
  );
}
