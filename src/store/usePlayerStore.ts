import { create } from "zustand";

export interface Track {
  id: string;

  title: string;

  duration: string;

  audio: string;

  artist: string;

  cover: string;

  theme: {
    primary: string;
    secondary: string;
    fog: string;
  };
}

interface PlayerStore {
  tracks: Track[];

  queue: Track[];

  currentTrack: Track | null;

  currentIndex: number;

  isPlaying: boolean;

  currentTime: number;

  duration: number;

  // Realtime Audio Data
  dataArray: Uint8Array | null;

  // Master Audio Intensity
  audioLevel: number;

  // Playback
  setTrack: (track: Track) => void;

  setQueue: (tracks: Track[]) => void;

  togglePlay: () => void;

  nextTrack: () => void;

  prevTrack: () => void;

  setCurrentTime: (time: number) => void;

  setDuration: (duration: number) => void;

  // Audio Analysis
  setDataArray: (data: Uint8Array) => void;

  setAudioLevel: (level: number) => void;
}

export const usePlayerStore = create<PlayerStore>((set) => ({
  tracks: [
    {
      id: "1",

      title: "Neon Dreams",

      duration: "2:31",

      artist: "Synthetic Waves",

      audio: "/audio/song.mp3",

      cover:
        "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?q=80&w=1200&auto=format&fit=crop",

      theme: {
        primary: "#8b5cf6",

        secondary: "#06b6d4",

        fog: "rgba(139,92,246,0.18)",
      },
    },

    {
      id: "2",

      title: "Midnight Echo",

      duration: "3:12",

      artist: "Aurora Pulse",

      audio: "/audio/song.mp3",

      cover:
        "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?q=80&w=1200&auto=format&fit=crop",

      theme: {
        primary: "#2563eb",

        secondary: "#0f172a",

        fog: "rgba(37,99,235,0.16)",
      },
    },

    {
      id: "3",

      title: "Lost Frequencies",

      duration: "4:08",

      artist: "Nova Drift",

      audio: "/audio/song.mp3",

      cover:
        "https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=1200&auto=format&fit=crop",

      theme: {
        primary: "#ef4444",

        secondary: "#7f1d1d",

        fog: "rgba(239,68,68,0.14)",
      },
    },
  ],

  queue: [],

  // Initial Track
  currentTrack: null,

  currentIndex: 0,

  currentTime: 0,

  duration: 0,

  isPlaying: false,

  // Audio Analysis
  dataArray: null,

  audioLevel: 0,

  // =========================
  // AUDIO ANALYSIS
  // =========================

  setDataArray: (data) =>
    set({
      dataArray: data,
    }),

  setAudioLevel: (level) =>
    set({
      audioLevel: level,
    }),

  setQueue: (tracks) =>
    set({
      queue: tracks,
    }),

  setCurrentTime: (time) =>
    set({
      currentTime: time,
    }),

  setDuration: (duration) =>
    set({
      duration,
    }),

  // =========================
  // PLAYBACK CONTROLS
  // =========================

  setTrack: (track) =>
    set((state) => ({
      currentTrack: track,

      currentIndex: state.queue.findIndex((t) => t.id === track.id),

      isPlaying: true,
    })),

  togglePlay: () =>
    set((state) => ({
      isPlaying: !state.isPlaying,
    })),

  nextTrack: () =>
    set((state) => {
      if (state.queue.length === 0) return state;

      const nextIndex = (state.currentIndex + 1) % state.queue.length;

      return {
        currentIndex: nextIndex,

        currentTrack: state.queue[nextIndex],

        isPlaying: true,
      };
    }),

  prevTrack: () =>
    set((state) => {
      if (state.queue.length === 0) return state;

      const prevIndex =
        (state.currentIndex - 1 + state.queue.length) % state.queue.length;

      return {
        currentIndex: prevIndex,

        currentTrack: state.queue[prevIndex],

        isPlaying: true,
      };
    }),
}));
