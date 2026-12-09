"use client";

import { useActionState } from "react";
import PasswordInput from "@/components/PasswordInput";
import { setNewPassword, type AuthState } from "../auth-actions";
import { PASSWORD_MIN } from "@/lib/constants";

export default function PasswordForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(setNewPassword, null);
  return (
    <form action={action} className="card">
      {state && !state.ok && <div className="alert error" role="alert">{state.message}</div>}
      <div className="field">
        <label htmlFor="password">Új jelszó</label>
        <PasswordInput id="password" name="password" required minLength={PASSWORD_MIN} autoComplete="new-password" />
        <p className="hint">Legalább {PASSWORD_MIN} karakter.</p>
      </div>
      <div className="field">
        <label htmlFor="password2">Új jelszó még egyszer</label>
        <PasswordInput id="password2" name="password2" required minLength={PASSWORD_MIN} autoComplete="new-password" />
      </div>
      <button className="btn block" type="submit" disabled={pending}>{pending ? "Mentés…" : "Új jelszó mentése"}</button>
    </form>
  );
}
