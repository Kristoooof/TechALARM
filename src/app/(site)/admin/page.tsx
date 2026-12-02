import Link from "next/link";
import { redirect } from "next/navigation";
import { getRoles } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { CATEGORIES, STATUSES, categoryLabel, isCategory, isStatus, roomLabel, statusLabel, type Category, type Status } from "@/lib/constants";
import AdminNav from "./AdminNav";

export const dynamic = "force-dynamic";
export const metadata = { title: "Bejelentések – TechALARM Admin" };

type Row = {
  id: string; tracking_code: string; room_name: string; room_number: string | null; device_name: string | null; category: string; status: string;
  description: string; created_at: string; reporter_name: string | null; reporter_username: string | null; reporter_id: string | null; reporter_verified: boolean;
};

const WHAT_ROOM = "_terem";
const WHAT_OTHER = "_egyeb";
/** „Mi romlott el?”: az eszköz a katalógus neve szerint (a leltári szám nélkül), vagy a terem egésze, vagy egyéb (saját megnevezés). */
function whatKey(r: Row, catalog: Map<string, string>): string {
  if (!r.device_name) return WHAT_ROOM;
  const base = r.device_name.replace(/\s*\([^()]*\)\s*$/, "").trim().toLowerCase();
  return catalog.get(base) ?? WHAT_OTHER;
}

export default async function AdminHome({
  searchParams,
}: {
  searchParams: Promise<{ statusz?: string; hitelesites?: string; eszkoz?: string; tipus?: string }>;
}) {
  const roles = await getRoles();
  if (!roles.includes("maintainer")) redirect(roles.length ? "/admin/regisztraciok" : "/admin/login");
  const supabase = await createClient();
  const sp = await searchParams;

  const [{ data: rows }, { data: devices }] = await Promise.all([
    supabase
      .from("reports")
      .select("id, tracking_code, room_name, room_number, device_name, category, status, description, created_at, reporter_name, reporter_username, reporter_id, reporter_verified")
      .order("created_at", { ascending: false })
      .limit(1000),
    supabase.from("devices").select("name"),
  ]);
  const all = (rows ?? []) as Row[];
  const catalog = new Map<string, string>();
  (devices ?? []).forEach((d) => catalog.set(d.name.trim().toLowerCase(), d.name.trim()));
  const whatOf = (r: Row) => whatKey(r, catalog);

  // Aktív szűrők. Alapból az újak látszanak.
  const statusFilter: Status | "mind" = sp.statusz === "mind" ? "mind" : isStatus(sp.statusz) ? sp.statusz : "uj";
  const onlyUnverified = sp.hitelesites === "nincs";
  const typeFilter: Category | null = isCategory(sp.tipus) ? sp.tipus : null;
  const whatLabels = new Map<string, string>();
  all.forEach((r) => {
    const k = whatOf(r);
    if (!whatLabels.has(k)) whatLabels.set(k, k === WHAT_ROOM ? "A terem egésze" : k === WHAT_OTHER ? "Egyéb eszköz" : catalog.get(k.toLowerCase()) ?? k);
  });
  const whatFilter = sp.eszkoz && whatLabels.has(sp.eszkoz) ? sp.eszkoz : null;

  type F = { status: Status | "mind"; unverified: boolean; what: string | null; type: Category | null };
  const current: F = { status: statusFilter, unverified: onlyUnverified, what: whatFilter, type: typeFilter };
  const matches = (r: Row, f: F) =>
    (f.status === "mind" || r.status === f.status) &&
    (!f.unverified || (r.reporter_id !== null && !r.reporter_verified)) &&
    (!f.what || whatOf(r) === f.what) &&
    (!f.type || r.category === f.type);
  // Egy szűrősor darabszámai a többi aktív szűrőt figyelembe veszik.
  const count = (override: Partial<F>) => all.filter((r) => matches(r, { ...current, ...override })).length;
  const reports = all.filter((r) => matches(r, current)).slice(0, 300);

  const href = (override: Partial<F>) => {
    const f = { ...current, ...override };
    const q = new URLSearchParams();
    if (f.status !== "uj") q.set("statusz", f.status);
    if (f.unverified) q.set("hitelesites", "nincs");
    if (f.what) q.set("eszkoz", f.what);
    if (f.type) q.set("tipus", f.type);
    const qs = q.toString();
    return qs ? `/admin?${qs}` : "/admin";
  };

  const fmt = (iso: string) => new Date(iso).toLocaleString("hu-HU", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Budapest" });
  const whatOrder = [...whatLabels.keys()].sort((a, b) => {
    const rank = (k: string) => (k === WHAT_ROOM ? 2 : k === WHAT_OTHER ? 3 : 1);
    return rank(a) - rank(b) || (whatLabels.get(a) ?? "").localeCompare(whatLabels.get(b) ?? "", "hu");
  });

  return (
    <>
      <AdminNav current="bejelentesek" />
      <h1>Bejelentések</h1>

      <div className="tabs" aria-label="Állapot szerint">
        {(Object.keys(STATUSES) as Status[]).map((s) => (
          <Link key={s} href={href({ status: s })} prefetch={false} className={`tab ${statusFilter === s ? "active" : ""}`}>
            {STATUSES[s]} ({count({ status: s })})
          </Link>
        ))}
        <Link href={href({ status: "mind" })} prefetch={false} className={`tab ${statusFilter === "mind" ? "active" : ""}`}>Mind ({count({ status: "mind" })})</Link>
        <Link href={href({ unverified: !onlyUnverified })} prefetch={false} className={`tab ${onlyUnverified ? "active" : ""}`}>Hitelesítetlen bejelentő ({count({ unverified: true })})</Link>
      </div>

      <p className="hint" style={{ margin: "0 0 6px" }}>Mi romlott el?</p>
      <div className="tabs" aria-label="Mi romlott el">
        <Link href={href({ what: null })} prefetch={false} className={`tab ${!whatFilter ? "active" : ""}`}>Mind ({count({ what: null })})</Link>
        {whatOrder.map((k) => {
          const n = count({ what: k });
          if (n === 0 && whatFilter !== k) return null;
          return (
            <Link key={k} href={href({ what: k })} prefetch={false} className={`tab ${whatFilter === k ? "active" : ""}`}>
              {whatLabels.get(k)} ({n})
            </Link>
          );
        })}
      </div>

      <p className="hint" style={{ margin: "0 0 6px" }}>Hogyan romlott el?</p>
      <div className="tabs" aria-label="Hogyan romlott el">
        <Link href={href({ type: null })} prefetch={false} className={`tab ${!typeFilter ? "active" : ""}`}>Mind ({count({ type: null })})</Link>
        {(Object.keys(CATEGORIES) as Category[]).map((c) => (
          <Link key={c} href={href({ type: c })} prefetch={false} className={`tab ${typeFilter === c ? "active" : ""}`}>
            {CATEGORIES[c]} ({count({ type: c })})
          </Link>
        ))}
      </div>

      {reports.length === 0 && <p className="lead">Nincs megjeleníthető bejelentés ezekkel a szűrőkkel.</p>}
      <ul className="list">
        {reports.map((r) => (
          <li key={r.id}>
            <Link href={`/admin/${r.id}`} prefetch={false} className="list-item">
              <div className="row">
                <strong>{roomLabel(r.room_name, r.room_number)}{r.device_name ? ` – ${r.device_name}` : ""}</strong>
                <span className={`badge ${r.status}`}>{statusLabel(r.status)}</span>
              </div>
              {r.reporter_id && !r.reporter_verified && <div><span className="badge unverified">Hitelesítetlen bejelentő</span></div>}
              <div className="meta">
                {categoryLabel(r.category)} · {fmt(r.created_at)} · {r.tracking_code}{r.reporter_name ? ` · ${r.reporter_name}${r.reporter_username ? ` (${r.reporter_username})` : ""}` : ""}
              </div>
              <div>{r.description.length > 120 ? `${r.description.slice(0, 120)}…` : r.description}</div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
