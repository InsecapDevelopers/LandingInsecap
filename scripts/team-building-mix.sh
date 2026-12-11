#!/usr/bin/env bash
# Mixes de video de /team-building-2026 a partir de las tomas del evento (OneDrive + Drive).
#
#   bash scripts/team-building-mix.sh ~/Downloads/tb-videos ~/Downloads/drive-download-20261207T124300Z-1-001
#
# Genera dos mixes (día y noche), cada uno en tres versiones:
#   <mix>-1080.mp4  1920x1080 para escritorio (Spaces; ver docs/team-building-2026-videos.md)
#   <mix>-720.mp4   720x1280 vertical para móvil (Spaces)
#   public/videos/team-building/<mix>.mp4  respaldo liviano ≤ 200 KB (contrato de check-dist)
#
# La mayoría de las tomas son verticales de WhatsApp (576x1024): en escritorio van de a tres lado a
# lado (cada una 640x1080, sin ampliarlas de más) y alternan con tomas horizontales de iPhone a
# pantalla completa. En móvil van verticales a pantalla completa, una tras otra. Sin audio.
set -euo pipefail
TB="${1:?Uso: bash scripts/team-building-mix.sh <carpeta tb-videos> <carpeta descarga Drive>}"
DRIVE="${2:?Falta la carpeta de la descarga de Drive (IMG_5466.MOV, IMG_5467.MOV)}"
OUT_HD="${OUT_HD:-$HOME/Downloads/team-building-2026-hd}"
OUT_LOCAL="public/videos/team-building"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$OUT_HD" "$OUT_LOCAL"

W1="$TB/OneDrive_1_11-12-2026"; W2="$TB/OneDrive_2_11-12-2026"; W3="$TB/OneDrive_3_11-12-2026"
# Tomas (archivo, segundo de inicio). Juegos al aire libre, construcción, stands, bailes y obsequios.
RELEVO=("$W1/WhatsApp Video 2026-12-03 at 4.28.50 PM (1).mp4" 5)
TRIPODE=("$W1/WhatsApp Video 2026-12-03 at 4.41.18 PM.mp4" 11)
SACO=("$W1/WhatsApp Video 2026-12-03 at 4.28.51 PM.mp4" 9)
OBSTACULO=("$W1/WhatsApp Video 2026-12-03 at 4.28.47 PM (1).mp4" 8.5)
TRIPODE_EQUIPO=("$W1/WhatsApp Video 2026-12-03 at 4.42.15 PM.mp4" 69)
STAND_COLOMBIA=("$W1/WhatsApp Video 2026-12-03 at 8.42.12 AM.mp4" 2.3)
STAND_VENEZUELA=("$W1/WhatsApp Video 2026-12-03 at 3.20.33 PM.mp4" 4)
SOMBREROS=("$W3/WhatsApp Video 2026-12-07 at 11.19.05.mp4" 63)
OBSEQUIOS=("$W3/WhatsApp Video 2026-12-07 at 11.25.22.mp4" 3.2)
CONSTRUYE_VERDE=("$W2/20261201_185047000_iOS.MOV" 3.5)
CONSTRUYE_VINO=("$W2/20261201_185101000_iOS.MOV" 4.5)
BAILE=("$W2/20261201_234158000_iOS.MOV" 76)
BAILE_2=("$W2/20261201_234158000_iOS.MOV" 140)
LUCES=("$W3/WhatsApp Video 2026-12-07 at 10.43.10.mp4" 61)
LUCES_2=("$W3/WhatsApp Video 2026-12-07 at 10.43.10.mp4" 120)
BAILARINA=("$W3/WhatsApp Video 2026-12-07 at 10.43.16.mp4" 8.5)
CAJAS=("$DRIVE/IMG_5467.MOV" 11)
PELOTA=("$DRIVE/IMG_5466.MOV" 2)

FPS=30
DUR=2.2      # cada golpe en escritorio
DUR_M=1.6    # cada toma en móvil
n=0
# Normaliza: cubre WxH (recorte centrado), fps fijo, sin audio. Todas las piezas quedan compatibles
# para unirlas con concat sin recodificar.
cubrir() { echo "scale=$1:$2:force_original_aspect_ratio=increase:flags=lanczos,crop=$1:$2,setsar=1,fps=$FPS,format=yuv420p"; }
# El contador se sube en el shell actual (no dentro de $(...), que es una subshell y no lo conserva).
siguiente() { n=$((n + 1)); o=$(printf '%s/%03d.mp4' "$TMP" "$n"); }
completa() { # archivo inicio dur W H
  siguiente
  ffmpeg -nostdin -v error -y -ss "$2" -t "$3" -i "$1" -an -vf "$(cubrir "$4" "$5")" -c:v libx264 -crf 14 -preset fast "$o"
  echo "file '$o'" >> "$LISTA"
}
triptico() { # a ia b ib c ic dur
  siguiente
  ffmpeg -nostdin -v error -y -ss "$2" -t "$7" -i "$1" -ss "$4" -t "$7" -i "$3" -ss "$6" -t "$7" -i "$5" -an \
    -filter_complex "[0:v]$(cubrir 640 1080)[a];[1:v]$(cubrir 640 1080)[b];[2:v]$(cubrir 640 1080)[c];[a][b][c]hstack=inputs=3[v]" \
    -map "[v]" -c:v libx264 -crf 14 -preset fast "$o"
  echo "file '$o'" >> "$LISTA"
}
codificar() { # lista salida W crf
  ffmpeg -nostdin -v error -y -f concat -safe 0 -i "$1" -an -c:v libx264 -profile:v high -preset slower -crf "$4" \
    -tune film -movflags +faststart "$2"
  printf '%s: %s KB\n' "$(basename "$2")" "$(( $(stat -f%z "$2") / 1024 ))"
}
liviano() { # entrada salida (≤ 200 KB: primeros 5 s, 640 px)
  local crf
  for crf in 30 32 34 36 38 40; do
    ffmpeg -nostdin -v error -y -t 5 -i "$1" -an -vf "scale=$3:-2,fps=24,format=yuv420p" -c:v libx264 -profile:v main \
      -preset veryslow -crf "$crf" -movflags +faststart "$2"
    [ "$(stat -f%z "$2")" -le 196000 ] && break
  done
  printf '%s: %s KB (crf %s)\n' "$(basename "$2")" "$(( $(stat -f%z "$2") / 1024 ))" "$crf"
}

# ─── Mix del día (portada): juegos, construcción, stands, bailes y obsequios ───
LISTA="$TMP/dia-1080.txt"; : > "$LISTA"
triptico "${RELEVO[@]}" "${TRIPODE[@]}" "${SACO[@]}" $DUR
completa "${CONSTRUYE_VERDE[@]}" $DUR 1920 1080
triptico "${STAND_COLOMBIA[@]}" "${STAND_VENEZUELA[@]}" "${SOMBREROS[@]}" $DUR
completa "${CONSTRUYE_VINO[@]}" $DUR 1920 1080
triptico "${OBSTACULO[@]}" "${TRIPODE_EQUIPO[@]}" "${OBSEQUIOS[@]}" $DUR
completa "${BAILE[@]}" $DUR 1920 1080
codificar "$LISTA" "$OUT_HD/mix-dia-1080.mp4" 1920 30

LISTA="$TMP/dia-720.txt"; : > "$LISTA"
for toma in RELEVO TRIPODE SACO CONSTRUYE_VERDE STAND_COLOMBIA SOMBREROS STAND_VENEZUELA OBSTACULO TRIPODE_EQUIPO OBSEQUIOS BAILARINA LUCES; do
  ref="$toma[@]"; completa "${!ref}" $DUR_M 720 1280
done
codificar "$LISTA" "$OUT_HD/mix-dia-720.mp4" 720 32
liviano "$OUT_HD/mix-dia-1080.mp4" "$OUT_LOCAL/mix-dia.mp4" 640

# ─── Mix de la noche (telón "Y de noche, la fiesta"): juegos nocturnos, luces y bailes ───
LISTA="$TMP/noche-1080.txt"; : > "$LISTA"
completa "${CAJAS[@]}" $DUR 1920 1080
triptico "${LUCES[@]}" "${BAILARINA[@]}" "${LUCES_2[@]}" $DUR
completa "${BAILE[@]}" $DUR 1920 1080
completa "${PELOTA[@]}" $DUR 1920 1080
completa "${BAILE_2[@]}" $DUR 1920 1080
codificar "$LISTA" "$OUT_HD/mix-noche-1080.mp4" 1920 28

LISTA="$TMP/noche-720.txt"; : > "$LISTA"
for toma in CAJAS LUCES BAILARINA BAILE PELOTA LUCES_2 BAILE_2; do
  ref="$toma[@]"; completa "${!ref}" $DUR_M 720 1280
done
codificar "$LISTA" "$OUT_HD/mix-noche-720.mp4" 720 30
liviano "$OUT_HD/mix-noche-1080.mp4" "$OUT_LOCAL/mix-noche.mp4" 640

# Pósters (primer cuadro) para public/images/team-building-2026/<mix>-poster.webp
for mix in dia noche; do
  ffmpeg -nostdin -v error -y -ss 0.3 -i "$OUT_HD/mix-$mix-1080.mp4" -frames:v 1 -vf scale=1280:-2 "$TMP/$mix.png"
  cwebp -quiet -q 72 -m 6 "$TMP/$mix.png" -o "public/images/team-building-2026/mix-$mix-poster.webp" 2>/dev/null \
    || ffmpeg -nostdin -v error -y -i "$TMP/$mix.png" -q:v 72 "public/images/team-building-2026/mix-$mix-poster.webp"
done
echo "Listo: HD en $OUT_HD (subir a Spaces) y livianos en $OUT_LOCAL."
