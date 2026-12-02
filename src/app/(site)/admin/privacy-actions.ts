"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { NAME_MAX, NAME_MIN, NAME_RE, RESET_PASSWORD, USERNAME_MAX, USERNAME_MIN, USERNAME_RE, nameKey } from "@/lib/constants";
import { createAdminClient } from "@/lib/supabase/admin";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const text = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
};
const uuid = (fd: FormData, k: string) => {
  const v = text(fd, k);
  if (!UUID_RE.test(v)) throw new Error("Érvénytelen azonosító.");
  return v;
};

export type StaffState = { ok: boolean; message: string } | null;

/** Név helyesbítése (GDPR 16. cikk): a profil és a korábbi bejelentések név-pillanatképe is frissül. Jóváhagyó vagy üzemeltető. */
export async function renameProfile(fd: FormData) {
  await requireRole("approver");
  const id = uuid(fd, "id");
  const name = text(fd, "name").replace(/\s+/g, " ");
  if (name.length < NAME_MIN || name.length > NAME_MAX || !NAME_RE.test(name)) {
    throw new Error(`A név ${NAME_MIN}–${NAME_MAX} karakter lehet, csak betűk, szóköz, pont és kötőjel.`);
  }
  const db = createAdminClient();
  const { error } = await db.from("profiles").update({ full_name: name, name_key: nameKey(name) }).eq("id", id);
  if (error) throw new Error(error.message);
  await db.from("reports").update({ reporter_name: name }).eq("reporter_id", id);
  revalidatePath("/admin/regisztraciok");
}

/** A fiók törlése és a bejelentések anonimizálása (közös mag). */
async function eraseCore(id: string): Promise<string | null> {
  const db = createAdminClient();
  await db.from("reports").update({ reporter_id: null, reporter_name: null, reporter_username: null }).eq("reporter_id", id);
  await db.from("data_requests").update({ requester_name: "törölt felhasználó" }).eq("profile_id", id);
  const { error } = await db.from("profiles").delete().eq("id", id);
  if (error) return error.message;
  const { error: authError } = await db.auth.admin.deleteUser(id);
  if (authError) console.error("Az auth felhasználó törlése nem sikerült:", authError.message);
  revalidatePath("/admin/regisztraciok");
  revalidatePath("/admin/felhasznalok");
  revalidatePath("/admin/adatkerelmek");
  return null;
}

/** Fiók törlése és a bejelentések anonimizálása (GDPR 17. cikk). Csak üzemeltető. */
export async function eraseAccount(fd: FormData) {
  await requireRole("operator");
  const message = await eraseCore(uuid(fd, "id"));
  if (message) throw new Error(message);
}

/** Adatkezelési kérelem lezárása a felhasználónak szóló válasszal. Csak üzemeltető. */
export async function handleRequest(fd: FormData) {
  await requireRole("operator");
  const id = uuid(fd, "id");
  const status = text(fd, "status");
  if (status !== "done" && status !== "rejected") throw new Error("Érvénytelen állapot.");
  const response = text(fd, "response").slice(0, 2000);
  if (!response) throw new Error("Írj választ a felhasználónak.");
  const { error } = await createAdminClient()
    .from("data_requests")
    .update({ status, response, handled_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/adatkerelmek");
}

// ---------- Munkatársak ----------

const ROLES = ["operator", "maintainer", "approver"] as const;

/** Szerepkör megadása egy regisztrált felhasználónak a felhasználóneve alapján (tanár, karbantartó, igazgató / admin). Csak üzemeltető. */
export async function assignRole(_prev: StaffState, fd: FormData): Promise<StaffState> {
  const { supabase } = await requireRole("operator");
  const username = text(fd, "username").toLowerCase();
  const role = text(fd, "role");
  if (!username) return { ok: false, message: "Add meg a felhasználónevet." };
  if (!(ROLES as readonly string[]).includes(role)) return { ok: false, message: "Válassz szerepkört." };

  const db = createAdminClient();
  const { data: profile } = await db.from("profiles").select("id, full_name, status").ilike("username", username.replace(/[%_]/g, "")).maybeSingle();
  if (!profile) return { ok: false, message: "Nincs ilyen felhasználónév. Kérd meg a személyt, hogy előbb regisztráljon." };
  if (profile.status === "rejected") return { ok: false, message: "Elutasított regisztrációhoz nem adható szerepkör." };
  if (profile.status === "pending") {
    await db.from("profiles").update({ status: "approved", decided_at: new Date().toISOString() }).eq("id", profile.id);
  }
  const { error } = await supabase.rpc("grant_role", { p_user: profile.id, p_role: role });
  if (error) return { ok: false, message: "A szerepkör megadása nem sikerült." };
  revalidatePath("/admin/munkatarsak");
  revalidatePath("/admin/regisztraciok");
  return { ok: true, message: `${profile.full_name} megkapta a szerepkört. Legközelebb belépve az Admin menüpont jelenik meg neki.` };
}

export async function removeStaffRole(fd: FormData) {
  const { supabase } = await requireRole("operator");
  const user = uuid(fd, "user");
  const role = text(fd, "role");
  if (!(ROLES as readonly string[]).includes(role)) throw new Error("Érvénytelen szerepkör.");
  const { error } = await supabase.rpc("revoke_role", { p_user: user, p_role: role });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/munkatarsak");
}

// ---------- Felhasználók: felhasználónév-csere, jelszó-reset ----------

/** Tanár / karbantartó csak nem munkatárs fiókot kezelhet; munkatárs fiókját csak az igazgató / admin (különben jogot lehetne szerezni a jelszó átállításával). */
async function checkTarget(actorId: string, roles: string[], targetId: string): Promise<string | null> {
  if (roles.includes("operator")) return null;
  const { data } = await createAdminClient().rpc("staff_user_ids");
  const staff = new Set((data ?? []) as string[]);
  if (staff.has(targetId) && targetId !== actorId) return "Munkatárs fiókját csak igazgató / admin kezelheti.";
  return null;
}

async function logAction(actorId: string, action: string, targetId: string | null, detail: string) {
  const db = createAdminClient();
  const { data: actor } = await db.from("profiles").select("full_name").eq("id", actorId).maybeSingle();
  const { error } = await db.from("admin_log").insert({ actor_id: actorId, actor_name: actor?.full_name ?? null, action, target_id: targetId, detail });
  if (error) console.error("Admin napló írása sikertelen:", error.message);
}

/** Felhasználónév cseréje. A korábbi bejelentések felhasználónév-pillanatképe is frissül. */
export async function renameUsername(_prev: StaffState, fd: FormData): Promise<StaffState> {
  const { user, roles } = await requireRole("approver");
  let id: string;
  try {
    id = uuid(fd, "id");
  } catch {
    return { ok: false, message: "Érvénytelen azonosító." };
  }
  const username = text(fd, "username").toLowerCase();
  if (username.length < USERNAME_MIN || username.length > USERNAME_MAX || !USERNAME_RE.test(username)) {
    return { ok: false, message: `A felhasználónév ${USERNAME_MIN}–${USERNAME_MAX} karakter lehet: kisbetű (ékezet nélkül), szám, pont, kötőjel, aláhúzás.` };
  }
  const denied = await checkTarget(user.id, roles, id);
  if (denied) return { ok: false, message: denied };

  const db = createAdminClient();
  const { data: current } = await db.from("profiles").select("username").eq("id", id).maybeSingle();
  if (!current) return { ok: false, message: "A felhasználó nem található." };
  if (current.username.toLowerCase() === username) return { ok: true, message: "A felhasználónév nem változott." };
  const { data: taken } = await db.from("profiles").select("id").ilike("username", username.replace(/[\\%_]/g, "\\$&")).maybeSingle();
  if (taken) return { ok: false, message: "Ez a felhasználónév már foglalt." };

  const { error } = await db.from("profiles").update({ username }).eq("id", id);
  if (error) {
    return { ok: false, message: error.code === "23505" ? "Ez a felhasználónév már foglalt." : "A felhasználónév mentése nem sikerült." };
  }
  await db.from("reports").update({ reporter_username: username }).eq("reporter_id", id);
  await logAction(user.id, "username_change", id, `${current.username} → ${username}`);
  revalidatePath("/admin/felhasznalok");
  return { ok: true, message: `Az új felhasználónév: ${username}. A felhasználó ezzel tud belépni.` };
}

/** A jelszó visszaállítása az ideiglenes jelszóra; a felhasználónak belépés után újat kell megadnia. */
export async function resetPassword(_prev: StaffState, fd: FormData): Promise<StaffState> {
  const { user, roles } = await requireRole("approver");
  let id: string;
  try {
    id = uuid(fd, "id");
  } catch {
    return { ok: false, message: "Érvénytelen azonosító." };
  }
  if (id === user.id) return { ok: false, message: "A saját jelszavadat nem állíthatod vissza itt." };
  const denied = await checkTarget(user.id, roles, id);
  if (denied) return { ok: false, message: denied };

  const db = createAdminClient();
  const { data: profile } = await db.from("profiles").select("full_name, username").eq("id", id).maybeSingle();
  if (!profile) return { ok: false, message: "A felhasználó nem található." };

  const { error } = await db.auth.admin.updateUserById(id, { password: RESET_PASSWORD, app_metadata: { must_change_password: true } });
  if (error) {
    console.error("Jelszó-reset hiba:", error.message);
    return { ok: false, message: "A jelszó visszaállítása nem sikerült." };
  }
  await db.from("profiles").update({ must_change_password: true }).eq("id", id);
  await logAction(user.id, "password_reset", id, profile.username);
  revalidatePath("/admin/felhasznalok");
  return { ok: true, message: `${profile.full_name} jelszava: ${RESET_PASSWORD}. Belépés után új jelszót kell megadnia. Add át neki szóban.` };
}

const ROLE_NAME: Record<string, string> = { operator: "igazgató / admin", maintainer: "karbantartó", approver: "tanár" };

/** A munkatársak nyers szerepkör-sorai (azonosító → szerepkörök). Csak üzemeltetőként hívható. */
async function staffRoleRows(supabase: Awaited<ReturnType<typeof requireRole>>["supabase"]) {
  const { data } = await supabase.rpc("staff_list");
  const map = new Map<string, string[]>();
  ((data ?? []) as { user_id: string; role: string }[]).forEach((r) => map.set(r.user_id, [...(map.get(r.user_id) ?? []), r.role]));
  return map;
}

/** Egy felhasználó szerepkörének beállítása: nincs (diák) / tanár / karbantartó / igazgató és admin. Csak üzemeltető. */
export async function setUserRole(_prev: StaffState, fd: FormData): Promise<StaffState> {
  const { supabase, user } = await requireRole("operator");
  let id: string;
  try {
    id = uuid(fd, "id");
  } catch {
    return { ok: false, message: "Érvénytelen azonosító." };
  }
  const role = text(fd, "role");
  if (role !== "none" && !(ROLES as readonly string[]).includes(role)) return { ok: false, message: "Válassz szerepkört." };
  if (id === user.id) return { ok: false, message: "A saját szerepköredet nem módosíthatod itt, hogy ne zárd ki magad." };

  const db = createAdminClient();
  const { data: profile } = await db.from("profiles").select("full_name, status").eq("id", id).maybeSingle();
  if (!profile) return { ok: false, message: "A felhasználó nem található." };
  if (role !== "none" && profile.status === "rejected") return { ok: false, message: "Elutasított felhasználónak nem adható szerepkör. Előbb hagyd jóvá." };

  const current = (await staffRoleRows(supabase)).get(id) ?? [];
  if (role !== "none" && profile.status === "pending") {
    await db.from("profiles").update({ status: "approved", decided_at: new Date().toISOString() }).eq("id", id);
  }
  if (role !== "none" && !current.includes(role)) {
    const { error } = await supabase.rpc("grant_role", { p_user: id, p_role: role });
    if (error) return { ok: false, message: "A szerepkör megadása nem sikerült." };
  }
  for (const r of current.filter((r) => r !== role)) {
    const { error } = await supabase.rpc("revoke_role", { p_user: id, p_role: r });
    if (error) return { ok: false, message: error.message.includes("utolsó") ? "Az utolsó igazgató / admin szerepkörét nem lehet elvenni." : "A korábbi szerepkör elvétele nem sikerült." };
  }
  await logAction(user.id, "role_change", id, `${current.map((r) => ROLE_NAME[r]).join(", ") || "nincs"} → ${role === "none" ? "nincs" : ROLE_NAME[role]}`);
  revalidatePath("/admin/felhasznalok");
  revalidatePath("/admin/munkatarsak");
  revalidatePath("/admin/regisztraciok");
  return {
    ok: true,
    message: role === "none" ? `${profile.full_name} már nem munkatárs, csak bejelenteni tud.` : `${profile.full_name} szerepköre: ${ROLE_NAME[role]}. Legközelebb belépve látja az Admin menüpontot.`,
  };
}

/** Felhasználó törlése a Felhasználók menüből: a fiók törlődik, a bejelentései névtelenné válnak. Csak üzemeltető. */
export async function deleteUserAccount(_prev: StaffState, fd: FormData): Promise<StaffState> {
  const { supabase, user } = await requireRole("operator");
  let id: string;
  try {
    id = uuid(fd, "id");
  } catch {
    return { ok: false, message: "Érvénytelen azonosító." };
  }
  if (id === user.id) return { ok: false, message: "A saját fiókodat nem törölheted." };
  const rows = await staffRoleRows(supabase);
  if ((rows.get(id) ?? []).includes("operator") && [...rows.values()].filter((r) => r.includes("operator")).length <= 1) {
    return { ok: false, message: "Az utolsó igazgató / admin fiókját nem lehet törölni." };
  }
  const message = await eraseCore(id);
  if (message) return { ok: false, message: "A fiók törlése nem sikerült." };
  await logAction(user.id, "account_delete", null, "felhasználói fiók törlése");
  return { ok: true, message: "A fiók törölve, a bejelentései névtelenné váltak." };
}
