import { demoTrack } from "./demo-track";
import { isCatalogTrackId, type CatalogTrack } from "./catalog";

export interface LocalTrack {
  id: string;
  title: string;
  duration: number;
  file: File;
}

export interface SavedMoment {
  id: string;
  trackId: string;
  time: number;
  name: string;
}

export interface LocalPlaylist {
  id: string;
  trackIds: string[];
  title?: string;
  catalogTracks?: CatalogTrack[];
}

function openLibrary(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("immersive-library", 2);
    request.onupgradeneeded = ({ oldVersion }) => {
      const database = request.result;
      if (oldVersion < 1) database.createObjectStore("tracks", { keyPath: "id" });
      if (oldVersion < 2) {
        const moments = database.createObjectStore("moments", { keyPath: "id" });
        moments.createIndex("trackId", "trackId");
        database.createObjectStore("playlists", { keyPath: "id" });
      }
    };
    request.onsuccess = () => {
      const database = request.result;
      database.onversionchange = () => database.close();
      resolve(database);
    };
    request.onerror = () => reject(request.error);
  });
}

async function withLibrary<T>(
  stores: string[],
  mode: IDBTransactionMode,
  run: (transaction: IDBTransaction) => () => T,
): Promise<T> {
  const database = await openLibrary();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(stores, mode);
      const result = run(transaction);
      transaction.oncomplete = () => resolve(result());
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    database.close();
  }
}

export function loadLibrary() {
  return withLibrary(["tracks", "moments", "playlists"], "readonly", (transaction) => {
    const tracks = transaction.objectStore("tracks").getAll();
    const moments = transaction.objectStore("moments").getAll();
    const playlists = transaction.objectStore("playlists").getAll();
    return () => ({
      tracks: tracks.result as LocalTrack[],
      moments: moments.result as SavedMoment[],
      playlists: playlists.result as LocalPlaylist[],
    });
  });
}

export function saveLocalTrack(track: LocalTrack) {
  return withLibrary(["tracks"], "readwrite", (transaction) => {
    transaction.objectStore("tracks").add(track);
    return () => undefined;
  });
}

export function saveMoment(moment: SavedMoment) {
  return withLibrary(["tracks", "moments"], "readwrite", (transaction) => {
    const store = transaction.objectStore("moments");
    if (moment.trackId === demoTrack.id || isCatalogTrackId(moment.trackId)) {
      store.add(moment);
    } else {
      const track = transaction.objectStore("tracks").getKey(moment.trackId);
      track.onsuccess = () => {
        if (track.result) store.add(moment);
        else transaction.abort();
      };
    }
    return () => undefined;
  });
}

export function removeMoment(id: string) {
  return withLibrary(["moments"], "readwrite", (transaction) => {
    transaction.objectStore("moments").delete(id);
    return () => undefined;
  });
}

export function savePlaylist(playlist: LocalPlaylist) {
  return withLibrary(["tracks", "playlists"], "readwrite", (transaction) => {
    let saved = playlist;
    const tracks = transaction.objectStore("tracks").getAllKeys();
    tracks.onsuccess = () => {
      const available = new Set([...tracks.result, demoTrack.id]);
      saved = { ...playlist, trackIds: playlist.trackIds.filter((id) => available.has(id) || isCatalogTrackId(id)) };
      transaction.objectStore("playlists").put(saved);
    };
    return () => saved;
  });
}

export function removePlaylist(id: string) {
  return withLibrary(["playlists"], "readwrite", (transaction) => {
    transaction.objectStore("playlists").delete(id);
    return () => undefined;
  });
}

export function removeLocalTrack(id: string) {
  return withLibrary(["tracks", "moments", "playlists"], "readwrite", (transaction) => {
    transaction.objectStore("tracks").delete(id);
    const moments = transaction.objectStore("moments");
    const keys = moments.index("trackId").getAllKeys(id);
    keys.onsuccess = () => {
      for (const key of keys.result) moments.delete(key);
    };
    const playlists = transaction.objectStore("playlists");
    const entries = playlists.getAll();
    entries.onsuccess = () => {
      for (const playlist of entries.result as LocalPlaylist[]) {
        if (playlist.trackIds.includes(id)) {
          playlists.put({ ...playlist, trackIds: playlist.trackIds.filter((trackId) => trackId !== id) });
        }
      }
    };
    return () => undefined;
  });
}

export async function readAudioDuration(file: File): Promise<number> {
  const audio = new Audio();
  const url = URL.createObjectURL(file);
  try {
    return await new Promise((resolve, reject) => {
      const timeout = window.setTimeout(() => reject(new Error("Audio metadata timed out")), 8000);
      audio.onloadedmetadata = () => {
        window.clearTimeout(timeout);
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          resolve(audio.duration);
        } else {
          reject(new Error("Invalid audio duration"));
        }
      };
      audio.onerror = () => {
        window.clearTimeout(timeout);
        reject(audio.error);
      };
      audio.preload = "metadata";
      audio.src = url;
    });
  } finally {
    audio.removeAttribute("src");
    audio.load();
    URL.revokeObjectURL(url);
  }
}
