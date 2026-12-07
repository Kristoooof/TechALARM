import type { FC } from "react";
import { Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { colors, ease, FONT } from "../theme";
import { DeviceImg, type DeviceName } from "../Device";
import { Scene, Words, Wordmark } from "../ui";
import { Sfx } from "../tiktok/common";
import { Chip, CheckSvg, chipW, clamp, center, Cursor, Kicker, prog, SLATE, Tagline, Toast, Typing, usePop, Win } from "./kit";

/* ───────── 1. Nyitás ───────── */
export const BHook: FC = () => {
  const f = useCurrentFrame();
  const flick = f > 20 && f < 60 ? (Math.sin(f * 2.4) > 0.2 ? 1 : 0.25) : f >= 60 ? 0.25 : 1;
  const p3 = prog(f, 112, 132);
  return (
    <Scene duration={180} push={0.035} style={center}>
      <Sfx at={4} file="click_002.ogg" />
      <Sfx at={58} file="drop_001.ogg" />
      <Sfx at={118} file="bong_001.ogg" />
      <div style={{ position: "absolute", left: 1330, top: 560, opacity: 0.9 * flick + 0.1 }}>
        <DeviceImg name="projector" height={250} style={{ filter: "drop-shadow(0 0 40px rgba(239,68,68,0.4))" }} />
      </div>
      <Words text={"Elromlott a projektor."} size={124} weight={800} stagger={5} style={{ position: "absolute", left: 120, top: 330, textAlign: "left" }} align="left" />
      <Words text={"Valaki biztos már szólt."} size={96} weight={600} color={colors.muted} from={56} stagger={4} style={{ position: "absolute", left: 120, top: 520 }} align="left" />
      <div style={{ position: "absolute", left: 120, top: 700, fontFamily: FONT, fontSize: 92, fontWeight: 800, letterSpacing: "-0.035em", color: "#fca5a5", opacity: p3, translate: `0 ${(1 - p3) * 24}px` }}>
        (Senki nem szólt.)
      </div>
    </Scene>
  );
};

/* ───────── 6. Admin: bejelentéskezelés ───────── */
const ROWS: { dev: DeviceName; t: string; room: string; age: string; what: string; how: string }[] = [
  { dev: "projector", t: "Projektor – nincs jel", room: "B-204", age: "2 perce", what: "Projektor", how: "Nincs jel" },
  { dev: "pc", t: "Számítógép – nem kapcsol be", room: "A-110", age: "18 perce", what: "Számítógép", how: "Nem kapcsol be" },
  { dev: "projector", t: "Projektor – zajos", room: "C-012", age: "1 órája", what: "Projektor", how: "Zajos" },
  { dev: "chair", t: "Szék – törött", room: "B-101", age: "3 órája", what: "Szék", how: "Törött" },
];
const ST = ["Új", "Megtekintve", "Folyamatban", "Megjavítva", "Elutasítva"];
const WHAT = ["Mind", "Projektor", "Számítógép", "Asztal", "Szék", "Terem", "Egyéb"];
const HOW = ["Mind", "Nem kapcsol be", "Nincs jel", "Törött", "Zajos", "Egyéb"];
const layout = (labels: string[], x0: number) => {
  let x = x0;
  return labels.map((l) => { const o = { l, x, w: chipW(l) }; x += o.w + 14; return o; });
};
const L1 = layout(ST, 270), L2 = layout(WHAT, 270), L3 = layout(HOW, 270);
const OX = 210, OY = 206; // az ablaktartalom origója a jelenetben
const mid = (o: { x: number; w: number }, y: number) => ({ x: OX + o.x + o.w / 2, y: OY + y + 26 });

export const BAdmin: FC = () => {
  const f = useCurrentFrame();
  const stage = f < 97 ? 0 : f < 117 ? 1 : 2;
  const A = interpolate(f, [168, 182], [1, 0], clamp);
  const B = interpolate(f, [176, 192], [0, 1], clamp);
  const pos = (i: number) => {
    const r = ROWS[i];
    const v = [1, r.dev === "projector" ? 1 : 0, r.how === "Nincs jel" ? 1 : 0];
    const rank = (s: number) => ROWS.slice(0, i).filter((q) => (s === 0 ? true : s === 1 ? q.dev === "projector" : q.how === "Nincs jel")).length;
    const p = [rank(0), rank(1), rank(2)];
    return {
      y: interpolate(f, [95, 105, 115, 125], [p[0], p[1], p[1], p[2]], clamp),
      o: interpolate(f, [95, 105, 115, 125], [v[0], v[1], v[1], v[2]], clamp),
    };
  };
  const viewed = f >= 200;
  const done = f >= 250;
  const saved = f >= 288;
  const cb = (i: number) => ({ y: 105 + i * 70 });
  const path = [
    { f: 0, x: 1500, y: 760 },
    { f: 90, ...mid(L2[1], 116) },
    { f: 112, ...mid(L3[2], 196) },
    { f: 165, x: OX + 700, y: OY + 340 },
    { f: 200, x: OX + 1200, y: OY + 330 },
    { f: 246, x: OX + 1010, y: OY + 211 },
    { f: 284, x: OX + 1160, y: OY + 362 },
    { f: 330, x: OX + 1160, y: OY + 442 },
  ];
  return (
    <Scene duration={360} push={0.015}>
      <Sfx at={97} file="click_003.ogg" />
      <Sfx at={117} file="click_003.ogg" />
      <Sfx at={172} file="click_002.ogg" />
      <Sfx at={250} file="select_008.ogg" />
      <Sfx at={288} file="bong_001.ogg" volume={0.3} />
      <Kicker>Admin · Bejelentések kezelése</Kicker>
      <Win url="tech-alarm.vercel.app/admin" start={4}>
        <div style={{ opacity: A, position: "absolute", inset: 0, display: A === 0 ? "none" : "block" }}>
          {([["Állapot", L1, 36, (l: string) => l === "Új"], ["Mi romlott el", L2, 116, (l: string) => (stage === 0 ? l === "Mind" : l === "Projektor")], ["Hogyan romlott el", L3, 196, (l: string) => (stage < 2 ? l === "Mind" : l === "Nincs jel")]] as const).map(([name, L, y, isOn], ri) => (
            <div key={name}>
              <div style={{ position: "absolute", left: 40, top: y + 12, fontSize: 24, fontWeight: 800, color: "#334155", opacity: prog(f, 10 + ri * 14, 26 + ri * 14) }}>{name}</div>
              {L.map((o, i) => (
                <Chip key={o.l} label={o.l} x={o.x} y={y} on={isOn(o.l)} delay={14 + ri * 14 + i * 3} tone={ri === 0 ? "amber" : "blue"} />
              ))}
            </div>
          ))}
          {ROWS.map((r, i) => {
            const q = pos(i);
            const enter = prog(f, 70 + i * 6, 86 + i * 6);
            return (
              <div key={r.t} style={{ position: "absolute", left: 40, right: 40, top: 290 + q.y * 104, height: 92, borderRadius: 20, background: "#fff", border: "2px solid #e2e8f0", display: "flex", alignItems: "center", gap: 24, padding: "0 28px", opacity: q.o * enter, boxShadow: "0 6px 16px rgba(15,23,42,0.06)" }}>
                <DeviceImg name={r.dev} height={58} />
                <div style={{ flex: 1, fontSize: 32, fontWeight: 800 }}>{r.t}</div>
                <div style={{ fontSize: 24, color: "#64748b", fontWeight: 600 }}>{r.room} · {r.age}</div>
                <div style={{ padding: "8px 22px", borderRadius: 22, background: colors.blue, color: "#fff", fontWeight: 800, fontSize: 24 }}>Új</div>
              </div>
            );
          })}
        </div>
        <div style={{ opacity: B, position: "absolute", inset: 0, display: B === 0 ? "none" : "block" }}>
          <div style={{ position: "absolute", left: 60, top: 40, fontSize: 52, fontWeight: 800, letterSpacing: "-0.03em" }}>Projektor – nincs jel</div>
          <div style={{ position: "absolute", left: 60, top: 112, fontSize: 26, color: "#64748b", fontWeight: 600 }}>B-204 · bejelentette: kovacs.sandor · 2 perce</div>
          <div style={{ position: "absolute", left: 60, top: 170, width: 780, padding: "26px 30px", borderRadius: 22, background: "#fff", border: "2px solid #e2e8f0", fontSize: 30, lineHeight: 1.35 }}>
            A projektor bekapcsol, de a kép nem jelenik meg a vásznon.
          </div>
          <div style={{ position: "absolute", left: 60, top: 330, padding: "12px 28px", borderRadius: 26, fontSize: 28, fontWeight: 800, background: done ? "#16a34a" : viewed ? "#7c3aed" : colors.blue, color: "#fff" }}>
            {done ? "Megjavítva" : viewed ? "Megtekintve" : "Új"}
          </div>
          <div style={{ position: "absolute", left: 60, top: 410, width: 780, fontSize: 24, color: "#64748b", lineHeight: 1.4, opacity: prog(f, 200, 215) }}>
            Megnyitottad, de nem nyúltál hozzá? Automatikusan <b>Megtekintve</b> lesz – nem marad „Új”.
          </div>
          <div style={{ position: "absolute", left: 940, top: 30, width: 500, height: 330, borderRadius: 24, background: "#fff", border: "2px solid #e2e8f0", padding: "22px 26px" }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: "#334155" }}>Állapot módosítása</div>
            {["Folyamatban", "Megjavítva", "Elutasítva"].map((l, i) => {
              const on = l === "Megjavítva" && done;
              return (
                <div key={l} style={{ position: "absolute", left: 26, top: cb(i).y - 30, display: "flex", alignItems: "center", gap: 18, fontSize: 30, fontWeight: 700 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, border: `3px solid ${on ? "#16a34a" : "#94a3b8"}`, background: on ? "#16a34a" : "#fff", display: "flex", alignItems: "center", justifyContent: "center", scale: on ? String(1 + 0.12 * Math.sin(Math.min(1, (f - 250) / 8) * Math.PI)) : "1" }}>
                    {on && <CheckSvg size={26} />}
                  </div>
                  {l}
                </div>
              );
            })}
          </div>
          <div style={{ position: "absolute", left: 940, top: 332, width: 500, height: 64, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 800, background: done ? colors.blue : "#cbd5e1", color: done ? "#fff" : "#64748b", boxShadow: done ? "0 10px 24px rgba(37,99,235,0.4)" : "none" }}>
            {done ? "Mentés" : "Mentés – előbb válassz állapotot"}
          </div>
          <div style={{ position: "absolute", left: 940, top: 412, width: 500, height: 56, borderRadius: 16, border: "3px solid #94a3b8", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, fontWeight: 800, color: "#475569", background: f > 326 ? "#e2e8f0" : "#fff" }}>
            ← Vissza a listára
          </div>
          <Toast at={288} text="Mentve – megjavítva" x={940} y={494} />
        </div>
      </Win>
      <Cursor path={path} clicks={[97, 117, 172, 250, 288]} />
      <Tagline from={30}>{saved ? "Nincs mentés választás nélkül. Van visszajelzés." : f > 175 ? "Állapot: egy kattintás. Mentés csak kijelölés után." : "Szűrő: mi romlott el, és hogyan."}</Tagline>
    </Scene>
  );
};

/* ───────── 7. Felhasználók ───────── */
const USERS = [
  { n: "kovacs.sandor", v: false }, { n: "nagy.eszter", v: true }, { n: "toth.mate", v: false }, { n: "szabo.reka", v: true }, { n: "varga.bence", v: true },
];
export const BUsers: FC = () => {
  const f = useCurrentFrame();
  const tab = f < 44 ? 0 : 2;
  const shown = USERS.filter((u) => (tab === 0 ? true : !u.v));
  const nameText = "kovacs.sandor2";
  const sel = f >= 70;
  const role = f >= 214 ? 2 : 0;
  const overlay = prog(f, 244, 262);
  const path = [
    { f: 4, x: 1500, y: 800 },
    { f: 38, x: OX + 455, y: OY + 62 },
    { f: 66, x: OX + 300, y: OY + 214 },
    { f: 150, x: OX + 1360, y: OY + 270 },
    { f: 190, x: OX + 1120, y: OY + 392 },
    { f: 210, x: OX + 1215, y: OY + 482 },
    { f: 236, x: OX + 1020, y: OY + 590 },
  ];
  const tabs = [["Mind", 5], ["Hitelesített", 3], ["Hitelesítetlen", 2]] as const;
  let tx = 40;
  return (
    <Scene duration={300} push={0.015}>
      <Sfx at={44} file="click_003.ogg" />
      <Sfx at={70} file="click_002.ogg" />
      <Sfx at={154} file="select_008.ogg" />
      <Sfx at={194} file="select_008.ogg" />
      <Sfx at={214} file="click_003.ogg" />
      <Sfx at={248} file="impactSoft_medium_001.ogg" volume={0.4} />
      <Kicker>Admin · Felhasználók</Kicker>
      <Win url="tech-alarm.vercel.app/admin/felhasznalok" start={4}>
        <div style={{ position: "absolute", inset: 0, opacity: 1 - overlay * 0.85 }}>
          {tabs.map(([l, c], i) => {
            const on = i === tab;
            const w = chipW(l) + 40;
            const x = tx; tx += w + 14;
            return (
              <div key={l} style={{ position: "absolute", left: x, top: 36, width: w, height: 56, borderRadius: 28, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontSize: 25, fontWeight: 800, background: on ? colors.blue : "#fff", color: on ? "#fff" : "#475569", border: `2px solid ${on ? colors.blue : "#cbd5e1"}`, opacity: prog(f, 8 + i * 4, 22 + i * 4) }}>
                {l}<span style={{ opacity: 0.75 }}>{c}</span>
              </div>
            );
          })}
          {USERS.map((u) => {
            const idx = shown.indexOf(u);
            const vis = idx >= 0;
            const y = 124 + (vis ? idx : 0) * 100;
            const isSel = sel && u.n === "kovacs.sandor";
            return (
              <div key={u.n} style={{ position: "absolute", left: 40, top: y, width: 640, height: 86, borderRadius: 18, background: isSel ? "#eff6ff" : "#fff", border: `2px solid ${isSel ? colors.blue : "#e2e8f0"}`, display: "flex", alignItems: "center", gap: 18, padding: "0 22px", opacity: vis ? prog(f, 14, 30) : 0, translate: vis ? "0 0" : "0 10px" }}>
                <div style={{ width: 50, height: 50, borderRadius: 25, background: colors.navy, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 24 }}>{u.n[0].toUpperCase()}</div>
                <div style={{ flex: 1, fontSize: 30, fontWeight: 800 }}>{u.n}</div>
                <div style={{ padding: "6px 16px", borderRadius: 18, fontSize: 21, fontWeight: 800, background: u.v ? "#dcfce7" : "#fef3c7", color: u.v ? "#166534" : "#92400e" }}>{u.v ? "hitelesített" : "hitelesítetlen"}</div>
              </div>
            );
          })}
          <div style={{ position: "absolute", left: 740, top: 36, width: 720, height: 650, borderRadius: 24, background: "#fff", border: "2px solid #e2e8f0", opacity: prog(f, 66, 84), padding: "26px 32px" }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#64748b", letterSpacing: "0.06em" }}>FELHASZNÁLÓNÉV</div>
            <div style={{ marginTop: 10, height: 64, borderRadius: 14, border: `3px solid ${colors.blue}`, display: "flex", alignItems: "center", padding: "0 20px", fontSize: 32, fontWeight: 700 }}>
              {f < 80 ? "kovacs.sandor" : <Typing text={nameText} start={88} cps={12} />}
            </div>
            <Toast at={152} text="Átnevezve" x={430} y={96} w={260} />
            <div style={{ marginTop: 30, height: 70, borderRadius: 16, background: "#f1f5f9", border: "3px dashed #94a3b8", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 800, color: "#334155" }}>
              Jelszó visszaállítása → 12345678
            </div>
            <Toast at={192} text="Jelszó visszaállítva" x={380} y={206} w={310} />
            <div style={{ marginTop: 30, fontSize: 22, fontWeight: 800, color: "#64748b", letterSpacing: "0.06em" }}>SZEREPKÖR</div>
            <div style={{ position: "relative", height: 60, marginTop: 10 }}>
              {["admin", "tanár", "karbantartó"].map((l, i) => {
                const x = [0, 150, 310][i];
                const on = i === role;
                return <div key={l} style={{ position: "absolute", left: x, top: 0, width: chipW(l) + 10, height: 52, borderRadius: 26, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 25, fontWeight: 800, background: on ? colors.blue : "#fff", color: on ? "#fff" : "#475569", border: `2px solid ${on ? colors.blue : "#cbd5e1"}` }}>{l}</div>;
              })}
            </div>
            <div style={{ position: "absolute", left: 32, bottom: 26, padding: "14px 30px", borderRadius: 16, border: "3px solid #ef4444", color: "#b91c1c", fontSize: 26, fontWeight: 800 }}>Fiók törlése</div>
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0, ...center, opacity: overlay, background: "rgba(15,23,42,0.5)" }}>
          <div style={{ width: 760, padding: "44px 50px", borderRadius: 28, background: "#fff", scale: String(0.94 + 0.06 * overlay), boxShadow: "0 30px 80px rgba(0,0,0,0.4)" }}>
            <div style={{ fontSize: 50, fontWeight: 800, letterSpacing: "-0.03em" }}>Új jelszó beállítása</div>
            <div style={{ marginTop: 14, fontSize: 28, lineHeight: 1.4, color: "#475569" }}>Az adminisztrátor visszaállította a jelszavad. Belépés után válassz újat, különben nem mész tovább.</div>
            <div style={{ marginTop: 26, height: 62, borderRadius: 14, border: `3px solid ${colors.blue}`, padding: "0 20px", display: "flex", alignItems: "center", fontSize: 30, letterSpacing: "0.3em" }}>••••••••••••</div>
          </div>
        </div>
      </Win>
      <Cursor path={path} clicks={[44, 70, 154, 194, 214]} />
      <Tagline from={20}>{f < 240 ? "Szűrés, átnevezés, jelszó-reset, szerepkör, törlés." : "Reset után a belépés új jelszót kér."}</Tagline>
    </Scene>
  );
};

/* ───────── 8. Adatvédelem ───────── */
const SHIELD = (
  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z" /><path d="M8.5 12l2.5 2.5L16 9.5" /></svg>
);
const CARDS = [
  ["Nincs névtelen jelentés", "A bejelentő felhasználónévvel azonosítható – visszaélés esetén letiltható."],
  ["Fiók törlése", "Törléskor a személyes adatok törlődnek, a bejelentések névtelenül, statisztikának maradnak."],
  ["Admin napló", "Ki mit csinált: átnevezés, reset, szerepkör. A napló egy év után automatikusan törlődik."],
  ["Automatikus kitakarítás", "Az adatmegőrzési határidőt egy ütemezett feladat érvényesíti – nem emberi emlékezet."],
];
export const BPrivacy: FC = () => (
  <Scene duration={360} push={0.015}>
    <Kicker>Adatvédelem · GDPR-barát</Kicker>
    <div style={{ position: "absolute", left: 110, top: 150, width: 1700, display: "flex", flexWrap: "wrap", gap: 40 }}>
      {CARDS.map(([t, s], i) => <PCard key={t} t={t} s={s} at={20 + i * 70} />)}
    </div>
    <Tagline from={290}>Az adatot, amit nem tárolunk, nem lehet kiszivárogtatni.</Tagline>
  </Scene>
);
const PCard: FC<{ t: string; s: string; at: number }> = ({ t, s, at }) => {
  const p = usePop(at, 14, 150);
  return (
    <div style={{ width: 830, height: 340, borderRadius: 34, background: "rgba(255,255,255,0.07)", border: "2px solid rgba(147,197,253,0.3)", padding: "40px 46px", opacity: p, translate: `0 ${(1 - p) * 70}px`, scale: String(0.94 + 0.06 * p), fontFamily: FONT, color: colors.text, backdropFilter: "blur(6px)" }}>
      <Sfx at={at} file="impactSoft_medium_001.ogg" volume={0.3} />
      {SHIELD}
      <div style={{ marginTop: 18, fontSize: 56, fontWeight: 800, letterSpacing: "-0.03em" }}>{t}</div>
      <div style={{ marginTop: 12, fontSize: 31, lineHeight: 1.35, color: colors.ice, opacity: 0.85 }}>{s}</div>
    </div>
  );
};

/* ───────── 9. Mi készült eddig ───────── */
const MADE = [
  ["Weboldal + admin felület", "bejelentés, követés, kezelés"],
  ["Arculat", "logó, színek, szójel"],
  ["Plakát + roll-up", "A4, 16:9, QR-kóddal"],
  ["Promó videó", "bemutató, motion graphics"],
  ["TikTok videoscript", "hook, humor, CTA"],
  ["Szoftver-összefoglaló", "mi ez és hogyan működik"],
  ["Adatvédelmi anyagok", "tájékoztató, nyilvántartás"],
  ["Piackutatás", "van-e igény, kik a versenytársak"],
  ["Infografika-poszter", "„Mi készült eddig?”"],
];
export const BMade: FC = () => {
  const f = useCurrentFrame();
  const n = MADE.filter((_, i) => f >= 40 + i * 38 + 14).length;
  return (
    <Scene duration={450} push={0.012}>
      <Kicker>Mi készült eddig?</Kicker>
      <div style={{ position: "absolute", right: 110, top: 44, fontFamily: FONT, fontWeight: 800, fontSize: 84, letterSpacing: "-0.04em", color: colors.text }}>
        <span style={{ color: colors.sky }}>{n}</span> / {MADE.length}
      </div>
      <div style={{ position: "absolute", left: 110, top: 190, width: 1700, display: "flex", flexWrap: "wrap", gap: 30 }}>
        {MADE.map(([t, s], i) => <MadeCard key={t} t={t} s={s} at={40 + i * 38} />)}
      </div>
      <Tagline from={380}>Kilenc dolog. Egyik sem a projektor.</Tagline>
    </Scene>
  );
};
const MadeCard: FC<{ t: string; s: string; at: number }> = ({ t, s, at }) => {
  const p = usePop(at, 14, 170);
  const tick = usePop(at + 12, 10, 200);
  return (
    <div style={{ width: 546, height: 214, borderRadius: 28, background: "#fff", color: SLATE, padding: "30px 34px", opacity: p, translate: `0 ${(1 - p) * 50}px`, fontFamily: FONT, position: "relative", boxShadow: "0 24px 60px rgba(2,8,30,0.4)" }}>
      <Sfx at={at + 12} file="select_008.ogg" volume={0.25} />
      <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: "-0.03em", width: 400 }}>{t}</div>
      <div style={{ marginTop: 10, fontSize: 26, color: "#64748b", fontWeight: 600, width: 420 }}>{s}</div>
      <div style={{ position: "absolute", right: 28, top: 28, width: 68, height: 68, borderRadius: 34, background: "#16a34a", display: "flex", alignItems: "center", justifyContent: "center", scale: String(tick), boxShadow: "0 10px 24px rgba(22,163,74,0.5)" }}>
        <CheckSvg size={40} />
      </div>
    </div>
  );
};

/* ───────── 10. Technika ───────── */
export const BStack: FC = () => {
  const stack = ["Next.js 15", "TypeScript", "Supabase", "Vercel", "Remotion"];
  let x = 0;
  const facts = [["Mobilra szabva", "telefonról, pár érintéssel – és kész a bejelentés"], ["Magyarul", "az egész felület, a hibaüzenetekkel együtt"], ["Kóddal követhető", "TA-XXXX-XXXX, mint a csomagkövetés"]];
  return (
    <Scene duration={300} push={0.012}>
      <Kicker>A motorháztető alatt</Kicker>
      <div style={{ position: "absolute", left: 110, top: 170, height: 80, width: 1700 }}>
        {stack.map((s, i) => {
          const w = s.length * 21 + 70;
          const left = x; x += w + 20;
          const p = prog(useCurrentFrame(), 14 + i * 8, 30 + i * 8);
          return <div key={s} style={{ position: "absolute", left, top: 0, width: w, height: 76, borderRadius: 38, background: "rgba(37,99,235,0.35)", border: "2px solid rgba(147,197,253,0.5)", color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 36, display: "flex", alignItems: "center", justifyContent: "center", opacity: p, translate: `0 ${(1 - p) * 24}px` }}>{s}</div>;
        })}
      </div>
      <div style={{ position: "absolute", left: 110, top: 330, right: 110, display: "flex", flexDirection: "column", gap: 34 }}>
        {facts.map(([t, s], i) => {
          const p = prog(useCurrentFrame(), 70 + i * 40, 92 + i * 40);
          return (
            <div key={t} style={{ opacity: p, translate: `${(1 - p) * -60}px 0`, fontFamily: FONT }}>
              <div style={{ fontSize: 92, fontWeight: 800, letterSpacing: "-0.04em", color: colors.text }}>{t}</div>
              <div style={{ fontSize: 34, color: colors.muted, fontWeight: 600, marginTop: 2 }}>{s}</div>
            </div>
          );
        })}
      </div>
      <Tagline from={230} color={colors.sky}>Egyszerű. Gyors. Nem romlik el (rendszeresen).</Tagline>
    </Scene>
  );
};

/* ───────── 11. Két Kovács Sándor ───────── */
export const BNames: FC = () => {
  const f = useCurrentFrame();
  const a = usePop(20), b = usePop(80), m = prog(f, 150, 175);
  const card = (name: string, user: string, p: number, tint: string) => (
    <div style={{ width: 640, padding: "44px 48px", borderRadius: 34, background: "#fff", color: SLATE, fontFamily: FONT, opacity: p, translate: `0 ${(1 - p) * 60}px`, boxShadow: "0 30px 80px rgba(2,8,30,0.5)" }}>
      <div style={{ width: 92, height: 92, borderRadius: 46, background: tint, color: "#fff", fontSize: 44, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>KS</div>
      <div style={{ marginTop: 22, fontSize: 60, fontWeight: 800, letterSpacing: "-0.035em" }}>{name}</div>
      <div style={{ marginTop: 8, fontSize: 38, fontWeight: 700, color: colors.blue }}>{user}</div>
    </div>
  );
  return (
    <Scene duration={240} push={0.015} style={center}>
      <Sfx at={20} file="click_002.ogg" />
      <Sfx at={80} file="click_003.ogg" />
      <Sfx at={158} file="bong_001.ogg" />
      <Kicker>Egyedi felhasználónév</Kicker>
      <div style={{ display: "flex", gap: 70, marginTop: -60 }}>
        {card("Kovács Sándor", "kovacs.sandor", a, colors.navy)}
        {card("Kovács Sándor", "kovacs.sandor2", b, "#0f766e")}
      </div>
      <div style={{ position: "absolute", bottom: 70, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontSize: 56, fontWeight: 800, letterSpacing: "-0.03em", opacity: m, translate: `0 ${(1 - m) * 20}px` }}>
        Két Kovács Sándor? <span style={{ color: colors.sky }}>Az egyiknek 2-es lesz a vége.</span>
      </div>
    </Scene>
  );
};

/* ───────── 12. Megjavult ───────── */
export const BFixed: FC = () => {
  const f = useCurrentFrame();
  const on = f >= 40;
  const glow = on ? prog(f, 40, 60) : 0;
  const pieces = Array.from({ length: 70 }, (_, i) => {
    const r1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, r2 = Math.abs(Math.sin(i * 78.233) * 12345.678) % 1;
    const t = Math.max(0, f - 44 - r2 * 10);
    const ang = -Math.PI / 2 + (r1 - 0.5) * 2.4;
    const v = 14 + r2 * 16;
    return { x: 960 + Math.cos(ang) * v * t, y: 470 + Math.sin(ang) * v * t + 0.9 * t * t, c: ["#fde047", "#60a5fa", "#22c55e", "#f472b6", "#fff"][i % 5], r: t * (r1 - 0.5) * 30, o: t > 0 ? Math.max(0, 1 - t / 70) : 0 };
  });
  const line = prog(f, 90, 112);
  return (
    <Scene duration={240} push={0.02} style={center}>
      <Sfx at={40} file="impactBell_heavy_000.ogg" volume={0.5} />
      <Kicker>Státusz: megjavítva</Kicker>
      <div style={{ position: "absolute", left: 960 - 210, top: 250, width: 420, height: 420, borderRadius: 210, background: `radial-gradient(circle, rgba(250,204,21,${0.55 * glow}), transparent 65%)` }} />
      <div style={{ position: "absolute", left: 960 - 160, top: 300, filter: `brightness(${on ? 1.15 : 0.45}) drop-shadow(0 0 ${60 * glow}px rgba(250,204,21,0.7))` }}>
        <DeviceImg name="projector" height={320} />
      </div>
      {pieces.map((p, i) => <div key={i} style={{ position: "absolute", left: p.x, top: p.y, width: 16, height: 26, background: p.c, opacity: p.o, rotate: `${p.r}deg`, borderRadius: 4 }} />)}
      <div style={{ position: "absolute", bottom: 150, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontSize: 112, fontWeight: 800, letterSpacing: "-0.04em", opacity: line, translate: `0 ${(1 - line) * 30}px` }}>
        Szólj, és <span style={{ color: colors.sky }}>gyorsabban</span> megjavul.
      </div>
    </Scene>
  );
};

/* ───────── 13. Őszintén: ami hátra van ───────── */
const TODO = [
  "Adatkezelő és kapcsolattartó adatainak kitöltése",
  "Aláírások az iskolai dokumentumokon",
  "Tesztnyomtatás – a roll-up ne legyen kisebb, mint a probléma",
  "Éles bevezetés az iskolában",
];
export const BTodo: FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene duration={240} push={0.012}>
      <Kicker>Őszintén: ami még hátra van</Kicker>
      <div style={{ position: "absolute", left: 160, top: 220, right: 160, display: "flex", flexDirection: "column", gap: 40 }}>
        {TODO.map((t, i) => {
          const p = prog(f, 14 + i * 28, 34 + i * 28);
          return (
            <div key={t} style={{ display: "flex", alignItems: "center", gap: 36, opacity: p, translate: `${(1 - p) * -50}px 0`, fontFamily: FONT }}>
              <div style={{ width: 70, height: 70, borderRadius: 18, border: "5px solid #93c5fd", flex: "none" }} />
              <div style={{ fontSize: 56, fontWeight: 750, letterSpacing: "-0.03em", color: colors.text }}>{t}</div>
            </div>
          );
        })}
      </div>
      <Tagline from={150} color={colors.sky}>Nem minden lehet kész. De legalább tudjuk, mi hiányzik.</Tagline>
    </Scene>
  );
};

/* ───────── 14. Zárás ───────── */
export const BEnd: FC = () => {
  const f = useCurrentFrame();
  const a = usePop(10, 16, 120), b = usePop(60, 14, 150), c = prog(f, 120, 145), d = prog(f, 190, 215);
  return (
    <Scene duration={300} push={0.02}>
      <Sfx at={10} file="impactSoft_medium_001.ogg" />
      <Sfx at={60} file="click_002.ogg" />
      <div style={{ position: "absolute", left: 150, top: 200, scale: String(0.9 + 0.1 * a), opacity: a }}>
        <Img src={staticFile("logo-dark.svg")} style={{ width: 720, display: "block", filter: "drop-shadow(0 20px 50px rgba(37,99,235,0.6))" }} />
      </div>
      <div style={{ position: "absolute", left: 150, top: 760, fontFamily: FONT, fontSize: 64, fontWeight: 800, letterSpacing: "-0.035em", opacity: c, translate: `0 ${(1 - c) * 20}px` }}>
        <Wordmark size={64} />
      </div>
      <div style={{ position: "absolute", left: 150, top: 850, fontFamily: FONT, fontSize: 44, fontWeight: 700, color: colors.sky, opacity: c }}>tech-alarm.vercel.app</div>
      <div style={{ position: "absolute", right: 170, top: 190, padding: 34, borderRadius: 40, background: "#fff", scale: String(0.9 + 0.1 * b), opacity: b, boxShadow: "0 40px 100px rgba(2,8,30,0.6)" }}>
        <Img src={staticFile("qr.svg")} style={{ width: 560, height: 560, display: "block" }} />
      </div>
      <div style={{ position: "absolute", right: 170, top: 880, width: 628, textAlign: "center", fontFamily: FONT, fontSize: 52, fontWeight: 800, letterSpacing: "-0.03em", opacity: d, translate: `0 ${(1 - d) * 20}px` }}>
        Szkenneld be. <span style={{ color: "#fde047" }}>Szólj.</span>
      </div>
    </Scene>
  );
};
