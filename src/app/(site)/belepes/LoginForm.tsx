"use client";

import Link from "next/link";
import { useActionState } from "react";
import PasswordInput from "@/components/PasswordInput";
import { loginReporter, type AuthState } from "../auth-actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(loginReporter, null);
  return (
    <form action={action} className="card">
      {state && !state.ok && <div className="alert error" role="alert">{state.message}</div>}
      <div className="field">
        <label htmlFor="name">Név vagy felhasználónév</label>
        <input id="name" name="name" type="text" required autoComplete="username" defaultValue={state?.name ?? ""} />
      </div>
      <div className="field">
        <label htmlFor="password">Jelszó</label>
        <PasswordInput id="password" name="password" required autoComplete="current-password" />
      </div>
      <button className="btn block" type="submit" disabled={pending}>{pending ? "Belépés…" : "Belépés"}</button>
      <p className="hint" style={{ marginTop: 12 }}>Még nincs fiókod? <Link href="/regisztracio">Regisztráció</Link></p>
    </form>
  );
}
