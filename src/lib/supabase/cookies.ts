/** A bejelentkezés (munkamenet-süti) élettartama: 1 hét. Aktív használat közben a süti minden frissítéskor újabb 1 hétre hosszabbodik. */
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

export const cookieOptions = {
  maxAge: SESSION_MAX_AGE,
  path: "/",
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
};
