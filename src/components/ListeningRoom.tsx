"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  ArrowLeft, Bookmark, Disc3, ListMusic, Maximize2, Pause, Play, Plus, Search, Upload,
  SkipBack, SkipForward, Trash2, Volume2, VolumeX, X,
} from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore, type ChangeEvent, type CSSProperties, type FormEvent } from "react";
import { demoTrack as demo } from "@/lib/demo-track";
import curatedCatalog from "../../public/audio/catalog.json";
import { audiusDocs, audiusHelp, audiusTrackDetails, loadAudius, mergeCatalog, searchAudius, streamCandidates, type CatalogTrack, type Category } from "@/lib/catalog";
import Finale, { CinematicEntrance } from "./Finale";
import {
  loadLibrary, readAudioDuration, removeLocalTrack, removeMoment, saveLocalTrack,
  saveMoment, savePlaylist, removePlaylist, type LocalPlaylist, type LocalTrack, type SavedMoment,
} from "@/lib/local-tracks";

const fileTypes = ".mp3,.wav,.flac,.ogg,.opus,.m4a,.aac,.webm";
const fileLimit = 50 * 1024 * 1024;

const defaultPlaylists: { id: string; title: string; art?: string; trackIds: string[] }[] = [
  { id: "after-hours", title: "After Hours", art: "/art/after-hours.webp", trackIds: [demo.id] },
  { id: "soft-focus", title: "Soft Focus", art: "/art/soft-focus.webp", trackIds: [] },
  { id: "night-drive", title: "Night Drive", art: "/art/night-drive.webp", trackIds: [] },
];

type Track = (LocalTrack & { artist: string; art?: undefined }) | typeof demo | CatalogTrack;
type Screen = "library" | "upload" | "player";
const VisualStage = dynamic(() => import("./VisualStage"), { ssr: false });
const palettes = ["#e34b68", "#e0754b", "#b962c6", "#6384e8"];
const curated = curatedCatalog as CatalogTrack[];
const discoveryCategories: Category[] = ["Trending Now", "New Releases", "Electronic & Synth", "Classics", "Lo-Fi & Chill", "Acoustic"];
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(onChange: () => void) {
  const preference = window.matchMedia(reducedMotionQuery);
  preference.addEventListener("change", onChange);
  return () => preference.removeEventListener("change", onChange);
}

function readMotionPreference() {
  return window.matchMedia(reducedMotionQuery).matches;
}

function formatTime(seconds: number) {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

function Artwork({ art, className, priority }: { art?: string; className: string; priority?: boolean }) {
  return (
    <span className={className} aria-hidden="true">
      {art ? <Image src={art} alt="" fill unoptimized loading={priority ? "eager" : "lazy"} /> : <Disc3 size={22} />}
    </span>
  );
}

export default function ListeningRoom() {
  const [localTracks, setLocalTracks] = useState<LocalTrack[]>([]);
  const [moments, setMoments] = useState<SavedMoment[]>([]);
  const [memberships, setMemberships] = useState<LocalPlaylist[]>([]);
  const [selectedId, setSelectedId] = useState(demo.id);
  const [playlistId, setPlaylistId] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [queue, setQueue] = useState<string[]>([]);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [demoDuration, setDemoDuration] = useState(0);
  const [notice, setNotice] = useState("");
  const [playbackError, setPlaybackError] = useState("");
  const [momentMessage, setMomentMessage] = useState("");
  const [playlistMessage, setPlaylistMessage] = useState("");
  const [draft, setDraft] = useState<{ trackId: string; time: number } | null>(null);
  const [ready, setReady] = useState(false);
  const [savingFile, setSavingFile] = useState(false);
  const [draggingFile, setDraggingFile] = useState(false);
  const [savingMoment, setSavingMoment] = useState(false);
  const [savingPlaylist, setSavingPlaylist] = useState(false);
  const [screen, setScreen] = useState<Screen>("library");
  const [search, setSearch] = useState("");
  const [catalog, setCatalog] = useState<CatalogTrack[]>(curated);
  const [category, setCategory] = useState<Category | "All">("All");
  const [catalogState, setCatalogState] = useState<"loading" | "live" | "saved" | "offline">("loading");
  const [creatingPlaylist, setCreatingPlaylist] = useState(false);
  const [motionEnabled, setMotionEnabled] = useState(true);
  const reducedMotion = useSyncExternalStore(subscribeToMotionPreference, readMotionPreference, () => false);
  const audio = useRef<HTMLAudioElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const fileDragDepth = useRef(0);
  const screenHeading = useRef<HTMLHeadingElement>(null);
  const audioContext = useRef<AudioContext | null>(null);
  const analyser = useRef<AnalyserNode | null>(null);
  const queueDialog = useRef<HTMLDialogElement>(null);
  const saveMomentButton = useRef<HTMLButtonElement>(null);
  const loadedId = useRef<string | null>(null);
  const objectUrl = useRef<string | null>(null);
  const playbackRun = useRef(0);
  const cancelPlayback = useRef<(() => void) | null>(null);

  useEffect(() => {
    let active = true;
    loadLibrary().then(({ tracks, moments, playlists }) => {
      if (!active) return;
      setLocalTracks(tracks);
      setMoments(moments);
      setMemberships(playlists);
      setCatalog((current) => mergeCatalog(current, ...playlists.map((playlist) => playlist.catalogTracks ?? [])));
    }, () => {
      if (active) setNotice("Saved items are unavailable in this browser.");
    }).finally(() => {
      if (active) setReady(true);
    });

    return () => {
      active = false;
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
      if (audioContext.current) void audioContext.current.close();
      cancelPlayback.current?.();
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const cachedKey = "immersive-audius-catalog-v1";
    requestAnimationFrame(() => {
      if (controller.signal.aborted) return;
      try {
        const cached = JSON.parse(localStorage.getItem(cachedKey) ?? "[]") as CatalogTrack[];
        if (Array.isArray(cached) && cached.length) {
          setCatalog((current) => mergeCatalog(current, cached));
          setCatalogState("saved");
        }
      } catch { /* A fresh catalog is still available. */ }
    });
    void loadAudius(controller.signal).then((tracks) => {
      if (controller.signal.aborted) return;
      if (!tracks.length) {
        setCatalogState((state) => state === "saved" ? state : "offline");
        return;
      }
      setCatalog((current) => mergeCatalog(current, tracks));
      setCatalogState("live");
      try { localStorage.setItem(cachedKey, JSON.stringify(tracks)); } catch { /* Storage is optional. */ }
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const query = search.trim();
    if (query.length < 3) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      void searchAudius(query, controller.signal).then((tracks) => {
        if (!controller.signal.aborted && tracks.length) setCatalog((current) => mergeCatalog(current, tracks));
      });
    }, 350);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [search]);

  useEffect(() => {
    function syncScreen() {
      const hash = window.location.hash;
      setScreen(hash === "#upload" ? "upload" : hash === "#player" ? "player" : "library");
    }
    syncScreen();
    window.addEventListener("hashchange", syncScreen);
    return () => window.removeEventListener("hashchange", syncScreen);
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const destination = window.location.hash;
      if (screen === "library" && (destination === "#library" || destination === "#playlists")) {
        document.getElementById(destination.slice(1))?.scrollIntoView();
        document.getElementById(destination.slice(1) + "-heading")?.focus({ preventScroll: true });
      } else if (screen !== "library") {
        window.scrollTo(0, 0);
        screenHeading.current?.focus({ preventScroll: true });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [screen]);

  const tracks: Track[] = [demo, ...localTracks.map((track) => ({ ...track, artist: "From your device" })), ...catalog];
  const current = tracks.find(({ id }) => id === selectedId) ?? demo;
  const query = search.trim().toLowerCase();
  const visibleTracks = tracks.filter((track) =>
    `${track.title} ${track.artist}`.toLowerCase().includes(query) &&
    (category === "All" || ("source" in track && track.categories.includes(category))));
  const playlists = [
    ...defaultPlaylists.map((entry) => ({ ...entry, title: memberships.find(({ id }) => id === entry.id)?.title ?? entry.title })),
    ...memberships.filter(({ id }) => !defaultPlaylists.some((entry) => entry.id === id))
      .map((entry) => ({ id: entry.id, title: entry.title ?? "Playlist", art: undefined, trackIds: entry.trackIds })),
  ];
  const tone = current.id === demo.id ? palettes[0] : palettes[Array.from(current.title).reduce((hash, character) =>
    ((hash * 31 + character.charCodeAt(0)) >>> 0), 0) % palettes.length];
  const previous = tracks.find(({ id }) => id === history.at(-1));
  const next = tracks.find(({ id }) => id === queue[0]);
  const queuedTracks = queue.flatMap((id) => tracks.find((track) => track.id === id) ?? []);
  const currentMoments = moments.filter(({ trackId }) => trackId === current.id).sort((a, b) => a.time - b.time);
  const selectedPlaylist = playlists.find(({ id }) => id === playlistId);
  const playlistTrackIds = memberships.find(({ id }) => id === playlistId)?.trackIds ?? selectedPlaylist?.trackIds ?? [];
  const playlistTracks = playlistTrackIds.flatMap((id) => tracks.find((track) => track.id === id) ?? []);
  const PlaybackIcon = playing ? Pause : Play;

  function seek(position: number) {
    const media = audio.current;
    if (!media || !Number.isFinite(media.duration)) return;
    media.currentTime = Math.min(position, media.duration);
    setTime(media.currentTime);
  }

  function playTrack(track: Track, position?: number, remember = true) {
    const media = audio.current;
    if (!media) return;
    const run = ++playbackRun.current;
    cancelPlayback.current?.();
    setPlaybackError("");
    if (!audioContext.current && typeof AudioContext !== "undefined") {
      try {
        const context = new AudioContext();
        audioContext.current = context;
        const meter = context.createAnalyser();
        meter.fftSize = 1024;
        meter.smoothingTimeConstant = .72;
        const source = context.createMediaElementSource(media);
        source.connect(context.destination);
        source.connect(meter);
        analyser.current = meter;
      } catch {
        // Playback still works on browsers without an available analysis graph.
      }
    }
    if (audioContext.current?.state !== "running") void audioContext.current?.resume().catch(() => {});

    if (loadedId.current !== track.id) {
      const lastId = loadedId.current;
      if (lastId && remember) setHistory((previousIds) => [...previousIds, lastId]);

      const oldUrl = objectUrl.current;
      objectUrl.current = "file" in track ? URL.createObjectURL(track.file) : null;
      media.crossOrigin = "anonymous";
      if (oldUrl) URL.revokeObjectURL(oldUrl);

      loadedId.current = track.id;
      setSelectedId(track.id);
      setPlaying(false);
      setTime(0);
      setDuration(0);
      setDraft(null);
      setMomentMessage("");
    }

    const url = "file" in track ? objectUrl.current : track.audio;
    const candidates = "source" in track ? streamCandidates(track) : url ? [url] : [];
    let resumeAt = position ?? (media.dataset.trackId === track.id ? media.currentTime : 0);
    let retry = 0;

    function attempt(index: number) {
      if (!media || playbackRun.current !== run) return;
      const candidate = candidates[index];
      if (!candidate) {
        setPlaying(false);
        setPlaybackError("This track is unavailable. Choose another track or try the local catalog.");
        return;
      }
      const listener = new AbortController();
      let timeout = 0;
      const clear = () => window.clearTimeout(timeout);
      const stop = () => { clear(); listener.abort(); };
      cancelPlayback.current = stop;
      const recover = () => {
        if (listener.signal.aborted || playbackRun.current !== run) return;
        resumeAt = Math.max(resumeAt, Number.isFinite(media.currentTime) ? media.currentTime : 0);
        stop();
        if ("source" in track && track.source === "audius" && retry < candidates.length) {
          retry++;
          setPlaybackError("Reconnecting…");
          attempt(index + 1);
        } else {
          setPlaying(false);
          setPlaybackError("This track couldn’t play. Try another track or return to the library.");
        }
      };
      const watch = () => {
        clear();
        timeout = window.setTimeout(() => { if (!media.paused || media.readyState < 2) recover(); }, 7500);
      };
      media.addEventListener("error", recover, { signal: listener.signal });
      media.addEventListener("waiting", watch, { signal: listener.signal });
      media.addEventListener("playing", () => { clear(); setPlaybackError(""); }, { signal: listener.signal });
      media.addEventListener("ended", stop, { signal: listener.signal });
      if (media.getAttribute("src") !== candidate || media.error) {
        media.dataset.trackId = track.id;
        media.src = candidate;
      }
      if (resumeAt > 0 || position !== undefined) {
        media.currentTime = resumeAt;
        setTime(resumeAt);
      }
      watch();
      media.play().catch((error: DOMException) => {
        if (listener.signal.aborted || playbackRun.current !== run) return;
        if (error.name === "NotAllowedError") {
          stop();
          setPlaybackError("Press Play to start this track.");
        } else if (error.name !== "AbortError") recover();
      });
    }
    attempt(0);
  }

  function toggleTrack(track: Track) {
    if (loadedId.current === track.id && audio.current && !audio.current.paused) {
      cancelPlayback.current?.();
      audio.current.pause();
      return;
    }
    setQueue((ids) => ids.filter((id) => id !== track.id));
    playTrack(track);
  }

  function playNext() {
    if (!next) return;
    setQueue((ids) => ids.slice(1));
    playTrack(next);
  }

  function playPrevious() {
    if (!previous) return;
    setHistory((ids) => ids.slice(0, -1));
    setQueue((ids) => [current.id, ...ids.filter((id) => id !== current.id && id !== previous.id)]);
    playTrack(previous, undefined, false);
  }

  function enqueue(track: Track) {
    setQueue((ids) => ids.includes(track.id) || track.id === loadedId.current ? ids : [...ids, track.id]);
  }

  function openPlaylist(id: string) {
    setPlaylistId(playlistId === id ? null : id);
    setPlaylistMessage("");
  }

  function playPlaylist() {
    const [first, ...upNext] = playlistTracks;
    if (!first) return;
    setQueue(upNext.map(({ id }) => id));
    playTrack(first, 0);
  }

  async function updatePlaylist(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedPlaylist || savingPlaylist) return;
    const form = event.currentTarget;
    const selected = new Set(new FormData(form).getAll("track"));
    const orderedIds = [
      ...playlistTrackIds.filter((id) => selected.has(id)),
      ...tracks.filter(({ id }) => selected.has(id) && !playlistTrackIds.includes(id)).map(({ id }) => id),
    ];
    const name = String(new FormData(form).get("name") ?? "").trim();
    const entry = {
      id: selectedPlaylist.id, trackIds: orderedIds, title: name || selectedPlaylist.title,
      catalogTracks: catalog.filter(({ id }) => orderedIds.includes(id)),
    };
    setSavingPlaylist(true);
    try {
      await savePlaylist(entry);
      setMemberships((all) => [...all.filter(({ id }) => id !== entry.id), entry]);
      setPlaylistMessage("Playlist saved.");
    } catch {
      setPlaylistMessage("This browser couldn’t save the playlist.");
    } finally {
      setSavingPlaylist(false);
    }
  }

  async function createPlaylist(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = String(new FormData(event.currentTarget).get("name") ?? "").trim();
    if (!title || savingPlaylist) return;
    setSavingPlaylist(true);
    try {
      const entry = { id: crypto.randomUUID(), title, trackIds: [] };
      await savePlaylist(entry);
      setMemberships((all) => [...all, entry]);
      setPlaylistId(entry.id);
      setCreatingPlaylist(false);
      setPlaylistMessage("Playlist created.");
    } catch {
      setPlaylistMessage("This browser couldn’t create the playlist.");
    } finally { setSavingPlaylist(false); }
  }

  async function deletePlaylist(id: string) {
    if (!window.confirm("Delete this playlist? Its tracks will stay in your library.")) return;
    try {
      await removePlaylist(id);
      setMemberships((all) => all.filter((playlist) => playlist.id !== id));
      setPlaylistId(null);
      setPlaylistMessage("Playlist deleted.");
    } catch { setPlaylistMessage("This browser couldn’t delete the playlist."); }
  }

  function startMoment() {
    const media = audio.current;
    if (!media || loadedId.current !== current.id || !Number.isFinite(media.duration)) return;
    setMomentMessage("");
    setDraft({ trackId: current.id, time: media.currentTime });
  }

  async function addMoment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft || savingMoment) return;
    const input = new FormData(event.currentTarget).get("name");
    const moment = {
      ...draft,
      id: crypto.randomUUID(),
      name: String(input ?? "").trim() || `Moment at ${formatTime(draft.time)}`,
    };
    setSavingMoment(true);
    try {
      await saveMoment(moment);
      setMoments((all) => [...all, moment]);
      setDraft((active) => active === draft ? null : active);
      setMomentMessage("Moment saved.");
      saveMomentButton.current?.focus();
    } catch {
      setMomentMessage("This browser couldn’t save the moment.");
    } finally {
      setSavingMoment(false);
    }
  }

  async function deleteMoment(id: string) {
    try {
      await removeMoment(id);
      setMoments((all) => all.filter((moment) => moment.id !== id));
      setMomentMessage("Moment removed.");
      saveMomentButton.current?.focus();
    } catch {
      setMomentMessage("This moment couldn’t be removed.");
    }
  }

  async function addTrack(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) await importTrack(file);
  }

  async function importTrack(file: File) {
    if (!ready || savingFile) return;

    if (file.size > fileLimit) {
      setNotice("Choose an audio file that’s 50 MB or smaller.");
      return;
    }
    const extension = file.name.toLowerCase().match(/\.[^.]+$/)?.[0] ?? "";
    if (!file.type.startsWith("audio/") && !fileTypes.split(",").includes(extension)) {
      setNotice("Choose a supported audio file, such as MP3 or WAV.");
      return;
    }

    setSavingFile(true);
    setNotice("Reading audio file…");
    try {
      const duration = await readAudioDuration(file);
      const title = file.name.replace(/\.[^.]+$/, "").trim() || file.name;
      const track = { id: crypto.randomUUID(), title, duration, file };
      try {
        await saveLocalTrack(track);
        setLocalTracks((all) => [...all, track]);
        setNotice(`${title} was added to your library.`);
      } catch {
        setNotice("This browser couldn’t save the file. Check available storage and try again.");
      }
    } catch {
      setNotice("This file couldn’t be read as audio. Try a different file.");
    } finally {
      setSavingFile(false);
    }
  }

  async function removeTrack(track: LocalTrack) {
    try {
      await removeLocalTrack(track.id);
      if (loadedId.current === track.id && audio.current) {
        cancelPlayback.current?.();
        audio.current.pause();
        audio.current.removeAttribute("src");
        audio.current.load();
        if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
        objectUrl.current = null;
        loadedId.current = null;
        setSelectedId(demo.id);
        setTime(0);
        setDuration(0);
        setPlaying(false);
        setDraft(null);
        setMomentMessage("");
        setPlaybackError("");
      }
      setLocalTracks((all) => all.filter(({ id }) => id !== track.id));
      setHistory((ids) => ids.filter((id) => id !== track.id));
      setQueue((ids) => ids.filter((id) => id !== track.id));
      setMoments((all) => all.filter(({ trackId }) => trackId !== track.id));
      setMemberships((all) => all.map((playlist) => ({
        ...playlist, trackIds: playlist.trackIds.filter((id) => id !== track.id),
      })));
      setNotice(`${track.title} was removed.`);
    } catch {
      setNotice("This track couldn’t be removed. Try again.");
    }
  }

  return (
    <div className="listening-room" id="top" style={{ "--track-tone": tone } as CSSProperties}>
      <CinematicEntrance />
      <div className="scene-background" data-screen={screen} aria-hidden="true">
        <VisualStage analyser={analyser} playing={playing && !muted && volume > 0 && screen === "player"} screen={screen}
          tone={tone} enabled={motionEnabled && !reducedMotion} />
      </div>
      <a href="#main" className="skip-link">Skip to content</a>
      <header className="site-header">
        <div className="wrap header-inner">
          <a className="wordmark" href="#listen"><Disc3 size={28} aria-hidden="true" /> Immersive</a>
          <nav aria-label="Main">
            <a className="nav-link" href="#library">Library</a>
            <a className="btn btn--outline" href="#upload">
              <Plus size={17} /> Add music
            </a>
          </nav>
        </div>
      </header>
      <nav className="feature-rail" aria-label="Music controls">
        <a className="rail-action" href="#player" title={`Now playing: ${current.title}`} aria-current={screen === "player" ? "page" : undefined}>
          <Maximize2 size={18} aria-hidden="true" /><span>Player</span><span className="sr-only"> Open enlarged player</span>
        </a>
        <button className="rail-action" type="button" onClick={() => queueDialog.current?.showModal()} aria-haspopup="dialog">
          <ListMusic size={19} aria-hidden="true" /><span>Queue</span><span className="sr-only"> Open queue</span>
        </button>
        <a className="rail-action" href="#library"><Search size={18} aria-hidden="true" /><span>Search</span></a>
        <a className="rail-action" href="#playlists"><Disc3 size={18} aria-hidden="true" /><span>Playlists</span></a>
        <a className="rail-action" href="#upload" aria-current={screen === "upload" ? "page" : undefined}>
          <Upload size={17} aria-hidden="true" /><span>Upload</span>
        </a>
        <button className="rail-action rail-play" type="button" onClick={() => toggleTrack(current)}
          aria-label={playing ? "Pause in dock" : "Play in dock"}>
          <PlaybackIcon size={19} fill="currentColor" />
        </button>
      </nav>
      <p className="status rail-status" role="status">{playbackError}</p>

      <motion.main className="relative wrap experience-main" id="main" tabIndex={-1} key={screen}
        initial={reducedMotion ? false : { y: 6, opacity: .88 }} animate={{ y: 0, opacity: 1 }}
        transition={{ duration: .22 }}>
        {screen === "player" && <section className="expanded-player" aria-labelledby="track-title" id="player">
          <div className="screen-actions">
            <a className="btn btn--outline" href="#library"><ArrowLeft size={17} /> Back to library</a>
            <button className="btn btn--outline" type="button" disabled={!!reducedMotion}
              onClick={() => setMotionEnabled((enabled) => !enabled)} aria-pressed={motionEnabled && !reducedMotion}>
              Visual motion
            </button>
          </div>
          <div className="track-details">
            <h1 id="track-title" ref={screenHeading} tabIndex={-1}>{current.title}</h1>
            <p className="artist">{current.artist}</p>
            {"source" in current && <a className="track-source" href={current.source === "audius" ? audiusTrackDetails(current.providerId) : current.sourceUrl}>
              {current.source === "audius" ? "Audius track details" : current.attribution}
            </a>}
            <button className="btn btn--primary expanded-play" onClick={() => toggleTrack(current)} aria-label={playing ? "Pause track" : "Play track"}>
              <PlaybackIcon size={17} fill="currentColor" /> {playing ? "Pause" : "Play"}
            </button>
            <section className="moments" aria-labelledby="moments-heading">
              <div className="section-heading">
                <h2 id="moments-heading">Saved moments</h2>
                <button ref={saveMomentButton} className="btn btn--outline" type="button" disabled={!ready || !duration || !!draft}
                  onClick={startMoment}><Bookmark size={16} /> Save moment</button>
              </div>
              {draft && (
                <form className="moment-form" onSubmit={addMoment}>
                  <label htmlFor="moment-name">Moment at {formatTime(draft.time)}</label>
                  <div>
                    <input autoFocus id="moment-name" name="name" type="text" placeholder="Name this moment (optional)" maxLength={80} />
                    <button className="btn btn--primary" disabled={savingMoment}>Save</button>
                    <button className="icon-button" type="button" aria-label="Cancel moment" disabled={savingMoment}
                      onClick={() => { setDraft(null); requestAnimationFrame(() => saveMomentButton.current?.focus()); }}><X size={18} /></button>
                  </div>
                </form>
              )}
              {currentMoments.length > 0 ? (
                <ul className="moment-list">
                  {currentMoments.map((moment) => (
                    <li key={moment.id} className="moment-row">
                      <button className="moment-jump" onClick={() => playTrack(current, moment.time)}
                        aria-label={`Play ${moment.name} at ${formatTime(moment.time)}`}>
                        <span className="timestamp">{formatTime(moment.time)}</span>
                        <span>{moment.name}</span><Play size={16} fill="currentColor" />
                      </button>
                      <button className="icon-button quiet-icon" onClick={() => deleteMoment(moment.id)} aria-label={`Remove ${moment.name}`}>
                        <Trash2 size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : <p className="empty-line">Bookmark a part of the song to find it again.</p>}
              <p className="status" role="status">{momentMessage}</p>
            </section>
          </div>
        </section>}

        {screen === "upload" && <section className="upload-screen" id="upload" aria-labelledby="upload-heading">
          <a className="btn btn--outline" href="#library"><ArrowLeft size={17} /> Back to library</a>
          <div className="glass upload-panel" data-dragging={draggingFile}
            onDragEnter={(event) => {
              if (!event.dataTransfer.types.includes("Files")) return;
              fileDragDepth.current += 1;
              if (fileDragDepth.current === 1) setDraggingFile(true);
            }}
            onDragOver={(event) => event.preventDefault()}
            onDragLeave={() => {
              fileDragDepth.current = Math.max(0, fileDragDepth.current - 1);
              if (fileDragDepth.current === 0) setDraggingFile(false);
            }}
            onDrop={(event) => {
              event.preventDefault();
              fileDragDepth.current = 0;
              setDraggingFile(false);
              const file = event.dataTransfer.files[0];
              if (file) void importTrack(file);
            }}>
            <h1 id="upload-heading" ref={screenHeading} tabIndex={-1}>Add music</h1>
            <div className="upload-drop-zone" role="group" aria-labelledby="upload-drop-title">
              <strong id="upload-drop-title" className="upload-drop-title"><Upload size={18} aria-hidden="true" /> Drop audio here</strong>
              <p>Up to 50 MB. Your tracks stay in this browser.</p>
              <button className="btn btn--primary" type="button" disabled={!ready || savingFile} onClick={() => fileInput.current?.click()}>
                <Plus size={18} /> {savingFile ? "Adding track…" : "Choose audio file"}
              </button>
            </div>
            <p className="status" role="status">{notice}</p>
          </div>
        </section>}

        {screen === "library" && <>
        <section className="library-intro" id="listen">
          <h1>Music in motion.</h1>
          <p>Play a track or bring your own. Open the player to see the music take shape.</p>
          <div className="intro-actions">
            <button className="btn btn--primary" type="button" onClick={() => toggleTrack(demo)}>
              {current.id === demo.id && playing ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}
              {current.id === demo.id && playing ? "Pause demo" : "Play demo"}
            </button>
            <a className="btn btn--outline" href="#library">Explore</a>
          </div>
        </section>
        <section className="track-library glass" id="library" aria-labelledby="library-heading">
          <div className="library-heading">
            <h2 id="library-heading" tabIndex={-1}>Track library</h2>
            <label className="library-search">
              <Search size={17} aria-hidden="true" />
              <input type="search" aria-label="Search tracks" placeholder="Search tracks" value={search} onChange={(event) => setSearch(event.target.value)} />
            </label>
          </div>
          <div className="catalog-discovery">
            <p className="catalog-status">{catalogState === "live" ? "Enter World · Audius and local catalog" :
              catalogState === "saved" ? "Enter World · Saved discovery" :
              catalogState === "loading" ? "Enter World · Loading Audius" : "Enter World · Local catalog"}</p>
            <div className="catalog-filters" aria-label="Music categories">
              {(["All", ...discoveryCategories.filter((entry) => catalog.some((track) => track.categories.includes(entry)))] as const).map((entry) => (
                <button className="btn btn--outline" key={entry} type="button" aria-pressed={entry === category}
                  onClick={() => setCategory(entry)}>{entry}</button>
              ))}
            </div>
          </div>
          {!visibleTracks.length && <p className="empty-line" role="status">No tracks match your search.</p>}
          <ul className="track-list catalog-list">
            {visibleTracks.map((track) => {
              const active = track.id === current.id && playing;
              const Icon = active ? Pause : Play;
              const canQueue = queue.includes(track.id) || track.id === current.id && duration > 0;
              const length = "duration" in track ? track.duration : demoDuration;
              return (
                <li className="track-row" key={track.id} data-playing={active}>
                  <button className="track-button" onClick={() => toggleTrack(track)} aria-pressed={active}>
                    <Artwork art={track.art} className="track-art" />
                    <Icon className="track-hover-icon" size={18} fill="currentColor" />
                    <strong>{track.title}</strong><span className="track-artist">{track.artist}</span>
                    <span className="timestamp">{length ? formatTime(length) : "Demo"}</span>
                  </button>
                  <button className="icon-button quiet-icon" disabled={canQueue} onClick={() => enqueue(track)} aria-label={`Queue ${track.title}`}>
                    <ListMusic size={18} />
                  </button>
                  {"file" in track && (
                    <button className="icon-button quiet-icon" onClick={() => removeTrack(track)} aria-label={`Remove ${track.title}`}>
                      <Trash2 size={16} />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="status" role="status">{notice}</p>
        </section>

        <section className="playlists glass" id="playlists" aria-labelledby="playlists-heading">
          <div className="section-heading">
            <h2 id="playlists-heading" tabIndex={-1}>Playlists</h2>
            <button className="btn btn--outline" onClick={() => setCreatingPlaylist((active) => !active)} aria-expanded={creatingPlaylist}>
              <Plus size={16} /> New playlist
            </button>
          </div>
          {creatingPlaylist && <form className="playlist-name-form" onSubmit={createPlaylist}>
            <label htmlFor="new-playlist">Playlist name</label>
            <input name="name" id="new-playlist" maxLength={70} required />
            <button className="btn btn--primary" disabled={!ready || savingPlaylist}>Create playlist</button>
          </form>}
          <div className="playlist-cards">
            {playlists.map((playlist) => (
              <button className="playlist-card" key={playlist.id} type="button" aria-expanded={playlistId === playlist.id}
                aria-controls="playlist-details" onClick={() => openPlaylist(playlist.id)}>
                <Artwork art={playlist.art} className="playlist-art" />
                <span className="playlist-title relative">{playlist.title}</span>
              </button>
            ))}
          </div>

          <div id="playlist-details" hidden={!selectedPlaylist}>
            {selectedPlaylist && (
              <div className="playlist-details" key={selectedPlaylist.id}>
                <div className="section-heading">
                  <h3>{selectedPlaylist.title}</h3>
                  <button className="btn btn--primary" disabled={!playlistTracks.length} onClick={playPlaylist}><Play size={15} fill="currentColor" /> Play playlist</button>
                </div>
                {playlistTracks.length > 0 ? (
                  <ul className="collection-list">
                    {playlistTracks.map((track) => (
                      <li key={track.id}>
                        <button onClick={() => toggleTrack(track)} aria-label={`${track.id === current.id && playing ? "Pause" : "Play"} ${track.title} from playlist`}>
                          {track.title}{track.id === current.id && playing ? <Pause size={16} /> : <Play size={16} />}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : <p className="empty-line">Add tracks from your library to start this playlist.</p>}
                <details>
                  <summary>Edit tracks</summary>
                  <form className="playlist-form" onSubmit={updatePlaylist} key={playlistTrackIds.join(",")}>
                    <label>Playlist name <input name="name" type="text" maxLength={70} defaultValue={selectedPlaylist.title} /></label>
                    {tracks.map((track) => (
                      <label key={track.id}>
                        <input type="checkbox" name="track" value={track.id} defaultChecked={playlistTrackIds.includes(track.id)} />
                        {track.title}
                      </label>
                    ))}
                    <button className="btn btn--outline" disabled={!ready || savingPlaylist}>Save playlist</button>
                  </form>
                </details>
                {!defaultPlaylists.some(({ id }) => id === selectedPlaylist.id) &&
                  <button className="btn btn--outline" onClick={() => void deletePlaylist(selectedPlaylist.id)}>Delete playlist</button>}
              </div>
            )}
          </div>
          <p className="status" role="status">{playlistMessage}</p>
        </section>
        </>}
      </motion.main>
      <input ref={fileInput} type="file" aria-label="Audio file" accept={`audio/*,${fileTypes}`} hidden onChange={addTrack} />

      {screen === "player" && <section className="player player-controls wrap" aria-label="Audio player">
        <div className="player-shell">
          <div className="player-inner">
            <div className="player-track">
              <Artwork art={current.art} className="player-art" />
              <div><strong>{current.title}</strong>{" "}<span>{current.artist}</span></div>
            </div>
            <div className="dock-transport">
              <button className="icon-button dock-step" onClick={playPrevious} disabled={!previous} aria-label="Previous track in dock"><SkipBack size={19} /></button>
              <button className="icon-button dock-step" onClick={playNext} disabled={!next} aria-label="Next track in dock"><SkipForward size={19} /></button>
            </div>
            <div className="player-progress">
              <span aria-hidden="true">{formatTime(time)}</span>
              <input type="range" min="0" max={duration || 1} step="0.1" value={Math.min(time, duration)} disabled={!duration}
                aria-label="Seek" aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}`}
                onChange={(event) => seek(event.currentTarget.valueAsNumber)} />
              <span aria-hidden="true">{duration ? formatTime(duration) : "—"}</span>
            </div>
            <div className="player-volume">
              <button className="icon-button" onClick={() => setMuted(!muted)} aria-label={muted ? "Unmute" : "Mute"}>
                {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
              <input type="range" min="0" max="1" step="0.05" value={volume} aria-label="Volume"
                onChange={(event) => {
                  const level = event.currentTarget.valueAsNumber;
                  if (audio.current) audio.current.volume = level;
                  setVolume(level);
                  setMuted(false);
                }} />
            </div>
          </div>
        </div>
      </section>}

      {screen === "library" && <>
        <footer className="site-footer wrap">
          <div><strong>Immersive</strong><small>© {new Date().getFullYear()} Immersive</small></div>
          <details><summary>FAQ</summary><p>Imports and playlists stay in this browser. When Audius is unavailable, you can play the local catalog or your own music.</p></details>
          <div><a href={audiusDocs}>Music discovery by Audius</a><a href={audiusHelp}>Audius playback help</a><a href="https://opengoldbergvariations.org/">Open Goldberg Variations · CC0</a></div>
        </footer>
        <Finale enabled={motionEnabled && !reducedMotion} />
      </>}

      <dialog ref={queueDialog} className="queue-dialog" aria-labelledby="queue-title" data-lenis-prevent>
        <div className="section-heading">
          <h2 id="queue-title">Up next</h2>
          <form method="dialog"><button className="icon-button" aria-label="Close queue"><X size={21} /></button></form>
        </div>
        {queuedTracks.length > 0 ? (
          <ul className="collection-list">
            {queuedTracks.map((track) => (
              <li key={track.id}>
                <button onClick={() => { toggleTrack(track); queueDialog.current?.close(); }} aria-label={`Play ${track.title} from queue`}>
                  {track.title}<Play size={16} />
                </button>
                <button className="icon-button quiet-icon" onClick={() => setQueue((ids) => ids.filter((id) => id !== track.id))}
                  aria-label={`Remove ${track.title} from queue`}><X size={17} /></button>
              </li>
            ))}
          </ul>
        ) : <p className="empty-line">Queue is empty. Add a track from your library.</p>}
      </dialog>

      <audio ref={audio} preload="none" muted={muted}
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => { setPlaying(false); playNext(); }}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => {
          const length = event.currentTarget.duration;
          if (Number.isFinite(length)) {
            setDuration(length);
            if (loadedId.current === demo.id) setDemoDuration(length);
          }
        }}
      />
    </div>
  );
}
