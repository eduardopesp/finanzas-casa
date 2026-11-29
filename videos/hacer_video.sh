#!/bin/bash
# Uso: bash hacer_video.sh <carpeta-del-video> [nombre.mp4] [solo-fotogramas]
#   bash hacer_video.sh 05-recibos recibos.mp4 solo-fotogramas
# Junta comun/ + la carpeta del video en _salida/<carpeta>/ y allí lo hace. Ver LEEME.md.
set -e
cd "$(dirname "$0")"
V="${1:?Falta la carpeta del video}"; V="${V%/}"; OUT="${2:-$V.mp4}"
[ -f "$V/guion.py" ] || { echo "No existe $V/guion.py"; exit 1; }

# 1) Voz (Supertonic 3) y Whisper (para repasar la pronunciación), desde GitHub; una vez por entorno
mkdir -p /tmp/tts/p
bajar() { [ -d "/tmp/tts/p/$2" ] || curl -sSLf "https://github.com/k2-fsa/sherpa-onnx/releases/download/$1/$2.tar.bz2" | tar xj -C /tmp/tts/p; }
bajar tts-models sherpa-onnx-supertonic-3-tts-int8-2026-05-11
bajar asr-models sherpa-onnx-whisper-small
python3 -c "import sherpa_onnx, soundfile, numpy, PIL, playwright" 2>/dev/null || pip install --break-system-packages -q sherpa-onnx soundfile numpy pillow playwright

W="_salida/$V"; mkdir -p "$W"; cp comun/* "$V"/* "$W"/; cd "$W"

# 2) Voz y tiempos  3) Un fotograma por escena y hojas de contacto (hoja0.png, hoja1.png...)
python3 voz.py
python3 film.py stills
python3 sheet.py
if [ "$3" = "solo-fotogramas" ]; then echo "Mira $W/hoja*.png y repasa la voz con: (cd $W && python3 asr.py)"; exit 0; fi

# 4) Render: un archivo por escena, dos procesos a la vez
N=$(python3 -c "import json;print(len(json.load(open('tiempos.json'))['scenes']))")
rm -f sc_*.mp4 tmp_*.mp4
python3 film.py $(seq 0 2 $((N-1))) & A=$!
python3 film.py $(seq 1 2 $((N-1))); wait $A

# 5) Música, mezcla y montaje (sin volver a codificar la imagen)
python3 musica.py
for f in sc_*.mp4; do echo "file '$f'"; done > lista.txt
ffmpeg -v error -y -f concat -i lista.txt -i mezcla.wav -map 0:v -map 1:a -c:v copy \
  -af loudnorm=I=-15:TP=-1.5 -ar 48000 -c:a aac -b:a 192k -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size -of compact "$OUT"
echo "Video en videos/$W/$OUT"
