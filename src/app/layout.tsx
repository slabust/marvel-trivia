import type { Metadata } from "next";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { DevPanel } from "@/components/dev/DevPanel";
import "./globals.css";

export const metadata: Metadata = {
  title: "Super Trivia | Marvel & DC",
  description:
    "Premium superhero trivia across Marvel and DC — power-ups, streaks, friend challenges, and leaderboards.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full font-sans text-foreground">
        <AuthProvider>
          {children}
          <DevPanel />
        </AuthProvider>
      </body>
    </html>
  );
}
