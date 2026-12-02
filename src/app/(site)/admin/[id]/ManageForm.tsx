"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { HANDLING_STATUSES, STATUSES, isHandlingStatus, type HandlingStatus } from "@/lib/constants";
import { updateReport, type FormState } from "../actions";

export default function ManageForm({ id, status, note }: { id: string; status: string; note: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateReport, null);
  const [selected, setSelected] = useState<HandlingStatus | null>(isHandlingStatus(status) ? status : null);

  return (
    <form action={action} className="card">
      <h2>Kezelés</h2>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={selected ?? ""} />
      <fieldset className="field" style={{ border: 0, padding: 0, margin: "0 0 12px" }}>
        <legend style={{ fontWeight: 600, marginBottom: 6 }}>Állapot</legend>
        {HANDLING_STATUSES.map((s) => (
          <label key={s} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 0", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={selected === s}
              onChange={(e) => setSelected(e.target.checked ? s : null)}
              style={{ width: 20, height: 20, flex: "none" }}
            />
            <span>{STATUSES[s]}</span>
          </label>
        ))}
        {!selected && <p className="hint">Jelöld be, hogy hol tart a bejelentés. Amíg nincs kijelölve, nem menthető.</p>}
      </fieldset>
      <div className="field">
        <label htmlFor="admin_note">Megjegyzés <span className="hint">(a bejelentő is látja a követőoldalon)</span></label>
        <textarea id="admin_note" name="admin_note" maxLength={1000} defaultValue={note} />
      </div>
      {state && <div className={`alert ${state.ok ? "success" : "error"}`} role={state.ok ? "status" : "alert"}>{state.message}</div>}
      <button className="btn block" type="submit" disabled={!selected || pending}>{pending ? "Mentés…" : "Mentés"}</button>
      <Link href="/admin" className="btn secondary block" style={{ marginTop: 10, textAlign: "center" }}>← Vissza a listára</Link>
    </form>
  );
}
