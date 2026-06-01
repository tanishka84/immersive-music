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

export interface Album {
  id: string;

  title: string;

  artist: string;

  description: string;

  cover: string;

  theme: {
    primary: string;
    secondary: string;
    fog: string;
  };

  tracks: Track[];
}

export const albums: Album[] = [
  {
    id: "neon-dreams",

    title: "Neon Dreams",

    artist: "Synthetic Waves",

    description:
      "A futuristic synthwave journey through neon cities and electric skies.",

    cover:
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=1200&auto=format&fit=crop",

    theme: {
      primary: "#8b5cf6",

      secondary: "#06b6d4",

      fog: "rgba(139,92,246,0.18)",
    },

    tracks: [
      {
        id: "nd-track-1",

        title: "Digital Horizon",

        duration: "3:42",

        audio: "/audio/song.mp3",

        artist: "Synthetic Waves",

        cover:
          "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=1200&auto=format&fit=crop",

        theme: {
          primary: "#8b5cf6",

          secondary: "#06b6d4",

          fog: "rgba(139,92,246,0.18)",
        },
      },

      {
        id: "nd-track-2",

        title: "Electric Pulse",

        duration: "4:18",

        audio: "/audio/song.mp3",

        artist: "Synthetic Waves",

        cover:
          "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=1200&auto=format&fit=crop",

        theme: {
          primary: "#8b5cf6",

          secondary: "#06b6d4",

          fog: "rgba(139,92,246,0.18)",
        },
      },

      {
        id: "nd-track-3",

        title: "Night Drive",

        duration: "5:01",

        audio: "/audio/song.mp3",

        artist: "Synthetic Waves",

        cover:
          "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=1200&auto=format&fit=crop",

        theme: {
          primary: "#8b5cf6",

          secondary: "#06b6d4",

          fog: "rgba(139,92,246,0.18)",
        },
      },
    ],
  },

  {
    id: "midnight-echo",

    title: "Midnight Echo",

    artist: "Aurora Pulse",

    description:
      "Dark cinematic atmospheres blended with emotional ambient textures.",

    cover:
      "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?q=80&w=1200&auto=format&fit=crop",

    theme: {
      primary: "#2563eb",

      secondary: "#0f172a",

      fog: "rgba(37,99,235,0.16)",
    },

    tracks: [
      {
        id: "me-track-1",

        title: "Silent Aurora",

        duration: "4:12",

        audio: "/audio/song.mp3",

        artist: "Aurora Pulse",

        cover:
          "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?q=80&w=1200&auto=format&fit=crop",

        theme: {
          primary: "#2563eb",

          secondary: "#0f172a",

          fog: "rgba(37,99,235,0.16)",
        },
      },

      {
        id: "me-track-2",

        title: "Afterglow",

        duration: "3:55",

        audio: "/audio/song.mp3",

        artist: "Aurora Pulse",

        cover:
          "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?q=80&w=1200&auto=format&fit=crop",

        theme: {
          primary: "#2563eb",

          secondary: "#0f172a",

          fog: "rgba(37,99,235,0.16)",
        },
      },

      {
        id: "me-track-3",

        title: "Frozen Lights",

        duration: "5:14",

        audio: "/audio/song.mp3",

        artist: "Aurora Pulse",

        cover:
          "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?q=80&w=1200&auto=format&fit=crop",

        theme: {
          primary: "#2563eb",

          secondary: "#0f172a",

          fog: "rgba(37,99,235,0.16)",
        },
      },
    ],
  },

  {
    id: "lost-frequencies",

    title: "Lost Frequencies",

    artist: "Nova Drift",

    description:
      "An energetic collision of synth bass, distortion, and emotional motion.",

    cover:
      "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?q=80&w=1200&auto=format&fit=crop",

    theme: {
      primary: "#ef4444",

      secondary: "#7f1d1d",

      fog: "rgba(239,68,68,0.14)",
    },

    tracks: [
      {
        id: "lf-track-1",

        title: "Signal Collapse",

        duration: "4:48",

        audio: "/audio/song.mp3",

        artist: "Nova Drift",

        cover:
          "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?q=80&w=1200&auto=format&fit=crop",

        theme: {
          primary: "#ef4444",

          secondary: "#7f1d1d",

          fog: "rgba(239,68,68,0.14)",
        },
      },

      {
        id: "lf-track-2",

        title: "Static Memory",

        duration: "3:37",

        audio: "/audio/song.mp3",

        artist: "Nova Drift",

        cover:
          "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?q=80&w=1200&auto=format&fit=crop",

        theme: {
          primary: "#ef4444",

          secondary: "#7f1d1d",

          fog: "rgba(239,68,68,0.14)",
        },
      },

      {
        id: "lf-track-3",

        title: "Crimson Waves",

        duration: "5:29",

        audio: "/audio/song.mp3",

        artist: "Nova Drift",

        cover:
          "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?q=80&w=1200&auto=format&fit=crop",

        theme: {
          primary: "#ef4444",

          secondary: "#7f1d1d",

          fog: "rgba(239,68,68,0.14)",
        },
      },
    ],
  },
];