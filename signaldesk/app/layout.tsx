import type { Metadata } from "next";

import { Providers } from "@/components/providers";
import { SignalDeskShell } from "@/components/signaldesk-shell";
import "@fontsource/fraunces/600.css";
import "@fontsource/fraunces/700.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/sora/400.css";
import "@fontsource/sora/500.css";
import "@fontsource/sora/600.css";
import "@fontsource/sora/700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "SignalDesk",
    template: "%s | SignalDesk",
  },
  description: "Investigate operational events through camera context in seconds.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <Providers>
          <SignalDeskShell>{children}</SignalDeskShell>
        </Providers>
      </body>
    </html>
  );
}
