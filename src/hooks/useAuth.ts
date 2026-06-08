import { useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as fbSignOut,
  type User,
} from "firebase/auth";
import { auth, firebaseEnabled, googleProvider } from "../firebase";

export interface AuthState {
  enabled: boolean;
  user: User | null;
  loading: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
}

export function useAuth(): AuthState {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(firebaseEnabled);

  useEffect(() => {
    if (!firebaseEnabled || !auth) {
      setLoading(false);
      return;
    }
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
  }, []);

  async function signIn() {
    if (!auth) return;
    await signInWithPopup(auth, googleProvider);
  }

  async function signOut() {
    if (!auth) return;
    await fbSignOut(auth);
  }

  return { enabled: firebaseEnabled, user, loading, signIn, signOut };
}
