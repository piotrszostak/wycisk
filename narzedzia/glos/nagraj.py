"""Nagrywa zapowiedzi do aplikacji: nagraj.py GŁOS FOLDER „Deska” „seria druga”…

Uruchamia go `./zbuduj nagraj`. Nazwa pliku powstaje z tekstu tak samo jak w src/glos.ts.
"""

import re
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

from piper_tts import PiperVoice

# Cisza z obu końców znika, żeby „Deska” i „seria druga” brzmiały jak jedno zdanie.
PRZYTNIJ = "silenceremove=start_periods=1:start_threshold=-45dB"
FILTR = f"{PRZYTNIJ},areverse,{PRZYTNIJ},areverse,apad=pad_dur=0.08"
OGONKI = str.maketrans("ąćęłńóśźż", "acelnoszz")


def nazwa_pliku(tekst: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", tekst.lower().translate(OGONKI)).strip("-") + ".mp3"


def main() -> None:
    nazwa_glosu, folder, *teksty = sys.argv[1:]
    cel = Path(folder)
    cel.mkdir(parents=True, exist_ok=True)
    glos = PiperVoice.load(f"/glos/{nazwa_glosu}.onnx")
    with tempfile.TemporaryDirectory() as roboczy:
        surowy = Path(roboczy) / "surowy.wav"
        for tekst in teksty:
            with wave.open(str(surowy), "wb") as plik:
                glos.synthesize_wav(tekst, plik)
            nagranie = cel / nazwa_pliku(tekst)
            subprocess.run(
                ["ffmpeg", "-v", "error", "-y", "-i", surowy, "-af", FILTR]
                + ["-ac", "1", "-b:a", "48k", "-map_metadata", "-1", nagranie],
                check=True,
            )
            print(f"{nagranie} ({nagranie.stat().st_size} B)")


main()
