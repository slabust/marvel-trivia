import { ChallengePlay } from "@/components/challenge/ChallengePlay";

export default async function ChallengePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <ChallengePlay code={code} />;
}
