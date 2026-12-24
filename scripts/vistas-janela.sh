#!/bin/bash
# As vistas da janela do estúdio (protótipo em experimentos/2026-12-23-estudio/). Da raiz: scripts/vistas-janela.sh [nome...]
cd "$(dirname "$0")/.." || exit 1
R="Photorealistic wide panorama seen from a high floor, straight-on, no window, no frame, no interior. The horizon sits exactly at half height. No text, no letters, no logos, no watermark, no people."
ALVOS=("$@")
gerar() {
  if [ ${#ALVOS[@]} -gt 0 ] && [[ " ${ALVOS[*]} " != *" $1 "* ]]; then return; fi
  [ -f "assets/conceitos/$1.png" ] && return
  local r=(); [ "$2" != - ] && r=(--ref "assets/conceitos/$2.png")
  ~/projects/nexus/bin/gerar-imagem "assets/conceitos/$1.png" "$3 $R" --formato "Landscape 16:9, 1536x864" "${r[@]}"
}
gerar vista-dia - "A large hilly Brazilian city in the morning, a long mountain ridge behind it, clear pale blue sky, dense mid-rise buildings and trees, soft golden sunlight, light haze."
gerar vista-noite vista-dia "Use the reference as the EXACT same place and framing, keep every hill and building identical. The only change: deep night, dark blue sky, thousands of warm window and street lights."
gerar vista-estadio - "A huge modern football stadium bowl at night right across the street, seen from above so the bright floodlit green pitch and full stands are visible, floodlights with haze, dark city with small lights around and behind, deep blue night sky."
