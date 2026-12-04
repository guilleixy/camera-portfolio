/**
 * Hand-curated listening data for the music slides on the camera screen.
 * Last.fm's read API needs a Pro subscription, so src/lib/lastfm.ts serves
 * this instead (unless LASTFM_USE_API=true). Edit freely.
 */

export type Track = { title: string; artist: string };

export type MusicTaste = {
  /** "Last played" rotates through these every few hours. */
  recentTracks: Track[];
  /** Shown as the most played song of the month. */
  topTrack: Track;
  /** Shown as top artists; the first 6 are used. */
  topArtists: string[];
};

export const MUSIC: MusicTaste = {
  recentTracks: [
    { title: "Ferrari", artist: "Cala Vento" },
    { title: "Marcelo Criminal", artist: "las petunias" },
    { title: "El Hombre Planeta", artist: "Alcalá Norte" },
    { title: "La edad que tengo", artist: "La Paloma" },
    { title: "Au Pays du Cocaine", artist: "Geese" },
    { title: "Tierra maldita", artist: "Candelabro" },
    { title: "Joderse La Vida", artist: "Carolina Durante" },
    { title: "Claveles", artist: "Filtro" },
    { title: "thank you i guess", artist: "Forrest Nolan" },
    { title: "Superman", artist: "South Arcade" },
    { title: "Lo que queda por sentir", artist: "Periferia" },
    { title: "BABIECA!", artist: "Guitarricadelafuente" },
    { title: "Buenos días Vietnam", artist: "Mala Gestión" },
    { title: "Tiempos Raros", artist: "La Plazuela" },
    { title: "Heavy Is the Crown", artist: "Linkin Park" },
    { title: "El Entusiasmo", artist: "Biznaga" },
  ],
  topTrack: { title: "Era yo la que apuntaba", artist: "las petunias" },
  topArtists: [
    "Cala Vento",
    "Candelabro",
    "Mala Gestión",
    "La Plazuela",
    "Robe.",
    "Alcalá Norte",
  ],
};
