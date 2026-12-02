export const CATEGORIES = {
  elromlott: "Elromlott / nem működik",
  rongalas: "Rongálás",
  hianyzik: "Hiányzik / eltűnt",
  egyeb: "Egyéb",
} as const;

export const STATUSES = {
  uj: "Új",
  megtekintve: "Megtekintve",
  folyamatban: "Folyamatban",
  megjavitva: "Megjavítva / elintézve",
  elutasitva: "Elutasítva",
} as const;

/** Ezeket választhatja a karbantartó a kezelésnél (az „Új” és a „Megtekintve” automatikus). */
export const HANDLING_STATUSES = ["folyamatban", "megjavitva", "elutasitva"] as const;
export type HandlingStatus = (typeof HANDLING_STATUSES)[number];
export const isHandlingStatus = (v: unknown): v is HandlingStatus => typeof v === "string" && (HANDLING_STATUSES as readonly string[]).includes(v);

export type Category = keyof typeof CATEGORIES;
export type Status = keyof typeof STATUSES;

export const isCategory = (v: unknown): v is Category => typeof v === "string" && v in CATEGORIES;
export const isStatus = (v: unknown): v is Status => typeof v === "string" && v in STATUSES;

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
/** Ennyi bejelentést tehet egy bejelentő egy óra alatt. */
export const MAX_REPORTS_PER_HOUR = 5;
/** Jóváhagyásra váró (hitelesítetlen) felhasználó óránként ennyit küldhet be. */
export const MAX_UNVERIFIED_REPORTS_PER_HOUR = 2;

export const statusLabel = (v: string): string => (isStatus(v) ? STATUSES[v] : v);
export const categoryLabel = (v: string): string => (isCategory(v) ? CATEGORIES[v] : v);

/** A teremszám / terem jele (pl. „1”, „104”, „A12”, „2/b”): betű, szám, szóköz, pont, per- és kötőjel. */
export const ROOM_NUMBER_MAX = 20;
export const ROOM_NUMBER_RE = /^[\p{L}\p{N}][\p{L}\p{N} ./\-]*$/u;
export const isRoomNumber = (v: string): boolean => v.length >= 1 && v.length <= ROOM_NUMBER_MAX && ROOM_NUMBER_RE.test(v);

/** A teremtípus és a terem száma együtt, pl. „Informatika terem – 104”. */
export const roomLabel = (name: string, number?: string | null): string => (number ? `${name} – ${number}` : name);

/** Bejelentői fiókok állapota: az admin hagyja jóvá a regisztrációt. */
export const PROFILE_STATUSES = {
  pending: "Jóváhagyásra vár",
  approved: "Jóváhagyva",
  rejected: "Elutasítva",
} as const;
export type ProfileStatus = keyof typeof PROFILE_STATUSES;
export const isProfileStatus = (v: unknown): v is ProfileStatus => typeof v === "string" && v in PROFILE_STATUSES;
export const profileStatusLabel = (v: string): string => (isProfileStatus(v) ? PROFILE_STATUSES[v] : v);

export const NAME_MIN = 2;
export const NAME_MAX = 100;
/** Betűk, szóköz, pont, kötőjel, aposztróf: a teljes név ellenőrzéséhez. */
export const NAME_RE = /^[\p{L}][\p{L} .'’-]*$/u;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 72;
/** A név egyedi azonosításhoz: szóközök összevonva, kisbetűsítve. */
export const nameKey = (name: string): string => name.trim().replace(/\s+/g, " ").toLowerCase();

/** Az admin jelszó-resetje ezt az ideiglenes jelszót állítja be; belépés után a felhasználónak újat kell megadnia. */
export const RESET_PASSWORD = "12345678";
/** Felhasználónév: kisbetű, szám, pont, kötőjel, aláhúzás; betűvel vagy számmal kezdődik. */
export const USERNAME_MIN = 3;
export const USERNAME_MAX = 40;
export const USERNAME_RE = /^[a-z0-9][a-z0-9._-]*$/;
