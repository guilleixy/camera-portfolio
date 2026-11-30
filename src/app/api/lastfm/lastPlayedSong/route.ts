import { after } from "next/server";
import { getLastPlayedSong } from "@/lib/lastfm";
import { posthogLogger, SeverityNumber } from "@/lib/posthog-logs";
import { loggerProvider } from "../../../../../instrumentation";

export async function GET() {
  posthogLogger?.emit({
    body: "lastfm_last_played_song_request_received",
    severityNumber: SeverityNumber.INFO,
    attributes: { endpoint: "/api/lastfm/lastPlayedSong" },
  });

  try {
    const lastPlayedSong = await getLastPlayedSong();
    posthogLogger?.emit({
      body: "lastfm_last_played_song_request_succeeded",
      severityNumber: SeverityNumber.INFO,
      attributes: { endpoint: "/api/lastfm/lastPlayedSong" },
    });
    after(async () => {
      await loggerProvider?.forceFlush().catch(() => {});
    });

    return new Response(JSON.stringify(lastPlayedSong), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch {
    posthogLogger?.emit({
      body: "lastfm_last_played_song_request_failed",
      severityNumber: SeverityNumber.ERROR,
      attributes: { endpoint: "/api/lastfm/lastPlayedSong" },
    });
    after(async () => {
      await loggerProvider?.forceFlush().catch(() => {});
    });

    return new Response(JSON.stringify({ error: "Failed to fetch data" }), {
      status: 500,
      headers: {
        "Content-Type": "application/json",
      },
    });
  }
}
