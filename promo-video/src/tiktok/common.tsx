import type { CSSProperties, FC, ReactNode } from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, ease, FONT } from "../theme";
import { FPS, PAD_BEFORE } from "./data";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const YELLOW = "#fde047";

/** 0..1 haladás egy képkocka-tartományon. */
export const prog = (frame: number, a: number, b: number) => interpolate(frame, [a, b], [0, 1], { ...clamp, easing: ease });

/** Rugós beúszás. */
export const usePop = (start: number, damping = 12, stiffness = 170) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - start, fps, config: { damping, stiffness } });
};

export const Bg: FC<{ tone?: "cold" | "blue" | "warm" }> = ({ tone = "blue" }) => {
  const frame = useCurrentFrame();
  const a = Math.sin(frame / 70) * 8;
  const b = Math.cos(frame / 90) * 8;
  const base = tone === "cold" ? "#0b1220" : tone === "warm" ? "#0a1a44" : colors.bg;
  const glow1 = tone === "cold" ? "rgba(100,116,139,0.30)" : "rgba(37,99,235,0.42)";
  const glow2 = tone === "warm" ? "rgba(250,204,21,0.20)" : tone === "cold" ? "rgba(239,68,68,0.12)" : "rgba(96,165,250,0.22)";
  return (
    <AbsoluteFill style={{ backgroundColor: base }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${25 + a}% ${22 + b}%, ${glow1}, transparent 45%), radial-gradient(circle at ${78 - a}% ${70 - b}%, ${glow2}, transparent 42%)`,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.5) 100%)" }} />
    </AbsoluteFill>
  );
};

/** Szavankénti (karaoke) felirat TikTok-stílusban. A szavak időzítése a karakterszám alapján becsült. */
export const Caption: FC<{ text: string; frames: number }> = ({ text, frames }) => {
  const frame = useCurrentFrame();
  const words = text.split(/\s+/).filter(Boolean);
  const start = PAD_BEFORE;
  const span = Math.max(1, frames - PAD_BEFORE - 10);
  const weights = words.map((w) => w.replace(/[^\p{L}\p{N}]/gu, "").length + 2 + (/[.!?…:]$/.test(w) ? 3 : /[,]$/.test(w) ? 1.5 : 0));
  const total = weights.reduce((a, b) => a + b, 0);
  let acc = 0;
  const times = weights.map((w) => {
    const t0 = start + (acc / total) * span;
    acc += w;
    return { t0, t1: start + (acc / total) * span };
  });
  const idx = times.findIndex((t) => frame >= t.t0 && frame < t.t1);
  const active = idx === -1 ? (frame < start ? -1 : words.length - 1) : idx;
  // Egyszerre legfeljebb ~5 szó látszik (oldalanként), hogy olvasható maradjon
  const PER = 5;
  const page = Math.max(0, Math.floor(active / PER));
  const visible = words.slice(page * PER, page * PER + PER);
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 130,
        top: 1290,
        height: 230,
        display: "flex",
        flexWrap: "wrap",
        alignContent: "center",
        justifyContent: "center",
        gap: "4px 18px",
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 74,
        lineHeight: 1.08,
        textAlign: "center",
        letterSpacing: "-0.02em",
      }}
    >
      {visible.map((w, i) => {
        const gi = page * PER + i;
        const on = gi === active;
        const seen = gi <= active;
        const pop = on ? 1 + 0.08 * Math.sin(Math.min(1, (frame - times[gi].t0) / 6) * Math.PI) : 1;
        return (
          <span
            key={gi}
            style={{
              color: on ? YELLOW : "#fff",
              opacity: seen ? 1 : 0,
              scale: String(pop),
              display: "inline-block",
              WebkitTextStroke: "10px rgba(0,0,0,0.85)",
              paintOrder: "stroke fill",
              textShadow: "0 6px 0 rgba(0,0,0,0.5)",
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

/** Hangeffekt egy adott képkockán (a jelenet saját idejében). */
export const Sfx: FC<{ at: number; file: string; volume?: number }> = ({ at, file, volume = 0.35 }) => (
  <Sequence_ at={at}>
    <Audio src={staticFile(`tiktok/sfx/${file}`)} volume={volume} />
  </Sequence_>
);
const Sequence_: FC<{ at: number; children: ReactNode }> = ({ at, children }) => (
  <Sequence from={at} layout="none">{children}</Sequence>
);

export const Card: FC<{ style?: CSSProperties; children: ReactNode }> = ({ style, children }) => (
  <div
    style={{
      background: "#fff",
      color: colors.ink,
      borderRadius: 36,
      boxShadow: "0 30px 90px rgba(2,8,30,0.55)",
      fontFamily: FONT,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Big: FC<{ children: ReactNode; size?: number; color?: string; style?: CSSProperties }> = ({ children, size = 96, color = "#fff", style }) => (
  <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.02, letterSpacing: "-0.035em", color, ...style }}>{children}</div>
);

export { FPS };
