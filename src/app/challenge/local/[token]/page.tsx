import { Suspense } from "react";
import { LocalChallengePlay } from "@/components/challenge/LocalChallengePlay";

export default async function LocalChallengePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0b0e14]" />}>
      <LocalChallengePlay token={token} />
    </Suspense>
  );
}
