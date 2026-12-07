import type { FC } from "react";
import { AbsoluteFill, Audio, Sequence, Series, interpolate, staticFile, useCurrentFrame } from "remotion";
import "../fonts";
import { FONT } from "../theme";
import { Bg, Caption } from "./common";
import { PAD_BEFORE, SEGS, TOTAL } from "./data";
import { AdminScene, CtaScene, FixedScene, FormScene, HookScene, LogoScene, NamesScene, ProtestScene, TrackScene } from "./scenes";

const SCENES: Record<string, { tone: "cold" | "blue" | "warm"; C: FC<{ frames: number }> }> = {
  s1: { tone: "cold", C: HookScene },
  s2: { tone: "cold", C: ProtestScene },
  s3: { tone: "blue", C: LogoScene },
  s4: { tone: "blue", C: FormScene },
  s5: { tone: "blue", C: TrackScene },
  s6: { tone: "blue", C: AdminScene },
  s7: { tone: "blue", C: NamesScene },
  s8: { tone: "warm", C: FixedScene },
  s9: { tone: "warm", C: CtaScene },
};

const SceneWrap: FC<{ id: string; frames: number; caption: string }> = ({ id, frames, caption }) => {
  const frame = useCurrentFrame();
  const { C, tone } = SCENES[id];
  const opacity = interpolate(frame, [0, 6, frames - 6, frames], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ fontFamily: FONT, color: "#fff" }}>
      <Bg tone={tone} />
      <AbsoluteFill style={{ opacity }}>
        <C frames={frames} />
        <Caption text={caption} frames={frames} />
      </AbsoluteFill>
      <Sequence from={PAD_BEFORE} layout="none">
        <Audio src={staticFile(`tiktok/audio/${id}.wav`)} volume={1} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const TikTok: FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#060b1f" }}>
    {/* háttérzene: halk, a végén lecseng */}
    <Audio
      src={staticFile("tiktok/music.mp3")}
      loop
      volume={(f) => 0.1 * interpolate(f, [0, 20, TOTAL - 45, TOTAL], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
    />
    <Series>
      {SEGS.map((s) => (
        <Series.Sequence key={s.id} name={s.id} durationInFrames={s.frames}>
          <SceneWrap id={s.id} frames={s.frames} caption={s.caption} />
        </Series.Sequence>
      ))}
    </Series>
  </AbsoluteFill>
);
