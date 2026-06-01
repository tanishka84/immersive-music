"use client";

import GlobalPlayer from "@/components/GlobalPlayer";
import QueuePanel from "@/components/QueuePanel";

import { usePlayerStore } from "@/store/usePlayerStore";

export default function PlayerProvider() {
  const currentTrack =
    usePlayerStore(
      (state) => state.currentTrack,
    );

  if (!currentTrack) return null;

  return (
    <>
      <GlobalPlayer />
      <QueuePanel />
    </>
  );
}