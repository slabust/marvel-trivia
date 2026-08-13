"use server";

import { getQuestionsByIds, selectQuestions } from "@/data/questions";
import { createClient } from "@/lib/supabase/server";
import { generateChallengeCode } from "@/lib/challengeCode";
import type { Database, Json } from "@/types/database";
import type { GameConfig, GameResults } from "@/types/trivia";
import type { UniverseId } from "@/types/universe";

export type ChallengePlayerIdentity = {
  guestToken?: string;
  displayName?: string;
};

export type ChallengeRunView = {
  id: string;
  user_id: string | null;
  guest_token: string | null;
  display_name: string;
  score: number;
  correct_count: number;
  total_answered: number;
  streak_best: number;
  avg_response_ms: number;
  finished_at: string;
};

function cleanName(name?: string) {
  const cleaned = (name ?? "").trim().slice(0, 24);
  return cleaned || "Player";
}

export async function createChallengeAction(
  config: GameConfig,
  identity?: ChallengePlayerIdentity,
) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const guestToken = identity?.guestToken?.trim();
    const displayName = cleanName(identity?.displayName);

    if (!user && (!guestToken || guestToken.length < 16)) {
      return { error: "Guest identity missing. Refresh and try again." as const };
    }

    const length =
      config.questionLength === "endless" ? 10 : config.questionLength;
    const questions = selectQuestions({
      categories: config.categories,
      difficulty: config.difficulty,
      length,
      preferUnplayed: false,
      universe: config.universe,
    });

    if (questions.length === 0) {
      return { error: "No questions available for that setup." as const };
    }

    const code = generateChallengeCode();
    const insertRow: Database["public"]["Tables"]["challenges"]["Insert"] = {
      code,
      universe: config.universe,
      config: config as unknown as Json,
      question_ids: questions.map((q) => q.id),
      status: "open",
      host_display_name: displayName,
      ...(user
        ? { host_id: user.id }
        : { host_guest_token: guestToken! }),
    };

    const { data, error } = await supabase
      .from("challenges")
      .insert(insertRow)
      .select("code")
      .single();

    if (error) return { error: error.message };
    return { code: data.code };
  } catch (e) {
    return {
      error:
        e instanceof Error ? e.message : "Could not create challenge.",
    };
  }
}

export async function getChallengeAction(code: string) {
  try {
    const supabase = await createClient();
    const { data: challenge, error } = await supabase
      .from("challenges")
      .select("*")
      .eq("code", code.toUpperCase())
      .maybeSingle();

    if (error) return { error: error.message };
    if (!challenge) return { error: "Challenge not found." as const };

    const { data: runsRaw } = await supabase
      .from("challenge_runs")
      .select(
        "id, user_id, guest_token, display_name, score, correct_count, total_answered, streak_best, avg_response_ms, finished_at",
      )
      .eq("challenge_id", challenge.id);

    const userIds = [
      challenge.host_id,
      ...(runsRaw ?? []).map((r) => r.user_id),
    ].filter((id): id is string => Boolean(id));

    const uniqueIds = [...new Set(userIds)];
    const nameById = new Map<string, string>();
    if (uniqueIds.length) {
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, display_name")
        .in("id", uniqueIds);
      for (const p of profiles ?? []) {
        nameById.set(p.id, p.display_name);
      }
    }

    const runs: ChallengeRunView[] = (runsRaw ?? []).map((r) => ({
      ...r,
      display_name:
        r.display_name ||
        (r.user_id ? nameById.get(r.user_id) : undefined) ||
        "Player",
    }));

    const config = challenge.config as unknown as GameConfig;
    const questions = getQuestionsByIds(
      challenge.question_ids,
      challenge.universe as UniverseId,
    );

    const hostName =
      challenge.host_display_name ||
      (challenge.host_id ? nameById.get(challenge.host_id) : undefined) ||
      "Host";

    return {
      challenge: {
        id: challenge.id,
        code: challenge.code,
        host_id: challenge.host_id,
        host_name: hostName,
        universe: challenge.universe as UniverseId,
        status: challenge.status,
        expires_at: challenge.expires_at,
        config,
        question_ids: challenge.question_ids,
        questions,
        runs,
      },
    };
  } catch (e) {
    return {
      error: e instanceof Error ? e.message : "Could not load challenge.",
    };
  }
}

export async function submitChallengeRunAction(
  code: string,
  results: GameResults,
  identity?: ChallengePlayerIdentity,
) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const guestToken = identity?.guestToken?.trim();
    const displayName = cleanName(identity?.displayName);

    if (!user && (!guestToken || guestToken.length < 16)) {
      return { error: "Guest identity missing. Refresh and try again." as const };
    }

    const { data: challenge, error: challengeError } = await supabase
      .from("challenges")
      .select("id, status, expires_at")
      .eq("code", code.toUpperCase())
      .maybeSingle();

    if (challengeError) return { error: challengeError.message };
    if (!challenge) return { error: "Challenge not found." as const };
    if (challenge.status === "expired") {
      return { error: "This challenge has expired." as const };
    }
    if (new Date(challenge.expires_at) < new Date()) {
      await supabase
        .from("challenges")
        .update({ status: "expired" })
        .eq("id", challenge.id);
      return { error: "This challenge has expired." as const };
    }

    const insertRow: Database["public"]["Tables"]["challenge_runs"]["Insert"] = {
      challenge_id: challenge.id,
      display_name: displayName,
      score: results.score,
      correct_count: results.correctCount,
      total_answered: results.totalAnswered,
      streak_best: results.streakBest,
      avg_response_ms: results.avgResponseMs,
      answers: results.answers as unknown as Json,
      ...(user
        ? { user_id: user.id }
        : { guest_token: guestToken! }),
    };

    const { error: insertError } = await supabase
      .from("challenge_runs")
      .insert(insertRow);

    if (insertError) {
      if (insertError.code === "23505") {
        return { error: "You already completed this challenge." as const };
      }
      return { error: insertError.message };
    }

    const { count } = await supabase
      .from("challenge_runs")
      .select("*", { count: "exact", head: true })
      .eq("challenge_id", challenge.id);

    if ((count ?? 0) >= 2) {
      await supabase
        .from("challenges")
        .update({ status: "completed" })
        .eq("id", challenge.id);
    }

    return { ok: true as const };
  } catch (e) {
    return {
      error: e instanceof Error ? e.message : "Could not submit run.",
    };
  }
}

export async function submitSoloScoreAction(
  universe: UniverseId,
  results: GameResults,
  config: GameConfig,
) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { error: "Sign in required." as const };

    const accuracy =
      results.totalAnswered === 0
        ? 0
        : Math.round((results.correctCount / results.totalAnswered) * 10000) /
          100;

    const { error } = await supabase.from("solo_scores").insert({
      user_id: user.id,
      universe,
      score: results.score,
      accuracy,
      correct_count: results.correctCount,
      total_answered: results.totalAnswered,
      streak_best: results.streakBest,
      config: config as unknown as Json,
    });

    if (error) return { error: error.message };
    return { ok: true as const };
  } catch (e) {
    return {
      error: e instanceof Error ? e.message : "Could not save score.",
    };
  }
}

export async function getLeaderboardAction(universe?: UniverseId) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { error: "Sign in required." as const };

    let query = supabase
      .from("solo_scores")
      .select("score, accuracy, streak_best, universe, created_at, user_id")
      .order("score", { ascending: false })
      .limit(100);

    if (universe) query = query.eq("universe", universe);

    const { data: solos, error } = await query;
    if (error) return { error: error.message };

    const { data: runs } = await supabase
      .from("challenge_runs")
      .select("user_id, score, challenge_id");

    const { data: challenges } = await supabase
      .from("challenges")
      .select("id, universe, status")
      .eq("status", "completed");

    const challengeMeta = new Map(
      (challenges ?? []).map((c) => [c.id, c]),
    );

    const wins = new Map<string, number>();
    const losses = new Map<string, number>();
    const byChallenge = new Map<
      string,
      Array<{ user_id: string; score: number }>
    >();

    for (const run of runs ?? []) {
      if (!run.user_id) continue;
      const meta = challengeMeta.get(run.challenge_id);
      if (!meta) continue;
      if (universe && meta.universe !== universe) continue;
      const list = byChallenge.get(run.challenge_id) ?? [];
      list.push({ user_id: run.user_id, score: run.score });
      byChallenge.set(run.challenge_id, list);
    }

    for (const list of byChallenge.values()) {
      if (list.length < 2) continue;
      const sorted = [...list].sort((a, b) => b.score - a.score);
      if (sorted[0].score === sorted[1].score) continue;
      wins.set(sorted[0].user_id, (wins.get(sorted[0].user_id) ?? 0) + 1);
      losses.set(sorted[1].user_id, (losses.get(sorted[1].user_id) ?? 0) + 1);
    }

    const userIds = [...new Set((solos ?? []).map((s) => s.user_id))];
    const nameById = new Map<string, string>();
    if (userIds.length) {
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, display_name")
        .in("id", userIds);
      for (const p of profiles ?? []) {
        nameById.set(p.id, p.display_name);
      }
    }

    const bestByUser = new Map<
      string,
      {
        display_name: string;
        score: number;
        accuracy: number;
        streak_best: number;
        universe: string;
      }
    >();

    for (const row of solos ?? []) {
      const existing = bestByUser.get(row.user_id);
      if (!existing || row.score > existing.score) {
        bestByUser.set(row.user_id, {
          display_name: nameById.get(row.user_id) ?? "Player",
          score: row.score,
          accuracy: Number(row.accuracy),
          streak_best: row.streak_best,
          universe: row.universe,
        });
      }
    }

    const board = [...bestByUser.entries()]
      .map(([userId, row]) => ({
        userId,
        ...row,
        wins: wins.get(userId) ?? 0,
        losses: losses.get(userId) ?? 0,
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 25);

    return { board };
  } catch (e) {
    return {
      error: e instanceof Error ? e.message : "Could not load leaderboard.",
    };
  }
}
