import { useEffect, useState } from "react";
import { DEFAULT_AVATAR, isAvatarId } from "@/lib/avatars";
import type { AvatarId } from "@/lib/avatars";
import { getJson } from "../api";

/** The avatar saved in /api/settings; `isReady` turns true once it is known (or the load failed: default). */
export function useSavedAvatar(): { avatar: AvatarId; isReady: boolean; setAvatar: (id: AvatarId) => void } {
  const [avatar, setAvatar] = useState<AvatarId>(DEFAULT_AVATAR);
  const [isReady, setReady] = useState(false);
  useEffect(() => {
    const ctrl = new AbortController();
    getJson<{ settings: { avatar?: unknown } }>("/api/settings", ctrl.signal)
      .then(({ settings }) => {
        if (isAvatarId(settings.avatar)) setAvatar(settings.avatar);
        setReady(true);
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setReady(true); // no saved choice: the default avatar takes the call
      });
    return () => ctrl.abort();
  }, []);
  return { avatar, isReady, setAvatar };
}
