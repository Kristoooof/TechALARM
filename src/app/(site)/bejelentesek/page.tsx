import Link from "next/link";
import { redirect } from "next/navigation";
import { getReporter } from "@/lib/reporter";
import { createAdminClient } from "@/lib/supabase/admin";
import { categoryLabel, roomLabel, statusLabel } from "@/lib/constants";

export const dynamic = "force-dynamic";
export const metadata = { title: "Bejelentéseim – TechALARM" };

export default async function MyReports() {
  const reporter = await getReporter();
  if (!reporter) redirect("/belepes");
  if (reporter.status === "rejected") redirect("/");

  // Csak a saját bejelentések (a szűrés a bejelentkezett felhasználó azonosítójára történik).
  const { data } = await createAdminClient()
    .from("reports")
    .select("id, tracking_code, room_name, room_number, device_name, category, description, status, admin_note, created_at, updated_at")
    .eq("reporter_id", reporter.id)
    .order("created_at", { ascending: false })
    .limit(200);
  const reports = data ?? [];
  const fmt = (iso: string) => new Date(iso).toLocaleString("hu-HU", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Budapest" });
  const open = reports.filter((r) => r.status !== "megjavitva" && r.status !== "elutasitva").length;

  return (
    <>
      <h1>Bejelentéseim</h1>
      <p className="lead">
        {reports.length === 0
          ? "Még nem küldtél be bejelentést."
          : `${reports.length} bejelentés, ebből ${open} még nincs lezárva.`}
      </p>

      {reports.length === 0 ? (
        <div className="card">
          <p>Ha valami elromlott az iskolában, itt tudsz róla szólni, és később itt látod, hol tart a javítás.</p>
          <Link className="btn block" href="/">Új bejelentés</Link>
        </div>
      ) : (
        <ul className="list">
          {reports.map((r) => (
            <li key={r.id}>
              <Link className="list-item" href={`/nyomon?kod=${encodeURIComponent(r.tracking_code)}`}>
                <div className="row">
                  <strong>{roomLabel(r.room_name, r.room_number)}{r.device_name ? ` – ${r.device_name}` : ""}</strong>
                  <span className={`badge ${r.status}`}>{statusLabel(r.status)}</span>
                </div>
                <div className="meta">{r.tracking_code} · {categoryLabel(r.category)} · beküldve: {fmt(r.created_at)}</div>
                <div>{r.description.length > 140 ? `${r.description.slice(0, 140)}…` : r.description}</div>
                {r.admin_note && (
                  <div className="alert success" style={{ marginTop: 8, marginBottom: 0 }}>
                    <strong>Üzenet a karbantartótól:</strong> {r.admin_note}
                  </div>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
