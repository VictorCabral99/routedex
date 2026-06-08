import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { firebaseEnabled } from "../firebase";
import { loadProgress, saveProgress } from "../lib/cloud";

const key = (version: string) => `routedex:caught:${version}:v1`;

function readLocal(version: string): Set<number> {
  const raw = localStorage.getItem(key(version));
  if (!raw) return new Set();
  try {
    return new Set(JSON.parse(raw) as number[]);
  } catch {
    return new Set();
  }
}

export type SyncStatus = "local" | "syncing" | "synced";

/**
 * Tracks which pokemon (by national-dex id) the player has caught for a game
 * version. A pokemon counts as caught everywhere it appears.
 *
 * Persists to localStorage immediately, and when a user id is provided (Google
 * login) mirrors the data to Firestore so progress follows the player across
 * devices. On first login for a version the local progress is migrated up.
 */
export function useCaught(version: string | null, uid: string | null) {
  const [caught, setCaught] = useState<Set<number>>(new Set());
  const [status, setStatus] = useState<SyncStatus>("local");

  // keep latest ids/keys for async cloud writes without re-binding callbacks
  const uidRef = useRef(uid);
  const versionRef = useRef(version);
  uidRef.current = uid;
  versionRef.current = version;

  useEffect(() => {
    if (!version) {
      setCaught(new Set());
      setStatus("local");
      return;
    }

    let cancelled = false;
    const local = readLocal(version);
    setCaught(local);

    if (firebaseEnabled && uid) {
      setStatus("syncing");
      (async () => {
        try {
          const cloud = await loadProgress(uid, version);
          if (cancelled) return;
          if (cloud) {
            // cloud is the source of truth across devices
            const next = new Set(cloud);
            setCaught(next);
            localStorage.setItem(key(version), JSON.stringify(cloud));
          } else if (local.size > 0) {
            // first login for this version: migrate existing local progress up
            await saveProgress(uid, version, [...local]);
          }
          if (!cancelled) setStatus("synced");
        } catch {
          if (!cancelled) setStatus("local");
        }
      })();
    } else {
      setStatus("local");
    }

    return () => {
      cancelled = true;
    };
  }, [version, uid]);

  const persist = useCallback((next: Set<number>) => {
    const v = versionRef.current;
    if (!v) return;
    const ids = [...next];
    localStorage.setItem(key(v), JSON.stringify(ids));
    if (firebaseEnabled && uidRef.current) {
      setStatus("syncing");
      saveProgress(uidRef.current, v, ids)
        .then(() => setStatus("synced"))
        .catch(() => setStatus("local"));
    }
  }, []);

  const toggle = useCallback(
    (id: number) => {
      setCaught((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const setMany = useCallback(
    (ids: number[], value: boolean) => {
      setCaught((prev) => {
        const next = new Set(prev);
        for (const id of ids) {
          if (value) next.add(id);
          else next.delete(id);
        }
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const has = useCallback((id: number) => caught.has(id), [caught]);

  return useMemo(
    () => ({ caught, has, toggle, setMany, status }),
    [caught, has, toggle, setMany, status]
  );
}
