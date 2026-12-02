"use client";

import { useActionState } from "react";
import { renameUsername, resetPassword, type StaffState } from "../privacy-actions";

export function RenameUsernameForm({ id, username }: { id: string; username: string }) {
  const [state, action, pending] = useActionState<StaffState, FormData>(renameUsername, null);
  return (
    <form action={action} style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap", alignItems: "center" }}>
      <input type="hidden" name="id" value={id} />
      <label htmlFor={`un-${id}`} className="hint" style={{ margin: 0 }}>Felhasználónév</label>
      <input id={`un-${id}`} name="username" type="text" defaultValue={username} maxLength={40} autoComplete="off" spellCheck={false} style={{ flex: "1 1 180px", padding: 6 }} />
      <button className="btn secondary small" type="submit" disabled={pending}>{pending ? "Mentés…" : "Csere"}</button>
      {state && (
        <div className={`alert ${state.ok ? "success" : "error"}`} role={state.ok ? "status" : "alert"} style={{ flexBasis: "100%", margin: 0 }}>
          {state.message}
        </div>
      )}
    </form>
  );
}

export function ResetPasswordForm({ id, name }: { id: string; name: string }) {
  const [state, action, pending] = useActionState<StaffState, FormData>(resetPassword, null);
  return (
    <form action={action} style={{ marginTop: 8 }}>
      <input type="hidden" name="id" value={id} />
      <button
        className="btn danger small"
        type="submit"
        disabled={pending}
        onClick={(e) => {
          if (!confirm(`Biztosan visszaállítod ${name} jelszavát 12345678-ra? Belépés után új jelszót kell megadnia.`)) e.preventDefault();
        }}
      >
        {pending ? "Visszaállítás…" : "Jelszó visszaállítása (12345678)"}
      </button>
      {state && (
        <div className={`alert ${state.ok ? "success" : "error"}`} role={state.ok ? "status" : "alert"} style={{ marginTop: 8 }}>
          {state.message}
        </div>
      )}
    </form>
  );
}
