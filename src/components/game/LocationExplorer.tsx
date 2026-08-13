"use client";

import type { MarvelLocation } from "@/types/location";

interface LocationExplorerProps {
  location: MarvelLocation;
  revealed?: boolean;
}

/** Shows a cinematic Marvel scene for the player to identify. */
export function LocationExplorer({
  location,
  revealed = false,
}: LocationExplorerProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-black shadow-[0_0_40px_rgba(0,0,0,0.45)]">
      <div className="relative aspect-[16/10] w-full sm:aspect-[16/9]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={location.id}
          src={location.image}
          alt="Identify this Marvel location"
          className="absolute inset-0 h-full w-full object-cover"
          draggable={false}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />
        {revealed ? (
          <div className="absolute bottom-3 left-3 rounded-lg border border-[#FFD700]/40 bg-black/70 px-3 py-2 text-xs text-[#FFD700] backdrop-blur">
            {location.subtitle}
          </div>
        ) : (
          <div className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/55 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-white/70 backdrop-blur">
            Movie scene
          </div>
        )}
      </div>
    </div>
  );
}
