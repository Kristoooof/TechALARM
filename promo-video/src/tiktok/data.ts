// A TikTok videó jelenetei: a mondott szöveg (felirat) és az időzítés.
// Az időzítést a hang hossza adja (public/tiktok/timings.json), amit a tts/gen_tts.py készít.
import timings from "../../public/tiktok/timings.json";

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const PAD_BEFORE = 6; // képkocka, mielőtt a hang elindul
export const PAD_AFTER = 10; // képkocka, a hang után

export type Seg = { id: string; caption: string; frames: number; audio: boolean };

const CAPTIONS: Record<string, string> = {
  s1: "Szóltam a tanárnak. A tanár szólt a portásnak. A portás szólt… valakinek.",
  s2: "Három hónapja. A projektor azóta is tüntet.",
  s3: "Aztán jött a TechALARM. Az iskolai hibabejelentő, ami tényleg az a valaki.",
  s4: "Kiválasztod a termet, az eszközt, leírod, mi a baj, és csatolsz egy fényképet. Negyven másodperc. A kávédnál is tovább tart.",
  s5: "Kapsz egy kódot, azzal bármikor megnézed, hol tart a javítás. Mint a csomagkövetés, csak a csomag egy projektor.",
  s6: "A karbantartó pedig egy helyen látja az összes hibát, pontos hellyel és képpel.",
  s7: "Regisztráció? Csak a neved kell. Két Kovács Sándor is lehet, külön felhasználónevet kapnak.",
  s8: "A projektor azóta megjavult. A kollégák szerint csoda. Szerintem csak szóltak.",
  s9: "Ha nálatok is tüntet valami: link a bióban, vagy szkenneld a kódot. És írd kommentbe, mi a legkreatívabb elromlott dolog az iskoládban!",
};

export const SEGS: Seg[] = (timings.segments as { id: string; dur: number }[]).map((s) => ({
  id: s.id,
  caption: CAPTIONS[s.id] ?? "",
  frames: Math.ceil(s.dur * FPS) + PAD_BEFORE + PAD_AFTER,
  audio: true,
}));

export const TOTAL = SEGS.reduce((a, s) => a + s.frames, 0);
export const startOf = (i: number) => SEGS.slice(0, i).reduce((a, s) => a + s.frames, 0);
