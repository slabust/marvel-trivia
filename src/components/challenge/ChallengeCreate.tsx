"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { SetupScreen } from "@/components/game/SetupScreen";
import { UniverseSelect } from "@/components/game/UniverseSelect";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Card } from "@/components/ui/Card";
import { ParticleField } from "@/components/ui/ParticleField";
import { createChallengeAction } from "@/lib/actions/challenges";
import {
  getGuestDisplayName,
  getOrCreateGuestToken,
  normalizeDisplayName,
  setGuestDisplayName,
} from "@/lib/guestIdentity";
import type { GameConfig } from "@/types/trivia";
import type { UniverseId } from "@/types/universe";
import { UNIVERSE_THEMES } from "@/types/universe";

export function ChallengeCreate() {
  const router = useRouter();
  const { configured, profile } = useAuth();
  const [universe, setUniverse] = useState<UniverseId | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const saved = getGuestDisplayName();
    if (saved) setDisplayName(saved);
    else if (profile?.display_name) setDisplayName(profile.display_name);
    getOrCreateGuestToken();
  }, [profile?.display_name]);

  useEffect(() => {
    const root = document.documentElement;
    if (!universe) {
      root.removeAttribute("data-universe");
      return;
    }
    const t = UNIVERSE_THEMES[universe];
    root.setAttribute("data-universe", universe);
    root.style.setProperty("--universe-primary", t.primary);
    root.style.setProperty("--universe-accent", t.accent);
    root.style.setProperty("--universe-tertiary", t.tertiary);
  }, [universe]);

  const onStart = async (config: GameConfig) => {
    const name = normalizeDisplayName(displayName);
    setGuestDisplayName(name);
    setBusy(true);
    setError(null);
    const challengeConfig: GameConfig = {
      ...config,
      questionLength:
        config.questionLength === "endless" ? 10 : config.questionLength,
    };
    const result = await createChallengeAction(challengeConfig, {
      guestToken: getOrCreateGuestToken(),
      displayName: name,
    });
    setBusy(false);
    if ("error" in result && result.error) {
      setError(result.error);
      return;
    }
    if ("code" in result && result.code) {
      router.push(`/challenge/${result.code}`);
    }
  };

  if (!configured) {
    return (
      <Shell>
        <Card className="mx-auto max-w-lg space-y-3 text-sm text-white/70">
          <p>Friend challenges need Supabase configured.</p>
          <p>
            Add env keys from <code className="text-[#FFD700]">.env.example</code>{" "}
            and run <code className="text-[#FFD700]">supabase/schema.sql</code>.
          </p>
          <Link href="/" className="text-[#FFD700] underline">
            Back home
          </Link>
        </Card>
      </Shell>
    );
  }

  return (
    <Shell>
      {!universe ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="relative z-10"
        >
          <p className="mb-2 text-center text-[11px] font-semibold uppercase tracking-[0.4em] text-[#FFD700]/80">
            Friend challenge · no account needed
          </p>
          <div className="mx-auto mb-8 max-w-md px-4">
            <label className="mb-2 block text-center text-xs uppercase tracking-[0.25em] text-white/45">
              Your name
            </label>
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Player"
              maxLength={24}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-center text-sm text-white outline-none focus:border-white/30"
            />
          </div>
          <UniverseSelect onSelect={setUniverse} />
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10"
        >
          {error ? (
            <p className="mb-4 text-center text-sm text-[#ff6b6f]">{error}</p>
          ) : null}
          {busy ? (
            <p className="mb-4 text-center text-sm text-white/50">
              Locking questions…
            </p>
          ) : null}
          <SetupScreen
            universe={universe}
            onStart={onStart}
            onBack={() => setUniverse(null)}
          />
        </motion.div>
      )}
    </Shell>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="hud-grid" />
      <div className="hud-vignette" />
      <ParticleField />
      <SiteHeader />
      <div className="relative z-10 pb-16">{children}</div>
    </main>
  );
}
