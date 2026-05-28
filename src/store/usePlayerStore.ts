import { create } from "zustand";

interface Track {
  id: number;
  title: string;
  artist: string;
  audio: string;
  cover: string;
}

interface PlayerStore {
  tracks: Track[];

  currentTrack: Track | null;
  currentIndex: number;

  isPlaying: boolean;

  setTrack: (track: Track) => void;

  togglePlay: () => void;

  nextTrack: () => void;
  prevTrack: () => void;
}

export const usePlayerStore = create<PlayerStore>((set) => ({
  tracks: [
    {
      id: 1,
      title: "Neon Dreams",
      artist: "Synthetic Waves",
      audio: "/audio/song.mp3",
      cover:
        "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?q=80&w=1200&auto=format&fit=crop",
    },

    {
      id: 2,
      title: "Midnight Echo",
      artist: "Aurora Pulse",
      audio: "/audio/song.mp3",
      cover:
        "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?q=80&w=1200&auto=format&fit=crop",
    },

    {
      id: 3,
      title: "Lost Frequencies",
      artist: "Nova Drift",
      audio: "/audio/song.mp3",
      cover:
        "https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=1200&auto=format&fit=crop",
    },
  ],

  currentTrack: null,

  currentIndex: 0,

  isPlaying: false,

  setTrack: (track) =>
    set((state) => ({
      currentTrack: track,
      currentIndex: state.tracks.findIndex(
        (t) => t.id === track.id
      ),
      isPlaying: true,
    })),

  togglePlay: () =>
    set((state) => ({
      isPlaying: !state.isPlaying,
    })),

  nextTrack: () =>
    set((state) => {
      const nextIndex =
        (state.currentIndex + 1) %
        state.tracks.length;

      return {
        currentIndex: nextIndex,
        currentTrack:
          state.tracks[nextIndex],
        isPlaying: true,
      };
    }),

  prevTrack: () =>
    set((state) => {
      const prevIndex =
        (state.currentIndex -
          1 +
          state.tracks.length) %
        state.tracks.length;

      return {
        currentIndex: prevIndex,
        currentTrack:
          state.tracks[prevIndex],
        isPlaying: true,
      };
    }),
}));