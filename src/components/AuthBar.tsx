import { useState } from "react";
import type { AuthState } from "../hooks/useAuth";
import type { SyncStatus } from "../hooks/useCaught";

const GoogleIcon = () => (
  <svg viewBox="0 0 48 48" width="16" height="16" aria-hidden>
    <path
      fill="#FFC107"
      d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8a12 12 0 1 1 0-24c3 0 5.8 1.1 7.9 3l5.7-5.7A20 20 0 1 0 24 44c11 0 19.5-8 19.5-20 0-1.3-.1-2.3-.4-3.5z"
    />
    <path
      fill="#FF3D00"
      d="m6.3 14.7 6.6 4.8A12 12 0 0 1 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7A20 20 0 0 0 6.3 14.7z"
    />
    <path
      fill="#4CAF50"
      d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2A12 12 0 0 1 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5A20 20 0 0 0 24 44z"
    />
    <path
      fill="#1976D2"
      d="M43.6 20.5H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C39.9 36 44 30.6 44 24c0-1.3-.1-2.3-.4-3.5z"
    />
  </svg>
);

const statusLabel: Record<SyncStatus, string> = {
  local: "Salvo no dispositivo",
  syncing: "Sincronizando...",
  synced: "Sincronizado",
};

const statusColor: Record<SyncStatus, string> = {
  local: "#94a3b8",
  syncing: "#facc15",
  synced: "#22c55e",
};

interface Props {
  auth: AuthState;
  sync: SyncStatus;
}

export function AuthBar({ auth, sync }: Props) {
  const [open, setOpen] = useState(false);

  if (!auth.enabled) return null;
  if (auth.loading) {
    return <div className="h-9 w-9 animate-pulse rounded-full bg-slate-700" />;
  }

  if (!auth.user) {
    return (
      <button
        onClick={() => auth.signIn().catch(() => {})}
        className="flex items-center gap-2 rounded-lg border border-slate-700 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 transition hover:bg-slate-100"
      >
        <GoogleIcon />
        Entrar com Google
      </button>
    );
  }

  const u = auth.user;
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full border border-slate-700 py-1 pl-1 pr-3 transition hover:bg-slate-800"
      >
        {u.photoURL ? (
          <img
            src={u.photoURL}
            alt=""
            className="h-7 w-7 rounded-full"
            referrerPolicy="no-referrer"
          />
        ) : (
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-500 text-sm font-bold text-white">
            {(u.displayName ?? u.email ?? "?").charAt(0).toUpperCase()}
          </span>
        )}
        <span className="hidden max-w-[120px] truncate text-sm text-slate-200 sm:block">
          {u.displayName ?? u.email}
        </span>
        <span
          className="h-2 w-2 rounded-full"
          style={{ background: statusColor[sync] }}
          title={statusLabel[sync]}
        />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-20 mt-2 w-56 rounded-xl border border-slate-700 bg-slate-800 p-2 shadow-xl">
            <div className="px-2 py-1.5">
              <p className="truncate text-sm font-medium text-slate-100">
                {u.displayName ?? "Treinador"}
              </p>
              <p className="truncate text-xs text-slate-400">{u.email}</p>
            </div>
            <div className="my-1 flex items-center gap-2 px-2 py-1 text-xs">
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: statusColor[sync] }}
              />
              <span className="text-slate-400">{statusLabel[sync]}</span>
            </div>
            <button
              onClick={() => {
                setOpen(false);
                auth.signOut().catch(() => {});
              }}
              className="w-full rounded-lg px-2 py-1.5 text-left text-sm text-slate-200 hover:bg-slate-700"
            >
              Sair
            </button>
          </div>
        </>
      )}
    </div>
  );
}
