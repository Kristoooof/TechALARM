import type { CSSProperties, FC, ReactNode } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, ease, easeInOut, FONT } from "../theme";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const center: CSSProperties = { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" };
export const SLATE = "#1e293b";

export const prog = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: ease });

export const usePop = (start: number, damping = 13, stiffness = 170) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - start, fps, config: { damping, stiffness } });
};

/** Bal felső szakaszcímke. */
export const Kicker: FC<{ children: ReactNode }> = ({ children }) => {
  const p = prog(useCurrentFrame(), 4, 22);
  return (
    <div
      style={{
        position: "absolute", left: 110, top: 70, opacity: p, translate: `${(1 - p) * -30}px 0`,
        fontFamily: FONT, fontWeight: 800, fontSize: 28, letterSpacing: "0.16em", color: colors.sky, textTransform: "uppercase",
      }}
    >
      {children}
    </div>
  );
};

/** Alsó egysoros kiemelés. */
export const Tagline: FC<{ children: ReactNode; from?: number; color?: string }> = ({ children, from = 20, color = colors.text }) => {
  const p = prog(useCurrentFrame(), from, from + 20);
  return (
    <div
      style={{
        position: "absolute", left: 0, right: 0, bottom: 62, textAlign: "center", opacity: p, translate: `0 ${(1 - p) * 24}px`,
        fontFamily: FONT, fontWeight: 800, fontSize: 52, letterSpacing: "-0.03em", color,
      }}
    >
      {children}
    </div>
  );
};

/** Böngészőablak-keret. */
export const Win: FC<{ url: string; children: ReactNode; start?: number; w?: number; h?: number }> = ({ url, children, start = 0, w = 1500, h = 780 }) => {
  const p = prog(useCurrentFrame(), start, start + 22);
  return (
    <div
      style={{
        position: "absolute", left: (1920 - w) / 2, top: 150, width: w, height: h, borderRadius: 28, overflow: "hidden", background: "#f8fafc",
        boxShadow: "0 50px 120px rgba(2,8,30,0.6), 0 0 0 1px rgba(255,255,255,0.08)", opacity: p, translate: `0 ${(1 - p) * 60}px`, scale: String(0.97 + 0.03 * p),
        fontFamily: FONT, color: SLATE,
      }}
    >
      <div style={{ height: 56, background: "#e2e8f0", display: "flex", alignItems: "center", gap: 10, padding: "0 22px" }}>
        {["#ef4444", "#f59e0b", "#22c55e"].map((c) => <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />)}
        <div style={{ marginLeft: 24, flex: 1, height: 34, borderRadius: 17, background: "#f8fafc", display: "flex", alignItems: "center", padding: "0 18px", fontSize: 20, fontWeight: 600, color: "#64748b" }}>{url}</div>
      </div>
      <div style={{ position: "absolute", left: 0, top: 56, right: 0, bottom: 0 }}>{children}</div>
    </div>
  );
};

export const chipW = (label: string) => Math.round(label.length * 14.5 + 46);

export const Chip: FC<{ label: string; x: number; y: number; on?: boolean; delay?: number; tone?: "blue" | "red" | "green" | "amber" | "slate" }> = ({ label, x, y, on, delay = 0, tone = "blue" }) => {
  const p = prog(useCurrentFrame(), delay, delay + 14);
  const map = { blue: colors.blue, red: "#dc2626", green: "#16a34a", amber: "#d97706", slate: "#475569" } as const;
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, width: chipW(label), height: 52, borderRadius: 26, display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 25, fontWeight: 700, whiteSpace: "nowrap", opacity: p, translate: `0 ${(1 - p) * 14}px`,
        background: on ? map[tone] : "#fff", color: on ? "#fff" : "#475569", border: on ? `2px solid ${map[tone]}` : "2px solid #cbd5e1",
        scale: on ? "1.04" : "1", boxShadow: on ? `0 8px 20px ${map[tone]}55` : "none",
      }}
    >
      {label}
    </div>
  );
};

export const CheckSvg: FC<{ size: number; color?: string; stroke?: number }> = ({ size, color = "#fff", stroke = 5 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 12.5l5 5L20 6.5" />
  </svg>
);

/** Kurzor kulcskockákkal, kattintás-hullámmal. */
export const Cursor: FC<{ path: { f: number; x: number; y: number }[]; clicks?: number[] }> = ({ path, clicks = [] }) => {
  const frame = useCurrentFrame();
  const fs = path.map((p) => p.f);
  const x = interpolate(frame, fs, path.map((p) => p.x), { ...clamp, easing: easeInOut });
  const y = interpolate(frame, fs, path.map((p) => p.y), { ...clamp, easing: easeInOut });
  const vis = interpolate(frame, [fs[0], fs[0] + 8, fs[fs.length - 1] + 20, fs[fs.length - 1] + 30], [0, 1, 1, 0], clamp);
  const press = clicks.some((c) => frame >= c && frame < c + 5) ? 0.86 : 1;
  return (
    <>
      {clicks.map((c) => {
        const t = frame - c;
        if (t < 0 || t > 18) return null;
        const cp = path.reduce((acc, p) => (Math.abs(p.f - c) < Math.abs(acc.f - c) ? p : acc), path[0]);
        return (
          <div key={c} style={{ position: "absolute", left: cp.x - 30, top: cp.y - 30, width: 60, height: 60, borderRadius: 30, border: "4px solid rgba(37,99,235,0.8)", opacity: 1 - t / 18, scale: String(0.3 + (t / 18) * 1.1) }} />
        );
      })}
      <svg width="44" height="44" viewBox="0 0 24 24" style={{ position: "absolute", left: x - 6, top: y - 4, opacity: vis, scale: String(press), filter: "drop-shadow(0 6px 8px rgba(0,0,0,0.45))" }}>
        <path d="M5 2l14 9-6.2 1.3L16 19l-2.6 1.1-3.1-6.6L5.6 17z" fill="#0f172a" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    </>
  );
};

export const Typing: FC<{ text: string; start: number; cps?: number }> = ({ text, start, cps = 14 }) => {
  const f = useCurrentFrame();
  const n = Math.max(0, Math.min(text.length, Math.floor(((f - start) / 30) * cps)));
  const caret = Math.floor(f / 14) % 2 === 0;
  return <>{text.slice(0, n)}<span style={{ opacity: n < text.length || caret ? 1 : 0 }}>|</span></>;
};

export const Toast: FC<{ at: number; text: string; x: number; y: number; w?: number; color?: string }> = ({ at, text, x, y, w = 440, color = "#16a34a" }) => {
  const p = usePop(at, 14, 190);
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, padding: "16px 22px", borderRadius: 18, background: color, color: "#fff", fontWeight: 800, fontSize: 25, display: "flex", gap: 12, alignItems: "center", scale: String(0.9 + 0.1 * p), opacity: p, boxShadow: `0 14px 30px ${color}66` }}>
      <CheckSvg size={30} stroke={4} />{text}
    </div>
  );
};
