import type { CSSProperties, FC, ReactNode } from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { colors, FONT } from "../theme";
import { DeviceImg } from "../Device";
import { Big, Card, Sfx, YELLOW, clamp, prog, usePop } from "./common";

const abs = (style: CSSProperties): CSSProperties => ({ position: "absolute", ...style });
const center = (w: number, style: CSSProperties = {}): CSSProperties => ({ position: "absolute", left: (1080 - w) / 2, width: w, ...style });

/* ------------------------------------------------------------------ */
/* 1. HOOK: a „szóltam valakinek” lánc                                  */
/* ------------------------------------------------------------------ */

const Face: FC<{ color: string; size: number; mood: "ok" | "meh" | "q"; shake?: number }> = ({ color, size, mood, shake = 0 }) => (
  <div style={{ width: size, height: size, borderRadius: "50%", background: color, position: "relative", rotate: `${shake}deg`, boxShadow: "0 12px 30px rgba(0,0,0,0.4)" }}>
    <div style={abs({ left: size * 0.26, top: size * 0.36, width: size * 0.11, height: size * 0.11, borderRadius: "50%", background: "#0f172a" })} />
    <div style={abs({ left: size * 0.62, top: size * 0.36, width: size * 0.11, height: size * 0.11, borderRadius: "50%", background: "#0f172a" })} />
    {mood === "q" ? (
      <div style={abs({ left: 0, right: 0, top: size * 0.5, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: size * 0.4, color: "#0f172a", lineHeight: 1 })}>?</div>
    ) : (
      <div
        style={abs({
          left: size * 0.3,
          top: size * (mood === "ok" ? 0.58 : 0.66),
          width: size * 0.4,
          height: mood === "ok" ? size * 0.16 : size * 0.04,
          borderRadius: mood === "ok" ? "0 0 99px 99px" : 99,
          background: "#0f172a",
        })}
      />
    )}
  </div>
);

export const HookScene: FC<{ frames: number }> = ({ frames }) => {
  const frame = useCurrentFrame();
  const f = frame / frames;
  const lines = ["Szóltam a tanárnak.", "A tanár szólt a portásnak.", "A portás szólt… valakinek."];
  const people = [
    { name: "Én", c: "#60a5fa", mood: "ok" as const },
    { name: "Tanár", c: "#fbbf24", mood: "meh" as const },
    { name: "Portás", c: "#a78bfa", mood: "meh" as const },
    { name: "?", c: "#94a3b8", mood: "q" as const },
  ];
  const active = f < 0.3 ? 0 : f < 0.58 ? 1 : f < 0.85 ? 2 : 3;
  return (
    <AbsoluteFill>
      {lines.map((l, i) => {
        const p = prog(frame, 6 + i * frames * 0.27, 18 + i * frames * 0.27);
        return (
          <Big key={i} size={74} style={abs({ left: 70, right: 70, top: 170 + i * 98, opacity: p, translate: `0 ${(1 - p) * 40}px`, color: i === active ? "#fff" : "rgba(255,255,255,0.55)" })}>
            {l}
          </Big>
        );
      })}

      {/* a lánc */}
      <div style={abs({ left: 0, right: 0, top: 560, height: 420 })}>
        {people.map((p, i) => {
          const x = 120 + i * 270;
          const y = i % 2 === 0 ? 40 : 190;
          const pop = prog(frame, 14 + i * frames * 0.2, 30 + i * frames * 0.2);
          const isActive = i === active;
          return (
            <div key={i} style={abs({ left: x - 80, top: y, width: 160, opacity: pop, scale: String(0.6 + pop * 0.4 + (isActive ? 0.08 : 0)), textAlign: "center" })}>
              <div style={{ display: "flex", justifyContent: "center" }}>
                <Face color={p.c} size={140} mood={p.mood} shake={isActive && i > 0 ? Math.sin(frame / 2) * 4 : 0} />
              </div>
              <div style={{ marginTop: 10, fontFamily: FONT, fontWeight: 800, fontSize: 36, color: isActive ? YELLOW : "#cbd5e1" }}>{p.name}</div>
            </div>
          );
        })}
        {/* a továbbított „szólj!” buborék */}
        {[0, 1, 2].map((i) => {
          const t0 = 10 + i * frames * 0.27;
          const p = prog(frame, t0 + 4, t0 + frames * 0.22);
          if (frame < t0 + 4) return null;
          const x0 = 120 + i * 270;
          const x1 = 120 + (i + 1) * 270;
          const y0 = (i % 2 === 0 ? 40 : 190) + 40;
          const y1 = ((i + 1) % 2 === 0 ? 40 : 190) + 40;
          return (
            <div
              key={i}
              style={abs({
                left: x0 + (x1 - x0) * p + 60,
                top: y0 + (y1 - y0) * p - 70 - Math.sin(p * Math.PI) * 50,
                padding: "10px 22px",
                borderRadius: 26,
                background: "#fff",
                color: "#0f172a",
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 36,
                opacity: p < 0.95 ? 1 : 0,
                boxShadow: "0 10px 26px rgba(0,0,0,0.4)",
              })}
            >
              szólj!
            </div>
          );
        })}
      </div>

      {/* a „Nincs jel” kivetítő */}
      <div style={abs({ left: 190, top: 1010, width: 700, height: 230, borderRadius: 18, background: "#1d4ed8", border: "10px solid #e2e8f0", boxShadow: "0 24px 60px rgba(0,0,0,0.5)", overflow: "hidden", opacity: prog(frame, 20, 40) })}>
        <div style={abs({ inset: 0, display: "grid", placeItems: "center", fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#fff", letterSpacing: "0.06em", opacity: Math.floor(frame / 18) % 6 === 5 ? 0.3 : 1 })}>NINCS JEL</div>
        <div style={abs({ left: 0, right: 0, bottom: 0, height: 26, background: "linear-gradient(90deg,#fff,#fde047,#22d3ee,#4ade80,#f472b6,#ef4444,#3b82f6)", opacity: 0.85 })} />
      </div>
      <Sfx at={4} file="bong_001.ogg" volume={0.22} />
      <Sfx at={Math.round(frames * 0.28)} file="click_002.ogg" volume={0.3} />
      <Sfx at={Math.round(frames * 0.56)} file="click_002.ogg" volume={0.3} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 2. Három hónap, nulla javítás                                         */
/* ------------------------------------------------------------------ */

export const ProtestScene: FC<{ frames: number }> = ({ frames }) => {
  const frame = useCurrentFrame();
  const days = Math.round(prog(frame, 6, frames * 0.7) * 90);
  const sign = usePop(frames * 0.35);
  const wave = Math.sin(frame / 5) * 5;
  return (
    <AbsoluteFill>
      <Big size={170} style={abs({ left: 0, right: 0, top: 150, textAlign: "center", color: YELLOW, opacity: prog(frame, 2, 14) })}>3 hónap</Big>
      <Big size={66} style={abs({ left: 0, right: 0, top: 330, textAlign: "center", color: "#fca5a5", opacity: prog(frame, 8, 22) })}>nulla javítás</Big>

      {/* naptár: 90 nap, mindegyik áthúzva */}
      <div style={abs({ left: 90, right: 90, top: 440, display: "grid", gridTemplateColumns: "repeat(15, 1fr)", gap: 8 })}>
        {Array.from({ length: 90 }).map((_, i) => {
          const done = i < days;
          return (
            <div key={i} style={{ aspectRatio: "1", borderRadius: 8, background: done ? "rgba(239,68,68,0.9)" : "rgba(255,255,255,0.12)", display: "grid", placeItems: "center", fontFamily: FONT, fontWeight: 900, color: "#fff", fontSize: 26 }}>
              {done ? "×" : ""}
            </div>
          );
        })}
      </div>
      <div style={abs({ left: 0, right: 0, top: 730, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 52, color: "#e2e8f0" })}>{days}. nap</div>

      {/* a tüntető projektor */}
      <div style={abs({ left: 200, top: 900, scale: String(Math.min(1, prog(frame, 10, 30))) })}>
        <DeviceImg name="projector" height={250} style={{ rotate: `${wave * 0.5}deg` }} />
      </div>
      <div style={abs({ left: 560, top: 860, width: 330, height: 200, rotate: `${-8 + wave}deg`, scale: String(sign), transformOrigin: "left bottom" })}>
        <div style={{ width: 330, height: 190, background: "#fff", border: "8px solid #ef4444", borderRadius: 14, display: "grid", placeItems: "center", fontFamily: FONT, fontWeight: 900, fontSize: 70, color: "#dc2626", boxShadow: "0 18px 40px rgba(0,0,0,0.45)" }}>
          TÜNTET!
        </div>
        <div style={abs({ left: 40, top: 190, width: 14, height: 260, background: "#cbd5e1", borderRadius: 8 })} />
      </div>
      <Sfx at={Math.round(frames * 0.35)} file="impactSoft_medium_001.ogg" volume={0.4} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 3. A logó: „a valaki”                                                 */
/* ------------------------------------------------------------------ */

export const LogoScene: FC<{ frames: number }> = ({ frames }) => {
  const frame = useCurrentFrame();
  const pop = usePop(6, 10, 120);
  const t = (frame - 6) % 50;
  return (
    <AbsoluteFill>
      {[0, 1].map((k) => {
        const q = ((t + k * 25) % 50) / 50;
        return <div key={k} style={abs({ left: 340, top: 360, width: 400, height: 400, borderRadius: "50%", border: "6px solid #60a5fa", scale: String(1 + q * 1.6), opacity: (1 - q) * 0.6 })} />;
      })}
      <div style={abs({ left: 140, top: 260, width: 800, scale: String(pop) })}>
        <Img src={staticFile("logo-dark.svg")} style={{ width: 800, display: "block", filter: "drop-shadow(0 20px 50px rgba(37,99,235,0.6))" }} />
      </div>
      <Big size={92} style={abs({ left: 0, right: 0, top: 1030, textAlign: "center", opacity: prog(frame, frames * 0.4, frames * 0.4 + 14), translate: `0 ${(1 - prog(frame, frames * 0.4, frames * 0.4 + 14)) * 30}px` })}>
        a <span style={{ color: YELLOW }}>„valaki”</span>
      </Big>
      <Big size={46} color="#93c5fd" style={abs({ left: 0, right: 0, top: 1150, textAlign: "center", opacity: prog(frame, frames * 0.6, frames * 0.6 + 14) })}>az iskolai hibabejelentő</Big>
      <Sfx at={6} file="select_008.ogg" volume={0.45} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 4. Bejelentés telefonon                                               */
/* ------------------------------------------------------------------ */

const Field: FC<{ label: string; value?: ReactNode; active?: boolean; tall?: boolean }> = ({ label, value, active, tall }) => (
  <div style={{ marginBottom: 22 }}>
    <div style={{ fontSize: 15, fontWeight: 700, color: "#475569", marginBottom: 4 }}>{label}</div>
    <div style={{ minHeight: tall ? 110 : 44, padding: "10px 12px", borderRadius: 10, border: `2px solid ${active ? colors.blue : "#cbd5e1"}`, background: "#fff", fontSize: 18, color: "#0f172a", fontWeight: 600, display: "flex", alignItems: "center" }}>{value}</div>
  </div>
);

export const FormScene: FC<{ frames: number }> = ({ frames }) => {
  const frame = useCurrentFrame();
  const at = (k: number) => Math.round(frames * k);
  const room = frame >= at(0.12);
  const num = Math.min(3, Math.max(0, Math.floor((frame - at(0.22)) / 5)));
  const dev = frame >= at(0.4);
  const cat = frame >= at(0.5);
  const desc = "Nem ad képet.";
  const typed = Math.round(prog(frame, at(0.56), at(0.72)) * desc.length);
  const photo = prog(frame, at(0.76), at(0.82));
  const tap = frame >= at(0.88);
  const sent = prog(frame, at(0.9), at(0.9) + 10);
  const phoneIn = prog(frame, 0, 18);
  const secs = Math.round(prog(frame, 4, at(0.92)) * 40);
  // a képernyő lassan legörgeti az űrlapot, ahogy a mezők kitöltődnek
  const scroll = prog(frame, at(0.46), at(0.8)) * 150;
  return (
    <AbsoluteFill>
      {/* telefon */}
      <div style={abs({ left: (1080 - 400) / 2 - 60, top: 240, width: 400, height: 800, scale: "1.25", transformOrigin: "50% 0%", opacity: phoneIn, translate: `0 ${(1 - phoneIn) * 120}px` })}>
        <div style={{ width: 400, height: 800, borderRadius: 54, background: "#0f172a", padding: 12, boxShadow: "0 40px 100px rgba(0,0,0,0.6)", border: "3px solid #334155" }}>
          <div style={{ width: "100%", height: "100%", borderRadius: 44, background: "#f1f5f9", overflow: "hidden", fontFamily: FONT, position: "relative" }}>
            <div style={{ background: colors.navy, color: "#fff", padding: "34px 18px 16px", fontWeight: 900, fontSize: 24, position: "relative", zIndex: 2 }}>Bejelentés</div>
            <div style={{ padding: 18, translate: `0 ${-scroll}px` }}>
              <Field label="Terem típusa" active={!room} value={room ? "Informatika terem" : "Válassz…"} />
              <Field label="Terem száma" active={room && num < 3} value={room ? "104".slice(0, num) + (num < 3 && Math.floor(frame / 8) % 2 === 0 ? "|" : "") : ""} />
              <Field label="Eszköz" active={num === 3 && !dev} value={dev ? "Projektor" : ""} />
              <Field label="Mi a baj?" active={dev && !cat} value={cat ? "Elromlott / nem működik" : ""} />
              <Field label="Leírás" tall active={cat && typed < desc.length} value={desc.slice(0, typed)} />
              <div style={{ marginBottom: 22 }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#475569", marginBottom: 4 }}>Fénykép</div>
                <div style={{ height: 190, borderRadius: 12, border: "2px dashed #94a3b8", background: "#e2e8f0", display: "grid", placeItems: "center", overflow: "hidden" }}>
                  {photo > 0 ? (
                    <div style={{ scale: String(0.6 + photo * 0.4), opacity: photo, background: "#1e3a8a", width: "100%", height: "100%", display: "grid", placeItems: "center" }}>
                      <DeviceImg name="projector" height={130} />
                    </div>
                  ) : (
                    <span style={{ color: "#64748b", fontWeight: 700 }}>+ Kép csatolása</span>
                  )}
                </div>
              </div>
              <div style={{ height: 58, borderRadius: 14, background: tap ? "#1d4ed8" : colors.blue, color: "#fff", display: "grid", placeItems: "center", fontWeight: 900, fontSize: 22, scale: tap && frame < at(0.88) + 6 ? "0.96" : "1" }}>
                Bejelentés küldése
              </div>
            </div>
            {sent > 0 && (
              <div style={abs({ inset: 0, background: "rgba(15,23,42,0.88)", opacity: sent, display: "grid", placeItems: "center", textAlign: "center" })}>
                <div>
                  <div style={{ width: 130, height: 130, borderRadius: "50%", background: colors.green, margin: "0 auto 20px", display: "grid", placeItems: "center", scale: String(0.5 + sent * 0.5) }}>
                    <svg width="70" height="70" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                  </div>
                  <div style={{ color: "#fff", fontWeight: 900, fontSize: 34 }}>Elküldve!</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* stopper */}
      <div style={abs({ left: 770, top: 260, width: 230, textAlign: "center", opacity: prog(frame, 8, 20) })}>
        <svg width="190" height="190" viewBox="0 0 100 100" style={{ display: "block", margin: "0 auto" }}>
          <circle cx="50" cy="50" r="42" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.25)" strokeWidth="7" />
          <circle cx="50" cy="50" r="42" fill="none" stroke={YELLOW} strokeWidth="7" strokeLinecap="round" strokeDasharray={`${(secs / 40) * 264} 264`} transform="rotate(-90 50 50)" />
        </svg>
        <Big size={70} style={{ marginTop: -128, lineHeight: 1 }}>{secs}</Big>
        <Big size={30} color="#bfdbfe" style={{ marginTop: 58 }}>másodperc</Big>
      </div>
      <Sfx at={at(0.12)} file="click_002.ogg" volume={0.3} />
      <Sfx at={at(0.4)} file="click_003.ogg" volume={0.3} />
      <Sfx at={at(0.76)} file="drop_001.ogg" volume={0.35} />
      <Sfx at={at(0.9)} file="select_008.ogg" volume={0.5} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 5. Követőkód                                                          */
/* ------------------------------------------------------------------ */

export const TrackScene: FC<{ frames: number }> = ({ frames }) => {
  const frame = useCurrentFrame();
  const code = "TA-K7M2-QX9P";
  const typed = Math.round(prog(frame, 8, frames * 0.28) * code.length);
  const steps = ["Új", "Megtekintve", "Folyamatban", "Megjavítva"];
  const p = prog(frame, frames * 0.32, frames * 0.88);
  const pos = p * 3;
  const card = usePop(2);
  return (
    <AbsoluteFill>
      <Card style={center(900, { top: 190, padding: "44px 40px", scale: String(card), textAlign: "center" })}>
        <div style={{ fontSize: 34, fontWeight: 800, color: "#64748b", letterSpacing: "0.08em" }}>KÖVETŐKÓD</div>
        <div style={{ marginTop: 14, fontSize: 92, fontWeight: 900, letterSpacing: "0.02em", color: colors.navy, fontFamily: '"Inter Variable", monospace', minHeight: 110 }}>{code.slice(0, typed)}</div>
      </Card>

      {/* csomagkövetés-sáv */}
      <div style={abs({ left: 110, right: 110, top: 600, height: 420 })}>
        <div style={abs({ left: 60, right: 60, top: 150, height: 14, borderRadius: 8, background: "rgba(255,255,255,0.16)" })} />
        <div style={abs({ left: 60, top: 150, width: (900 - 120 - 100) * (p), height: 14, borderRadius: 8, background: `linear-gradient(90deg, ${colors.sky}, ${colors.green})` })} />
        {steps.map((s, i) => {
          const done = pos >= i - 0.01;
          const x = 60 + (i * (900 - 120 - 100)) / 3;
          return (
            <div key={s} style={abs({ left: x - 50, top: 117, width: 100, textAlign: "center" })}>
              <div style={{ width: 80, height: 80, margin: "0 auto", borderRadius: "50%", background: done ? (i === 3 ? colors.green : colors.blue) : "#1e293b", border: `6px solid ${done ? "#fff" : "#475569"}`, display: "grid", placeItems: "center", boxShadow: done ? "0 0 40px rgba(96,165,250,0.6)" : "none", fontFamily: FONT, fontWeight: 900, fontSize: 36, color: "#fff", scale: done ? "1" : "0.85" }}>
                {done ? <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg> : null}
              </div>
              <div style={{ marginTop: 18, marginLeft: -40, marginRight: -40, fontFamily: FONT, fontWeight: 800, fontSize: 30, color: done ? "#fff" : "#64748b" }}>{s}</div>
            </div>
          );
        })}
        {/* a „csomag” (projektor) halad a sávon */}
        <div style={abs({ left: 60 + (900 - 120 - 100) * p - 70, top: -40, translate: `0 ${Math.sin(frame / 4) * 4}px` })}>
          <DeviceImg name="projector" height={130} />
        </div>
      </div>

      <Big size={52} color="#bfdbfe" style={abs({ left: 80, right: 80, top: 1070, textAlign: "center", opacity: prog(frame, frames * 0.7, frames * 0.8) })}>
        csak a csomag egy <span style={{ color: YELLOW }}>projektor</span>
      </Big>
      {[0, 1, 2, 3].map((i) => <Sfx key={i} at={Math.round(frames * (0.32 + (i / 3) * 0.56))} file="click_003.ogg" volume={0.28} />)}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 6. Admin: egy helyen minden hiba                                     */
/* ------------------------------------------------------------------ */

const Chip: FC<{ children: ReactNode; on?: boolean }> = ({ children, on }) => (
  <div style={{ padding: "10px 20px", borderRadius: 99, border: "2px solid", borderColor: on ? colors.blue : "#cbd5e1", background: on ? colors.blue : "#fff", color: on ? "#fff" : "#334155", fontWeight: 800, fontSize: 24, whiteSpace: "nowrap" }}>{children}</div>
);

export const AdminScene: FC<{ frames: number }> = ({ frames }) => {
  const frame = useCurrentFrame();
  const card = usePop(2, 14, 140);
  const f = frame / frames;
  const rows = [
    { room: "Informatika terem – 104", dev: "Projektor", how: "Elromlott", st: "Új", c: "#fee2e2", t: "#991b1b" },
    { room: "Gépműhely – 12", dev: "Fúrógép (GM-007)", how: "Rongálás", st: "Megtekintve", c: "#dbeafe", t: "#1e40af" },
    { room: "Tanterem – 2/b", dev: "Szék", how: "Elromlott", st: "Folyamatban", c: "#fef3c7", t: "#92400e" },
  ];
  const hi = f > 0.55;
  return (
    <AbsoluteFill>
      <Card style={center(960, { top: 150, padding: 30, scale: String(card), overflow: "hidden" })}>
        <div style={{ display: "flex", gap: 10, marginBottom: 18, alignItems: "center" }}>
          {["#ef4444", "#fbbf24", "#22c55e"].map((c) => <div key={c} style={{ width: 18, height: 18, borderRadius: "50%", background: c }} />)}
          <div style={{ marginLeft: 14, fontWeight: 900, fontSize: 28, color: colors.navy }}>Bejelentések</div>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
          <Chip on={f < 0.3}>Új (3)</Chip><Chip>Megtekintve</Chip><Chip>Folyamatban</Chip><Chip>Megjavítva</Chip>
        </div>
        <div style={{ fontSize: 20, color: "#64748b", fontWeight: 700, marginBottom: 6 }}>Mi romlott el?</div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
          <Chip on={f > 0.3 && f < 0.6}>Projektor</Chip><Chip>Számítógép</Chip><Chip>Monitor</Chip>
        </div>
        <div style={{ fontSize: 20, color: "#64748b", fontWeight: 700, marginBottom: 6 }}>Hogyan romlott el?</div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 24 }}>
          <Chip on={f > 0.45}>Elromlott</Chip><Chip>Rongálás</Chip><Chip>Hiányzik</Chip>
        </div>
        {rows.map((r, i) => {
          const show = prog(frame, 14 + i * 8, 28 + i * 8);
          const keep = i === 0 || !hi;
          return (
            <div key={i} style={{ display: keep ? "block" : "none", opacity: show, translate: `0 ${(1 - show) * 30}px`, border: `3px solid ${i === 0 && hi ? colors.blue : "#e2e8f0"}`, borderRadius: 22, padding: 22, marginBottom: 14, background: i === 0 && hi ? "#eff6ff" : "#fff" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ fontWeight: 900, fontSize: 32, color: "#0f172a" }}>{r.room} – {r.dev}</div>
                <div style={{ padding: "6px 16px", borderRadius: 99, background: r.c, color: r.t, fontWeight: 800, fontSize: 22 }}>{r.st}</div>
              </div>
              <div style={{ marginTop: 8, fontSize: 24, color: "#64748b", fontWeight: 600 }}>{r.how} · ma 08:14</div>
              {i === 0 && hi && (
                <div style={{ marginTop: 16, display: "flex", gap: 18, alignItems: "center" }}>
                  <div style={{ width: 170, height: 110, borderRadius: 14, background: "#1e3a8a", display: "grid", placeItems: "center" }}><DeviceImg name="projector" height={78} /></div>
                  <div style={{ fontSize: 30, fontWeight: 800, color: colors.navy, lineHeight: 1.25 }}>pontos hely<br />+ kép</div>
                </div>
              )}
            </div>
          );
        })}
      </Card>
      <Sfx at={10} file="drop_001.ogg" volume={0.3} />
      <Sfx at={Math.round(frames * 0.3)} file="click_003.ogg" volume={0.25} />
      <Sfx at={Math.round(frames * 0.55)} file="select_008.ogg" volume={0.4} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 7. Két Kovács Sándor                                                  */
/* ------------------------------------------------------------------ */

export const NamesScene: FC<{ frames: number }> = ({ frames }) => {
  const frame = useCurrentFrame();
  const a = usePop(8);
  const b = usePop(Math.round(frames * 0.35));
  const ok = prog(frame, frames * 0.62, frames * 0.62 + 12);
  const Person: FC<{ tag: string; c: string; pop: number; top: number }> = ({ tag, c, pop, top }) => (
    <Card style={center(860, { top, padding: "34px 40px", display: "flex", alignItems: "center", gap: 34, scale: String(pop), opacity: Math.min(1, pop * 1.5) })}>
      <div style={{ width: 150, height: 150, borderRadius: "50%", background: c, flex: "none", display: "grid", placeItems: "center", fontSize: 70, fontWeight: 900, color: "#fff", fontFamily: FONT }}>KS</div>
      <div>
        <div style={{ fontSize: 64, fontWeight: 900, color: colors.navy, letterSpacing: "-0.03em", lineHeight: 1.05 }}>Kovács Sándor</div>
        <div style={{ marginTop: 10, display: "inline-block", padding: "8px 22px", borderRadius: 14, background: "#dbeafe", color: "#1e40af", fontWeight: 800, fontSize: 38, fontFamily: '"Inter Variable", monospace' }}>{tag}</div>
      </div>
    </Card>
  );
  return (
    <AbsoluteFill>
      <Big size={64} style={abs({ left: 0, right: 0, top: 150, textAlign: "center", opacity: prog(frame, 0, 12) })}>Regisztráció: csak a <span style={{ color: YELLOW }}>neved</span></Big>
      <Person tag="kovacs.sandor" c="#2563eb" pop={a} top={330} />
      <Person tag="kovacs.sandor2" c="#7c3aed" pop={b} top={640} />
      <div style={abs({ left: 0, right: 0, top: 960, textAlign: "center", opacity: ok, scale: String(0.7 + ok * 0.3) })}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 20, padding: "16px 36px", borderRadius: 99, background: colors.green, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 52 }}>
          <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          Nem gond!
        </div>
      </div>
      <Sfx at={8} file="drop_001.ogg" volume={0.3} />
      <Sfx at={Math.round(frames * 0.35)} file="drop_001.ogg" volume={0.3} />
      <Sfx at={Math.round(frames * 0.62)} file="select_008.ogg" volume={0.45} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 8. Megjavult!                                                         */
/* ------------------------------------------------------------------ */

export const FixedScene: FC<{ frames: number }> = ({ frames }) => {
  const frame = useCurrentFrame();
  const on = prog(frame, 8, 24);
  const burst = Math.max(0, frame - 22);
  const confetti = Array.from({ length: 46 }).map((_, i) => {
    const seed = (i * 9301 + 49297) % 233280;
    const r = seed / 233280;
    const angle = r * Math.PI * 2;
    const speed = 7 + ((i * 37) % 11);
    return { x: 540 + Math.cos(angle) * speed * burst * 0.9, y: 620 + Math.sin(angle) * speed * burst * 0.9 + burst * burst * 0.16, rot: burst * (5 + (i % 7) * 3), c: ["#fde047", "#22d3ee", "#4ade80", "#f472b6", "#60a5fa", "#fb923c"][i % 6], w: 16 + (i % 4) * 5 };
  });
  return (
    <AbsoluteFill>
      {/* fénysugár */}
      <div style={abs({ left: 300, top: 380, width: 700, height: 420, background: "linear-gradient(90deg, rgba(253,224,71,0.55), rgba(253,224,71,0))", clipPath: "polygon(0 40%, 100% 0, 100% 100%, 0 60%)", opacity: on })} />
      <div style={abs({ left: 90, top: 330, scale: "1.0" })}><DeviceImg name="projector" height={250} style={{ filter: `drop-shadow(0 0 ${on * 40}px rgba(253,224,71,0.9))` }} /></div>
      {/* vászon */}
      <div style={abs({ left: 480, top: 330, width: 500, height: 360, borderRadius: 16, background: "#eff6ff", boxShadow: "0 24px 70px rgba(0,0,0,0.55)", opacity: 0.3 + on * 0.7, display: "grid", placeItems: "center", textAlign: "center" })}>
        <div>
          <div style={{ width: 110, height: 110, borderRadius: "50%", background: colors.green, margin: "0 auto 14px", display: "grid", placeItems: "center", scale: String(on) }}>
            <svg width="62" height="62" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          </div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 52, color: colors.navy }}>Megjavítva</div>
        </div>
      </div>
      {confetti.map((c, i) => burst > 0 && (
        <div key={i} style={abs({ left: c.x, top: c.y, width: c.w, height: c.w * 0.5, background: c.c, rotate: `${c.rot}deg`, opacity: Math.max(0, 1 - burst / 70) })} />
      ))}
      <Big size={96} style={abs({ left: 60, right: 60, top: 820, textAlign: "center", opacity: prog(frame, frames * 0.55, frames * 0.55 + 14), translate: `0 ${(1 - prog(frame, frames * 0.55, frames * 0.55 + 14)) * 40}px` })}>
        Szólj, és <span style={{ color: YELLOW }}>gyorsabban megjavul.</span>
      </Big>
      <Sfx at={20} file="impactBell_heavy_000.ogg" volume={0.5} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 9. CTA                                                                */
/* ------------------------------------------------------------------ */

export const CtaScene: FC<{ frames: number }> = ({ frames }) => {
  const frame = useCurrentFrame();
  const pop = usePop(4);
  const pulse = 1 + Math.sin(frame / 6) * 0.025;
  const bubble = usePop(Math.round(frames * 0.55), 10, 150);
  return (
    <AbsoluteFill>
      <div style={abs({ left: 0, right: 0, top: 110, display: "flex", justifyContent: "center", alignItems: "center", gap: 22, opacity: prog(frame, 0, 12) })}>
        <Img src={staticFile("logo-mark.svg")} style={{ height: 120 }} />
        <Big size={86}>Tech<span style={{ color: "#60a5fa" }}>ALARM</span></Big>
      </div>
      <Card style={center(520, { top: 310, padding: 26, scale: String(pop * pulse) })}>
        <Img src={staticFile("qr.svg")} style={{ width: 468, height: 468, display: "block" }} />
      </Card>
      <div style={abs({ left: 0, right: 0, top: 880, textAlign: "center", opacity: prog(frame, 14, 28) })}>
        <div style={{ display: "inline-block", padding: "16px 40px", borderRadius: 99, background: colors.blue, fontFamily: FONT, fontWeight: 900, fontSize: 54, color: "#fff" }}>tech-alarm.vercel.app</div>
      </div>
      <div style={abs({ left: 0, right: 0, top: 1010, textAlign: "center", opacity: prog(frame, 22, 36) })}>
        <Big size={60} color={YELLOW}>Link a bióban ↑</Big>
      </div>
      <div style={abs({ left: 120, top: 1110, width: 780, scale: String(bubble), transformOrigin: "30% 0%" })}>
        <div style={{ background: "#fff", color: colors.navy, borderRadius: 36, padding: "26px 36px", fontFamily: FONT, fontWeight: 900, fontSize: 48, textAlign: "center", boxShadow: "0 20px 50px rgba(0,0,0,0.45)" }}>
          Mi romlott el nálatok? Írd kommentbe!
        </div>
      </div>
      <Sfx at={4} file="select_008.ogg" volume={0.45} />
      <Sfx at={Math.round(frames * 0.55)} file="bong_001.ogg" volume={0.25} />
    </AbsoluteFill>
  );
};
