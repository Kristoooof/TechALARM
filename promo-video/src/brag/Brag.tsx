import type { FC } from "react";
import { AbsoluteFill, Audio, Series, interpolate, staticFile } from "remotion";
import "../fonts";
import { DemoScene } from "../PhoneDemo";
import { LogoScene, ProblemScene, TrackingScene } from "../scenes";
import { Background } from "../ui";
import { BAdmin, BEnd, BFixed, BHook, BMade, BNames, BPrivacy, BStack, BTodo, BUsers } from "./scenes";

// [név, képkocka, komponens] – összesen 3600 képkocka = 120 s @ 30 fps
const PLAN: [string, number, FC][] = [
  ["Nyitás", 180, BHook],
  ["Probléma", 150, ProblemScene],
  ["Logó", 90, LogoScene],
  ["Bejelentés", 270, DemoScene],
  ["Követés", 120, TrackingScene],
  ["Admin", 360, BAdmin],
  ["Felhasználók", 300, BUsers],
  ["Adatvédelem", 360, BPrivacy],
  ["Mi készült", 450, BMade],
  ["Technika", 300, BStack],
  ["Nevek", 240, BNames],
  ["Megjavult", 240, BFixed],
  ["Hátra van", 240, BTodo],
  ["Zárás", 300, BEnd],
];
export const BRAG_TOTAL = PLAN.reduce((a, [, n]) => a + n, 0);

export const Brag: FC = () => (
  <AbsoluteFill>
    <Background />
    <Audio
      src={staticFile("brag/music.mp3")}
      volume={(f) => 0.5 * interpolate(f, [0, 45, BRAG_TOTAL - 90, BRAG_TOTAL], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
    />
    <Series>
      {PLAN.map(([name, n, C]) => (
        <Series.Sequence key={name} name={name} durationInFrames={n}>
          <C />
        </Series.Sequence>
      ))}
    </Series>
  </AbsoluteFill>
);
