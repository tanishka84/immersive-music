export const audiusHosts = ["https://api.audius.co", "https://discoveryprovider.audius.co"];
export const audiusDocs = "https://docs.audius.co/api/";
export const audiusHelp = "https://help.audius.co/faq/im-having-issues-loading-audius-content-what-should-i-do";
const blockedUntil = new Map<string, number>();
let activeHosts = [...audiusHosts];

export type Category = "Trending Now" | "New Releases" | "Electronic & Synth" | "Classics" | "Lo-Fi & Chill" | "Acoustic" | "Discover";

export interface CatalogTrack {
  id: string;
  title: string;
  artist: string;
  art?: string;
  duration: number;
  source: "audius" | "curated";
  providerId: string;
  audio?: string;
  categories: Category[];
  releaseDate?: string;
  attribution: string;
  sourceUrl: string;
  license?: string;
  playback: "full" | "preview";
}

type AudiusRecord = {
  id?: string; title?: string; duration?: number; genre?: string; release_date?: string;
  is_streamable?: boolean; is_preview?: boolean; is_available?: boolean;
  stream_conditions?: unknown; is_stream_gated?: boolean; is_unlisted?: boolean;
  artwork?: { "480x480"?: string; "150x150"?: string }; user?: { name?: string };
};

export function isCatalogTrackId(id: string) {
  return /^(audius|curated):[a-zA-Z0-9-]+$/.test(id);
}

export function audiusTrackDetails(providerId: string) {
  return `${audiusHosts[0]}/v1/tracks/${encodeURIComponent(providerId)}?app_name=Immersive`;
}

function categoriesFor(genre = "", date = ""): Category[] {
  const categories: Category[] = [];
  if (/electronic|techno|house|trance|synth|drum.*bass|dubstep/i.test(genre)) categories.push("Electronic & Synth");
  if (/lo.?fi|ambient|chill/i.test(genre)) categories.push("Lo-Fi & Chill");
  if (/acoustic|folk|classical/i.test(genre)) categories.push("Acoustic");
  if (/^(19\d\d|200\d|201\d)/.test(date) || /classical/i.test(genre)) categories.push("Classics");
  return categories;
}

function normalize(row: AudiusRecord, category: Category): CatalogTrack | undefined {
  if (!row || typeof row.id !== "string" || !/^[a-zA-Z0-9]+$/.test(row.id) ||
      typeof row.title !== "string" || typeof row.user?.name !== "string" ||
      typeof row.duration !== "number" || !Number.isFinite(row.duration) || row.duration <= 0 ||
      row.is_streamable === false || row.is_available === false || row.is_preview ||
      row.stream_conditions || row.is_stream_gated || row.is_unlisted) return;
  const art = row.artwork?.["480x480"] ?? row.artwork?.["150x150"];
  return {
    id: `audius:${row.id}`, providerId: row.id, source: "audius", title: row.title, artist: row.user.name,
    art: typeof art === "string" && /^https:\/\//.test(art) ? art : undefined, duration: row.duration,
    categories: [...new Set([category, ...categoriesFor(row.genre, row.release_date)])],
    releaseDate: row.release_date, attribution: "Audius",
    sourceUrl: audiusTrackDetails(row.id),
    playback: "full",
  };
}

export function mergeCatalog(...groups: CatalogTrack[][]): CatalogTrack[] {
  const indexed = new Map<string, CatalogTrack>();
  for (const track of groups.flat()) {
    const existing = indexed.get(track.id);
    indexed.set(track.id, existing ? { ...track, categories: [...new Set([...existing.categories, ...track.categories])] } : track);
  }
  return [...indexed.values()];
}

async function request(endpoint: string, category: Category, signal: AbortSignal) {
  for (const host of activeHosts) {
    if (signal.aborted) return [];
    if ((blockedUntil.get(host) ?? 0) > Date.now()) continue;
    try {
      const separator = endpoint.includes("?") ? "&" : "?";
      const response = await fetch(`${host}/v1/tracks/${endpoint}${separator}app_name=Immersive&limit=15`, {
        signal: AbortSignal.any([signal, AbortSignal.timeout(4500)]),
      });
      if (!response.ok) {
        if (response.status === 429) {
          const retry = response.headers.get("Retry-After");
          const seconds = retry && /^\d+$/.test(retry) ? Number(retry) : 0;
          blockedUntil.set(host, Math.max(Date.now() + 30_000, seconds ? Date.now() + seconds * 1000 : Date.parse(retry ?? "") || 0));
        }
        continue;
      }
      const result: { data?: unknown } = await response.json();
      if (!Array.isArray(result?.data)) continue;
      return result.data.flatMap((row: AudiusRecord) => normalize(row, category) ?? []);
    } catch {
      if (signal.aborted) return [];
    }
  }
  return [];
}

export async function loadAudius(signal: AbortSignal) {
  try {
    const response = await fetch(audiusHosts[0], { signal: AbortSignal.any([signal, AbortSignal.timeout(1800)]) });
    const nodes: { data?: unknown } = response.ok ? await response.json() : {};
    if (Array.isArray(nodes.data)) {
      activeHosts = [...new Set([...nodes.data.filter((node): node is string => typeof node === "string" &&
        audiusHosts.includes(node)), ...audiusHosts])];
    }
  } catch {
    // Keep the verified hosts when the bootstrap is unavailable.
  }
  const results = await Promise.all([
    request("trending", "Trending Now", signal),
    request("latest", "New Releases", signal),
  ]);
  return mergeCatalog(...results);
}

export function searchAudius(query: string, signal: AbortSignal) {
  return request(`search?query=${encodeURIComponent(query)}`, "Discover", signal);
}

export function streamCandidates(track: CatalogTrack): string[] {
  if (track.source !== "audius") return track.audio ? [track.audio] : [];
  const path = `/v1/tracks/${encodeURIComponent(track.providerId)}/stream?app_name=Immersive`;
  return activeHosts.map((host) => host + path);
}
