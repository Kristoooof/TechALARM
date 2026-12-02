import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { profileStatusLabel } from "@/lib/constants";
import { createAdminClient } from "@/lib/supabase/admin";
import AdminNav from "../AdminNav";
import { RenameUsernameForm, ResetPasswordForm } from "./UserForms";

export const dynamic = "force-dynamic";
export const metadata = { title: "Felhasználók – TechALARM Admin" };

const FILTERS = {
  osszes: "Mind",
  hitelesitett: "Hitelesített",
  hitelesitetlen: "Hitelesítetlen",
} as const;
type Filter = keyof typeof FILTERS;
const isFilter = (v: unknown): v is Filter => typeof v === "string" && v in FILTERS;

export default async function Users({ searchParams }: { searchParams: Promise<{ szuro?: string; q?: string }> }) {
  const { supabase, user, roles } = await requireRole("approver");
  const sp = await searchParams;
  const filter: Filter = isFilter(sp.szuro) ? sp.szuro : "osszes";
  const q = (sp.q ?? "").trim().slice(0, 60).replace(/[%_,()\\]/g, " ");

  let query = supabase
    .from("profiles")
    .select("id, full_name, username, status, created_at, must_change_password")
    .order("created_at", { ascending: false })
    .limit(300);
  if (filter === "hitelesitett") query = query.eq("status", "approved");
  if (filter === "hitelesitetlen") query = query.in("status", ["pending", "rejected"]);
  if (q) query = query.or(`full_name.ilike.%${q}%,username.ilike.%${q}%`);

  const [{ data: profiles }, { data: all }, { data: staffIds }] = await Promise.all([
    query,
    supabase.from("profiles").select("status"),
    createAdminClient().rpc("staff_user_ids"),
  ]);
  const staff = new Set((staffIds ?? []) as string[]);
  const verified = (all ?? []).filter((p) => p.status === "approved").length;
  const counts: Record<Filter, number> = { osszes: (all ?? []).length, hitelesitett: verified, hitelesitetlen: (all ?? []).length - verified };
  const isOperator = roles.includes("operator");
  const fmt = (iso: string) => new Date(iso).toLocaleString("hu-HU", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Budapest" });
  const href = (f: Filter) => `/admin/felhasznalok?szuro=${f}${q ? `&q=${encodeURIComponent(q)}` : ""}`;

  return (
    <>
      <AdminNav current="felhasznalok" />
      <h1>Felhasználók</h1>
      <p className="lead">
        Hitelesített: az admin jóváhagyta a regisztrációt. Hitelesítetlen: jóváhagyásra vár vagy elutasított. Itt cserélheted a felhasználónevet, és visszaállíthatod a jelszót
        <strong> 12345678</strong>-ra: a felhasználónak a következő belépésnél új jelszót kell megadnia. Munkatársak fiókját csak igazgató / admin kezelheti.
      </p>

      <div className="tabs">
        {(Object.keys(FILTERS) as Filter[]).map((f) => (
          <Link key={f} href={href(f)} className={`tab ${filter === f ? "active" : ""}`}>
            {FILTERS[f]} ({counts[f]})
          </Link>
        ))}
      </div>

      <form method="get" action="/admin/felhasznalok" style={{ display: "flex", gap: 8, margin: "0 0 14px", flexWrap: "wrap" }}>
        <input type="hidden" name="szuro" value={filter} />
        <input type="search" name="q" defaultValue={q} placeholder="Keresés névre vagy felhasználónévre" style={{ flex: "1 1 220px", padding: 8 }} aria-label="Keresés" />
        <button className="btn secondary small" type="submit">Keresés</button>
      </form>

      {(profiles ?? []).length === 0 && <p className="lead">Nincs ilyen felhasználó.</p>}
      <ul className="list">
        {(profiles ?? []).map((p) => {
          const isStaff = staff.has(p.id);
          const manageable = p.id !== user.id && (isOperator || !isStaff);
          const renameable = p.id === user.id ? isOperator || !isStaff : manageable;
          return (
            <li key={p.id} className="list-item" style={{ cursor: "default" }}>
              <div className="row">
                <strong>{p.full_name} <span className="hint">({p.username})</span></strong>
                <span style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {isStaff && <span className="badge">Munkatárs</span>}
                  {p.must_change_password && <span className="badge">Jelszócsere vár</span>}
                  <span className="badge">{p.status === "approved" ? "Hitelesített" : `Hitelesítetlen · ${profileStatusLabel(p.status)}`}</span>
                </span>
              </div>
              <div className="meta">regisztrált: {fmt(p.created_at)}</div>
              {renameable ? (
                <RenameUsernameForm id={p.id} username={p.username} />
              ) : (
                <p className="hint" style={{ marginTop: 10 }}>Munkatárs fiókját csak igazgató / admin kezelheti.</p>
              )}
              {manageable && <ResetPasswordForm id={p.id} name={p.full_name} />}
            </li>
          );
        })}
      </ul>
    </>
  );
}
