"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ParticleField } from "@/components/ui/ParticleField";
import { useAuth } from "@/components/auth/AuthProvider";

export function LandingHub() {
  const { user } = useAuth();

  const friendsHref = user ? "/challenge/new" : "/auth?next=/challenge/new";
  const boardsHref = user ? "/leaderboard" : "/auth?next=/leaderboard";

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="hud-grid" />
      <div className="hud-vignette" />
      <ParticleField />
      <div
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(ellipse 80% 55% at 20% 20%, rgba(230,36,41,0.22), transparent 55%), radial-gradient(ellipse 70% 50% at 85% 75%, rgba(4,118,242,0.2), transparent 50%)",
        }}
      />

      <SiteHeader />

      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-5rem)] max-w-5xl flex-col justify-center px-4 pb-16 pt-6 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="text-center"
        >
          <h1 className="text-6xl font-black uppercase tracking-tight text-white md:text-8xl">
            Super
            <span className="mt-1 block bg-gradient-to-r from-[#E62429] via-white to-[#0476F2] bg-clip-text text-transparent">
              Trivia
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-md text-sm text-white/55 md:text-base">
            Marvel & DC solo runs for everyone. Challenge friends and climb the
            boards when you sign in.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.12 }}
          className="mt-12 grid gap-4 md:grid-cols-3"
        >
          <HubLink
            href="/play"
            title="Play Solo"
            subtitle="No account needed. Pick Marvel or DC and go."
            accent="#E62429"
          />
          <HubLink
            href={friendsHref}
            title="Play Friends"
            subtitle="Lock the same questions. Share a link. Compare scores."
            accent="#FFD700"
          />
          <HubLink
            href={boardsHref}
            title="Leaderboards"
            subtitle="Best solo scores and challenge win records."
            accent="#0476F2"
          />
        </motion.div>
      </div>
    </main>
  );
}

function HubLink({
  href,
  title,
  subtitle,
  accent,
}: {
  href: string;
  title: string;
  subtitle: string;
  accent: string;
}) {
  return (
    <Link
      href={href}
      className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] px-6 py-8 transition duration-300 hover:border-white/25 hover:bg-white/[0.07]"
    >
      <div
        className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full opacity-40 blur-2xl transition group-hover:opacity-70"
        style={{ background: accent }}
      />
      <p
        className="text-[11px] font-semibold uppercase tracking-[0.35em]"
        style={{ color: accent }}
      >
        Enter
      </p>
      <h2 className="mt-3 text-2xl font-black uppercase tracking-tight text-white">
        {title}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-white/50">{subtitle}</p>
    </Link>
  );
}
