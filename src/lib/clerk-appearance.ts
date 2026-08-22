import type { ClerkProvider } from "@clerk/nextjs";
type Appearance = NonNullable<React.ComponentProps<typeof ClerkProvider>["appearance"]>;

/** Keeps every Clerk surface on the PEG Markets editorial palette. */
export const clerkAppearance: Appearance = {
  variables: {
    colorPrimary: "#171714",
    colorBackground: "#f5f1e8",
    colorForeground: "#171714",
    colorInput: "#fbf9f4",
    colorMutedForeground: "#68655e",
    colorDanger: "#c57161",
    colorSuccess: "#687359",
    colorNeutral: "#171714",
    borderRadius: "14px",
    fontFamily: "var(--font-geist), system-ui, sans-serif",
    fontSize: "15px",
  },
  elements: {
    card: { boxShadow: "0 24px 60px -20px rgba(23,23,20,0.22)", border: "1px solid rgba(23,23,20,0.08)" },
    cardBox: { boxShadow: "none" },
    headerTitle: { fontFamily: "var(--font-instrument-serif), Georgia, serif", fontSize: "30px", fontWeight: 400, letterSpacing: "-0.01em" },
    headerSubtitle: { color: "#68655e" },
    formButtonPrimary: { borderRadius: "999px", height: "44px", fontWeight: 500, textTransform: "none", fontSize: "14px", boxShadow: "none" },
    socialButtonsBlockButton: { borderRadius: "999px", height: "44px", border: "1px solid rgba(23,23,20,0.18)", background: "rgba(255,255,255,0.6)" },
    formFieldInput: { borderRadius: "999px", height: "44px", border: "1px solid rgba(23,23,20,0.18)" },
    footerActionLink: { color: "#687359" },
    footer: { background: "transparent" },
    userButtonAvatarBox: { width: "32px", height: "32px" },
    userButtonPopoverCard: { borderRadius: "16px" },
  },
};
