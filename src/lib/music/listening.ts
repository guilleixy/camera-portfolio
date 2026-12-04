import { ARTISTS, TRACKS, type TrackEntry } from "@/content/music";

/**
 * Procedural, deterministic listening activity built from src/content/music.ts.
 *
 * Everything is derived from seeded randomness keyed on the date, so the same
 * moment always gives the same answer (reloading shows the same song) while
 * it drifts coherently over time:
 *  - each month picks the artists in rotation, its top artists and top track;
 *  - each week, one of those artists becomes an obsession and plays more;
 *  - each day has 1-4 listening sessions at plausible hours, and each session
 *    sticks to one or two artists, song after song.
 * Inside a session the current song is "now playing"; otherwise the last song
 * of the latest session is the last played.
 *
 * Days are counted in UTC; session hours are in UTC too (Madrid is +1/+2).
 */

export type Played = { title: string; artist: string };

const DAY_MS = 86_400_000;
const MINUTE_MS = 60_000;

// ---------- seeded randomness ----------

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** mulberry32: small, fast, good enough for picking songs. */
function seeded(key: string): () => number {
  let a = hash(key);
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickWeighted<T>(
  items: T[],
  weight: (item: T) => number,
  rng: () => number,
): T {
  const total = items.reduce((sum, item) => sum + weight(item), 0);
  let r = rng() * total;
  for (const item of items) {
    r -= weight(item);
    if (r <= 0) return item;
  }
  return items[items.length - 1];
}

// ---------- library ----------

/** Recent listening weighs much more than the all-time library. */
const artistWeight = new Map(
  ARTISTS.map((a) => [a.name, (a.recent ?? 0) * 3 + (a.allTime ?? 0) * 0.4]),
);
const trackWeight = (t: TrackEntry) => (t.recent ?? 0) * 3 + (t.allTime ?? 0) * 0.5;

const tracksByArtist = new Map<string, TrackEntry[]>();
for (const track of TRACKS) {
  const list = tracksByArtist.get(track.artist) ?? [];
  list.push(track);
  tracksByArtist.set(track.artist, list);
}
const artistsWithTracks = [...tracksByArtist.keys()];
const weightOf = (artist: string) => artistWeight.get(artist) ?? 40;

/** Rough, stable song length between 2:30 and 4:20. */
const durationMs = (t: TrackEntry) =>
  (150 + (hash(`${t.artist}/${t.title}`) % 110)) * 1000;

const toPlayed = (t: TrackEntry): Played => ({
  title: t.title,
  artist: t.credit ?? t.artist,
});

// ---------- calendar keys ----------

const dayNumber = (ms: number) => Math.floor(ms / DAY_MS);
const monthKey = (ms: number) => new Date(ms).toISOString().slice(0, 7);
/** Day 0 (1970-01-01) was a Thursday; shift so weeks start on Monday. */
const weekKey = (ms: number) => Math.floor((dayNumber(ms) + 3) / 7);

// ---------- month: artists in rotation ----------

type Month = { ranked: { artist: string; plays: number }[] };
const monthCache = new Map<string, Month>();

function month(ms: number): Month {
  const key = monthKey(ms);
  const cached = monthCache.get(key);
  if (cached) return cached;

  const rng = seeded(`month:${key}`);
  const chosen = new Set<string>();
  // A core of artists we have songs for, so playback matches the top list…
  while (chosen.size < 5) {
    chosen.add(pickWeighted(artistsWithTracks, weightOf, rng));
  }
  // …plus a few more from the whole library for variety.
  const everyone = ARTISTS.map((a) => a.name);
  while (chosen.size < 10) chosen.add(pickWeighted(everyone, weightOf, rng));

  const ranked = [...chosen]
    .map((artist) => ({
      artist,
      plays: Math.round(Math.pow(weightOf(artist), 0.7) * (0.5 + rng()) * 3),
    }))
    .sort((a, b) => b.plays - a.plays);

  const result = { ranked };
  monthCache.set(key, result);
  return result;
}

/** Month's artists that we have songs for, with how much they're played. */
function monthArtistWeights(ms: number) {
  return month(ms).ranked.filter((r) => tracksByArtist.has(r.artist));
}

// ---------- week: an obsession ----------

function weekObsession(ms: number): string {
  const rng = seeded(`week:${weekKey(ms)}`);
  return pickWeighted(monthArtistWeights(ms), (r) => r.plays, rng).artist;
}

// ---------- day: sessions and songs ----------

type Song = { track: TrackEntry; start: number; end: number };
type Session = { start: number; end: number; songs: Song[] };

/** Typical listening moments (UTC hours): commute, lunch, afternoon, night. */
const SESSION_SLOTS = [7, 13.5, 17, 20, 22.5];

const dayCache = new Map<number, Session[]>();

function sessionsOn(day: number): Session[] {
  const cached = dayCache.get(day);
  if (cached) return cached;

  const rng = seeded(`day:${day}`);
  const dayStart = day * DAY_MS;
  const weekend = [0, 6].includes(new Date(dayStart).getUTCDay());
  const count = 1 + Math.floor(rng() * 3) + (weekend ? 1 : 0);

  const slots = [...SESSION_SLOTS].sort(() => rng() - 0.5).slice(0, count);
  const sessions = slots
    .sort((a, b) => a - b)
    .map((slot, i) => {
      const start = dayStart + (slot * 60 + (rng() - 0.5) * 90) * MINUTE_MS;
      const length = (25 + rng() * 95) * MINUTE_MS;
      return buildSession(`${day}:${i}`, start, start + length);
    });

  dayCache.set(day, sessions);
  if (dayCache.size > 32) dayCache.delete(dayCache.keys().next().value!);
  return sessions;
}

function buildSession(key: string, start: number, end: number): Session {
  const rng = seeded(`session:${key}`);
  const monthArtists = monthArtistWeights(start);
  const obsession = weekObsession(start);
  // Artists with more songs to draw from make better session anchors.
  const sessionWeight = (r: { artist: string; plays: number }) =>
    r.plays *
    (r.artist === obsession ? 3 : 1) *
    Math.min(tracksByArtist.get(r.artist)!.length, 5);

  // A session sticks to one or two artists…
  const focus = new Set([pickWeighted(monthArtists, sessionWeight, rng).artist]);
  if (rng() < 0.5) {
    focus.add(pickWeighted(monthArtists, sessionWeight, rng).artist);
  }
  const focusTracks = [...focus].flatMap((a) => tracksByArtist.get(a)!);
  const monthTracks = monthArtists.flatMap((r) => tracksByArtist.get(r.artist)!);
  // …but mixes in more of the month when they only have a few songs.
  const focusShare = Math.min(0.7, 0.2 + focusTracks.length * 0.1);

  const songs: Song[] = [];
  let at = start;
  while (at < end) {
    const recent = songs.slice(-4).map((s) => s.track);
    let track: TrackEntry;
    let tries = 0;
    do {
      const r = rng();
      const pool =
        r < focusShare ? focusTracks : r < focusShare + 0.25 ? monthTracks : TRACKS;
      track = pickWeighted(pool, trackWeight, rng);
    } while (recent.includes(track) && ++tries < 10);
    const length = durationMs(track);
    songs.push({ track, start: at, end: at + length });
    at += length;
  }
  return { start, end: at, songs };
}

// ---------- public API ----------

/** What's playing right now, or the last song played (up to a week back). */
export function currentListening(now = Date.now()): {
  track: Played;
  nowPlaying: boolean;
} {
  const today = dayNumber(now);
  for (let day = today; day > today - 7; day--) {
    const sessions = sessionsOn(day).filter((s) => s.start <= now);
    const latest = sessions[sessions.length - 1];
    if (!latest) continue;
    if (now < latest.end) {
      const song = latest.songs.find((s) => now < s.end)!;
      return { track: toPlayed(song.track), nowPlaying: true };
    }
    const last = latest.songs[latest.songs.length - 1];
    return { track: toPlayed(last.track), nowPlaying: false };
  }
  return { track: monthlyTopTrack(now), nowPlaying: false };
}

/** The month's most played song, by one of its top artists. */
export function monthlyTopTrack(now = Date.now()): Played {
  const rng = seeded(`top-track:${monthKey(now)}`);
  const top = monthArtistWeights(now).slice(0, 3);
  const pool = top.flatMap((r) =>
    tracksByArtist.get(r.artist)!.map((track) => ({ track, w: r.plays })),
  );
  const pick = pickWeighted(pool, (p) => p.w * trackWeight(p.track), rng);
  return toPlayed(pick.track);
}

/** The month's most played artists. */
export function monthlyTopArtists(now = Date.now(), limit = 6): string[] {
  return month(now)
    .ranked.slice(0, limit)
    .map((r) => r.artist);
}
