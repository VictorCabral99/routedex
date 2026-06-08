import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase";

/**
 * Firestore layout: users/{uid}/games/{version}
 * Each game document holds the caught national-dex ids for that version.
 */
function gameDoc(uid: string, version: string) {
  if (!db) throw new Error("Firestore not initialized");
  return doc(db, "users", uid, "games", version);
}

export async function loadProgress(
  uid: string,
  version: string
): Promise<number[] | null> {
  if (!db) return null;
  const snap = await getDoc(gameDoc(uid, version));
  if (!snap.exists()) return null;
  const data = snap.data() as { caught?: number[] };
  return Array.isArray(data.caught) ? data.caught : [];
}

export async function saveProgress(
  uid: string,
  version: string,
  ids: number[]
): Promise<void> {
  if (!db) return;
  await setDoc(gameDoc(uid, version), {
    caught: ids,
    updatedAt: Date.now(),
  });
}
