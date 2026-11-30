/** Lock screen and media keys: title plus play/pause/stop handlers, as far as the browser supports them. */
export function setMediaSession(title: string, handlers: { play: () => void; pause: () => void; stop: () => void } | null): void {
  if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
  const ms = navigator.mediaSession;
  if (!handlers) {
    (["play", "pause", "stop"] as const).forEach((a) => ms.setActionHandler(a, null));
    return;
  }
  ms.metadata = new MediaMetadata({ title, artist: "KODA", album: "Daily Curiosity" });
  ms.setActionHandler("play", handlers.play);
  ms.setActionHandler("pause", handlers.pause);
  ms.setActionHandler("stop", handlers.stop);
}
