import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { categoryLabel, roomLabel, statusLabel } from "@/lib/constants";
import { deleteReport } from "../actions";
import ConfirmButton from "../ConfirmButton";
import ManageForm from "./ManageForm";

export const dynamic = "force-dynamic";

export default async function ReportDetail({ params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await requireRole("maintainer");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  // Ha a bejelentés még „Új”, a megnyitás után „Megtekintve” lesz (csak a megnézés, még nem kezdődött el a munka).
  await supabase.from("reports").update({ status: "megtekintve" }).eq("id", id).eq("status", "uj");

  const { data: r } = await supabase.from("reports").select("*").eq("id", id).maybeSingle();
  if (!r) notFound();

  let photoUrl: string | null = null;
  if (r.photo_path) {
    const { data } = await supabase.storage.from("report-photos").createSignedUrl(r.photo_path, 3600);
    photoUrl = data?.signedUrl ?? null;
  }

  const fmt = (iso: string) => new Date(iso).toLocaleString("hu-HU", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Budapest" });

  return (
    <>
      <p><Link href="/admin">← Vissza a listához</Link></p>
      <p className="hint">A bejelentés adatai csak a hibák kezelésére használhatók, fegyelmi vagy felelősségre vonási célra nem (adatkezelési tájékoztató).</p>
      {r.reporter_id && !r.reporter_verified && (
        <div className="alert unverified-note" role="status">
          <strong>Hitelesítetlen felhasználói bejelentés.</strong> A bejelentő regisztrációját az admin még nem hagyta jóvá, a név ellenőrizetlen. Jóváhagyás után a bejelentés automatikusan hitelesítetté válik (Regisztrációk oldal).
        </div>
      )}
      <div className="card">
        <div className="topbar">
          <h1 style={{ margin: 0 }}>{r.tracking_code}</h1>
          <span className={`badge ${r.status}`}>{statusLabel(r.status)}</span>
        </div>
        <dl className="details">
          <dt>Bejelentő</dt><dd>{r.reporter_name ? `${r.reporter_name}${r.reporter_username ? ` (${r.reporter_username})` : ""}` : "Névtelen (regisztráció előtti bejelentés)"}{r.reporter_id && !r.reporter_verified && <> <span className="badge unverified">Hitelesítetlen</span></>}</dd>
          <dt>Terem</dt><dd>{roomLabel(r.room_name, r.room_number)}</dd>
          <dt>Eszköz</dt><dd>{r.device_name ?? "–"}</dd>
          <dt>Típus</dt><dd>{categoryLabel(r.category)}</dd>
          <dt>Leírás</dt><dd style={{ whiteSpace: "pre-wrap" }}>{r.description}</dd>
          <dt>Beküldve</dt><dd>{fmt(r.created_at)}</dd>
          <dt>Frissítve</dt><dd>{fmt(r.updated_at)}</dd>
        </dl>
        {photoUrl && (
          <p>
            <a href={photoUrl} target="_blank" rel="noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="photo" src={photoUrl} alt="A bejelentéshez csatolt fénykép" />
            </a>
          </p>
        )}
      </div>

      <ManageForm id={r.id} status={r.status} note={r.admin_note ?? ""} />

      <form action={deleteReport}>
        <input type="hidden" name="id" value={r.id} />
        <ConfirmButton className="btn danger small" message="Biztosan törlöd ezt a bejelentést? Ez nem vonható vissza.">Bejelentés törlése</ConfirmButton>
      </form>
    </>
  );
}
