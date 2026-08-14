"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { SetupScreen } from "@/components/game/SetupScreen";
import { UniverseSelect } from "@/components/game/UniverseSelect";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ParticleField } from "@/components/ui/ParticleField";
import { createChallengeAction } from "@/lib/actions/challenges";
import {
  getGuestDisplayName,
  getOrCreateGuestToken,
  normalizeDisplayName,
  setGuestDisplayName,
} from "@/lib/guestIdentity";
import { buildLocalChallenge } from "@/lib/localChallenge";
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
  const [modeNote, setModeNote] = useState<string | null>(null);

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

  const startLocal = (challengeConfig: GameConfig) => {
    const local = buildLocalChallenge(challengeConfig);
    if ("error" in local) {
      setError(local.error);
      return false;
    }
    setModeNote(
      configured
        ? "Supabase failed — using link-only challenge."
        : "Link-only challenge (no Supabase).",
    );
    router.push(`/challenge/local/${local.token}`);
    return true;
  };

  const onStart = async (config: GameConfig) => {
    const name = normalizeDisplayName(displayName);
    setGuestDisplayName(name);
    setBusy(true);
    setError(null);
    setModeNote(null);
    const challengeConfig: GameConfig = {
      ...config,
      questionLength:
        config.questionLength === "endless" ? 10 : config.questionLength,
    };

    if (!configured) {
      startLocal(challengeConfig);
      setBusy(false);
      return;
    }

    const result = await createChallengeAction(challengeConfig, {
      guestToken: getOrCreateGuestToken(),
      displayName: name,
    });

    if ("code" in result && result.code) {
      setBusy(false);
      router.push(`/challenge/${result.code}`);
      return;
    }

    // Fallback for testing when Supabase/env/schema is broken
    const ok = startLocal(challengeConfig);
    setBusy(false);
    if (!ok && "error" in result && result.error) {
      setError(result.error);
    }
  };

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
          <p className="mx-auto mb-6 max-w-md px-4 text-center text-xs text-white/40">
            {configured
              ? "Uses Supabase when available, otherwise a shareable link."
              : "Supabase not configured — challenges still work via share link."}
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
          {modeNote ? (
            <p className="mb-4 text-center text-sm text-white/50">{modeNote}</p>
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
