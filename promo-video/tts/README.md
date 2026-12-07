# TikTok-videó hangja (F5-TTS Hungarian)

- Modell: `mp3pintyo/F5-TTS-Hun` (`model_122000-hun.pt`), licenc: **CC-BY-NC-4.0**, tehát csak nem kereskedelmi célra használható.
- Referenciahang: Piper TTS „anna" (szintetikus hang), 5 mp, `ref.wav` – nincs benne valódi személy hangja.
- A `gen_tts.py` szakaszonként több seeddel generál, és Whisperrel (faster-whisper, hu) pontozza az érthetőséget, a legjobbat tartja meg.
- A kész hangok: `../public/tiktok/audio/s1..s9.wav`; az időzítés: `../public/tiktok/timings.json`.
- A „TechALARM" szót a hang „Tek-alarm"-nak ejti (a szöveg ezért van így írva a `segs.json`-ban).
- Render: `npx remotion render src/index.ts TikTok out/tiktok.mp4 --codec=h264 --video-bitrate=6M`
