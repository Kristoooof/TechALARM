import sys, json, time, re, difflib, subprocess, numpy as np, torch
from f5_tts.api import F5TTS
from faster_whisper import WhisperModel
ref_wav, ref_text = "out/ref.wav", "Az iskolai hibabejelentő rendszer segít abban, hogy minden hiba gyorsan megjavuljon."
segs = json.load(open("segs.json"))
tts = F5TTS(model="F5TTS_Base", ckpt_file="models/model_122000-hun.pt", vocab_file="models/F5TTS_Base/vocab.txt", device="cpu")
asr = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=4)
def norm(t):
    t = t.lower().replace("negyven", "40").replace("tek-alarm", "tekalarm")
    return re.sub(r"[^\wáéíóöőúüű ]", " ", t).split()
def score(path, text):
    raw = subprocess.run(["ffmpeg","-v","error","-i",path,"-f","f32le","-ac","1","-ar","16000","-"],capture_output=True).stdout
    segs_, _ = asr.transcribe(np.frombuffer(raw, dtype=np.float32), language="hu", beam_size=5)
    hyp = " ".join(s.text for s in segs_)
    return difflib.SequenceMatcher(None, " ".join(norm(text)), " ".join(norm(hyp))).ratio(), hyp
log = {}
for s in segs:
    best = (-1, None, None)
    for seed in (7, 21, 42, 99):
        t = time.time()
        p = f"out2/{s['id']}_{seed}.wav"
        tts.infer(ref_file=ref_wav, ref_text=ref_text, gen_text=s["text"], file_wave=p, nfe_step=32, speed=0.92, seed=seed, remove_silence=False)
        sc, hyp = score(p, s["text"])
        print(s["id"], seed, round(sc, 3), round(time.time()-t), "s |", hyp, flush=True)
        if sc > best[0]: best = (sc, p, hyp)
        if sc >= 0.9: break
    subprocess.run(["cp", best[1], f"out2/{s['id']}.wav"])
    log[s["id"]] = {"score": best[0], "file": best[1], "hyp": best[2]}
    json.dump(log, open("out2/log.json", "w"), ensure_ascii=False, indent=1)
print("GEN2DONE", flush=True)
