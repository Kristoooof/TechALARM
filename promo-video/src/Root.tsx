import { Composition } from "remotion";
import { Promo } from "./Promo";
import { DarkHour, DARK_TOTAL } from "./dark/DarkHour";
import { Brag, BRAG_TOTAL } from "./brag/Brag";
import { TikTok } from "./tiktok/TikTok";
import { H, TOTAL, W } from "./tiktok/data";
import { FPS, HEIGHT, TOTAL_FRAMES, WIDTH } from "./theme";

export const RemotionRoot: React.FC = () => (
  <>
  <Composition id="DarkHour" component={DarkHour} width={1920} height={1080} fps={30} durationInFrames={DARK_TOTAL} />
  <Composition id="TikTok" component={TikTok} width={W} height={H} fps={30} durationInFrames={TOTAL} />
  <Composition id="Brag" component={Brag} width={1920} height={1080} fps={30} durationInFrames={BRAG_TOTAL} />
  <Composition id="Promo" component={Promo} width={WIDTH} height={HEIGHT} fps={FPS} durationInFrames={TOTAL_FRAMES} />
  </>
);
