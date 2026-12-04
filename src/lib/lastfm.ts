import { MUSIC } from "@/content/music";

/**
 * Music data for the /api/lastfm routes, in the same JSON shape as Last.fm's
 * API so the routes and widgets don't need to know where it comes from.
 *
 * Last.fm's read methods need a Pro subscription since December 2026, so by
 * default this serves the hand-curated data in src/content/music.ts. Set
 * LASTFM_USE_API=true (with LASTFM_USER_NAME and LASTFM_API_KEY) to read the
 * real API again.
 */
const useApi = process.env.LASTFM_USE_API === "true";

const LIMIT_TOP_ARTISTS = 6;
const RECENT_ROTATION_MS = 3 * 60 * 60 * 1000;

const fetchLastfm = async (method: string, params: string) => {
  const response = await fetch(
    `https://ws.audioscrobbler.com/2.0?method=${method}&user=` +
      process.env.LASTFM_USER_NAME +
      "&api_key=" +
      process.env.LASTFM_API_KEY +
      `&format=json&${params}`,
  );
  return response.json();
};

export const getLastPlayedSong = async () => {
  if (useApi) return fetchLastfm("user.getrecenttracks", "limit=1");
  const tracks = MUSIC.recentTracks;
  const track = tracks[Math.floor(Date.now() / RECENT_ROTATION_MS) % tracks.length];
  return {
    recenttracks: {
      track: track ? [{ name: track.title, artist: { "#text": track.artist } }] : [],
    },
  };
};

export const getMostPlayedSong = async () => {
  if (useApi) return fetchLastfm("user.gettoptracks", "limit=1&period=1month");
  const { title, artist } = MUSIC.topTrack;
  return { toptracks: { track: [{ name: title, artist: { name: artist } }] } };
};

export const getTopArtists = async () => {
  if (useApi) {
    return fetchLastfm(
      "user.gettopartists",
      `limit=${LIMIT_TOP_ARTISTS}&period=1month`,
    );
  }
  return {
    topartists: {
      artist: MUSIC.topArtists
        .slice(0, LIMIT_TOP_ARTISTS)
        .map((name) => ({ name })),
    },
  };
};
