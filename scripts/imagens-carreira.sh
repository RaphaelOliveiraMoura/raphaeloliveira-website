#!/bin/bash
# Uma maquete fotografada por cargo, para as variações D e F da carreira (experimentos/2026-12-23-conceito-do-portfolio.md).
# Uso, da raiz do repo: scripts/imagens-carreira.sh [nome...]   Pula as que já existem. Uma de cada vez, pela cota.
cd "$(dirname "$0")/.." || exit 1
mkdir -p assets/conceitos/carreira
cat > assets/conceitos/carreira/estilo.txt <<'ESTILO'
Photograph of a handmade architectural miniature on a dark walnut table, in front of a warm grey plaster wall. Materials: brushed brass, dark walnut, off-white plaster, a little warm glass. Palette #16110c, #6b4a2a, #a98a5a, #d8cfc2, one accent of warm amber light #ffb27d. Low golden side light, long soft shadows, shallow depth of field, macro lens, very fine craftsmanship, quiet and premium. ONE single subject, large, placed slightly right of the centre; more than half of the frame is empty and calm, the left third is dark and empty. No people, no text, no letters, no numbers, no logos, no brand marks, no watermark, no user interface.
ESTILO
ALVOS=("$@")
gerar() {
  local saida="assets/conceitos/carreira/$1.png"
  if [ ${#ALVOS[@]} -gt 0 ] && [[ " ${ALVOS[*]} " != *" $1 "* ]]; then return; fi
  [ -f "$saida" ] && return
  echo "$1"
  ~/projects/nexus/bin/gerar-imagem "$saida" "$2" --formato "Landscape 16:9, 1536x864" --estilo-arquivo assets/conceitos/carreira/estilo.txt --tentativas 1 </dev/null
}
gerar kukac "Two large speech bubbles sculpted as solid objects, one in brushed brass and one in off-white plaster, standing upright on the table and leaning towards each other like two people talking. The brass one has three small round holes glowing amber from inside."
gerar nata-dev "A blank smartphone and a blank open laptop sculpted in walnut and brass like architectural models, standing side by side, their empty screens made of warm glass softly glowing amber from inside."
gerar nata-lead "One articulated cargo truck model in brass and off-white plaster driving on a thin brass road that winds across the table and rises gently, tiny amber headlights lighting the road ahead."
gerar gb-dev "One small generic corner shop model in off-white plaster and walnut, with a large empty glass front glowing amber from inside, and a thin brass antenna on the roof with three fine concentric brass arcs standing above it like a wireless signal."
gerar gb-lead "A grid of about a dozen small identical generic shop models in off-white plaster, widely spaced, each with an amber glowing window, all connected by thin brass lines inlaid in the walnut table to one larger brass disc."
