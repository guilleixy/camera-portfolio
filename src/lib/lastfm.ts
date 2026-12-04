import {
  currentListening,
  monthlyTopArtists,
  monthlyTopTrack,
} from "@/lib/music/listening";

/**
 * Music data for the /api/lastfm routes, in the same JSON shape as Last.fm's
 * API so the routes and widgets don't need to know where it comes from.
 *
 * Last.fm's read methods need a Pro subscription since December 2026, so by
 * default this serves procedurally generated listening built from my library
 * (src/lib/music/listening.ts). Set LASTFM_USE_API=true (with
 * LASTFM_USER_NAME and LASTFM_API_KEY) to read the real API again.
 */
const useApi = process.env.LASTFM_USE_API === "true";

const LIMIT_TOP_ARTISTS = 6;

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
  const { track, nowPlaying } = currentListening();
  return {
    recenttracks: {
      track: [
        {
          name: track.title,
          artist: { "#text": track.artist },
          ...(nowPlaying && { "@attr": { nowplaying: "true" } }),
        },
      ],
    },
  };
};

export const getMostPlayedSong = async () => {
  if (useApi) return fetchLastfm("user.gettoptracks", "limit=1&period=1month");
  const { title, artist } = monthlyTopTrack();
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
      artist: monthlyTopArtists(Date.now(), LIMIT_TOP_ARTISTS).map((name) => ({
        name,
      })),
    },
  };
};
