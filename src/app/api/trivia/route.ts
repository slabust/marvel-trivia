import { NextResponse } from "next/server";

/**
 * Dynamic API fallback — proxies Open Trivia DB (Comics / Film)
 * and filters for Marvel-flavored results when possible.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const amount = Math.min(Number(searchParams.get("amount") ?? "8"), 20);
  const difficulty = searchParams.get("difficulty") ?? "medium";
  const categoryParam = searchParams.get("category") ?? "comics";

  // OpenTDB: 29 = Entertainment: Comics, 11 = Entertainment: Film, 14 = TV
  const categoryMap: Record<string, number> = {
    comics: 29,
    movies: 11,
    tv: 14,
  };
  const categoryId = categoryMap[categoryParam] ?? 29;

  try {
    const url = `https://opentdb.com/api.php?amount=${amount}&category=${categoryId}&difficulty=${difficulty}&type=multiple`;
    const res = await fetch(url, { next: { revalidate: 0 } });
    if (!res.ok) {
      return NextResponse.json(
        { results: [], error: "Upstream trivia API unavailable" },
        { status: 502 },
      );
    }

    const data = (await res.json()) as {
      response_code: number;
      results: Array<{
        question: string;
        correct_answer: string;
        incorrect_answers: string[];
        difficulty: string;
        category: string;
      }>;
    };

    const marvelKeywords = [
      "marvel",
      "spider",
      "avenger",
      "x-men",
      "mutant",
      "iron man",
      "thor",
      "hulk",
      "captain america",
      "deadpool",
      "wolverine",
      "fantastic four",
      "guardians",
      "thanos",
      "wakanda",
      "doctor strange",
      "black panther",
      "venom",
      "loki",
    ];

    const results = (data.results ?? []).filter((item) => {
      const hay = `${item.question} ${item.correct_answer} ${item.incorrect_answers.join(" ")}`.toLowerCase();
      // Prefer Marvel-ish; if none match, still return a few comics/film questions
      return marvelKeywords.some((k) => hay.includes(k));
    });

    const payload =
      results.length > 0 ? results : (data.results ?? []).slice(0, amount);

    return NextResponse.json({ results: payload, source: "opentdb" });
  } catch {
    return NextResponse.json(
      { results: [], error: "Failed to fetch trivia" },
      { status: 500 },
    );
  }
}
