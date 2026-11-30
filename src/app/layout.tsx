import "~/styles/globals.css";

import { GeistSans } from "geist/font/sans";
import { Newsreader } from "next/font/google";
import { type Metadata } from "next";
import { Header } from "~/components/header";
import { Footer } from "~/components/footer";
import { LivePresence } from "~/components/live-presence";
import { CSPostHogProvider } from "./providers";
import { SponsorCampaignProvider } from "~/hooks/use-sponsor-campaign";
import { renderedSponsorSchedule } from "~/lib/sponsor-campaign";
import { GITHUB_REPO_URL, SITE_URL } from "~/lib/site";
import { chunkReloadScript } from "~/lib/chunk-reload";

export const metadata: Metadata = {
  title: "RepoDocs",
  description:
    "Turn any GitHub repository into an interactive diagram for visualization in seconds.",
  metadataBase: new URL(SITE_URL),
  keywords: [
    "github",
    "git diagram",
    "git diagram generator",
    "git diagram tool",
    "git diagram maker",
    "git diagram creator",
    "diagram",
    "repository",
    "visualization",
    "code structure",
    "system design",
    "software architecture",
    "software design",
    "software engineering",
    "software development",
    "open source",
    "open source software",
    "repodocs",
  ],
  authors: [{ name: "mudabs", url: GITHUB_REPO_URL }],
  creator: "mudabs",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    title: "RepoDocs - Repository to Diagram in Seconds",
    description:
      "Turn any GitHub repository into an interactive diagram for visualization.",
    siteName: "RepoDocs",
  },
  twitter: {
    card: "summary_large_image",
    title: "RepoDocs - Repository to Diagram in Seconds",
    description:
      "Turn any GitHub repository into an interactive diagram for visualization.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-video-preview": -1,
      "max-snippet": -1,
    },
  },
};

// Serif display face for headings (editorial theme).
const display = Newsreader({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${display.variable}`}
    >
      <head>
        {/* Before any chunk loads: reload once if one fails (see chunk-reload.ts). */}
        <script dangerouslySetInnerHTML={{ __html: chunkReloadScript }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <CSPostHogProvider>
          <SponsorCampaignProvider {...renderedSponsorSchedule()}>
            <Header />
            <div className="flex-grow">{children}</div>
            <Footer />
          </SponsorCampaignProvider>
          <LivePresence />
        </CSPostHogProvider>
      </body>
    </html>
  );
}
