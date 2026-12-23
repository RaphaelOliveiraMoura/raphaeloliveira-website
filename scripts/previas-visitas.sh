#!/bin/bash
# Cenas das três visitas do estúdio (experimentos/2026-12-23-conceito-do-portfolio.md, rodada 2).
# Uso, da raiz do repo: scripts/previas-visitas.sh [nome...]   Pula as que já existem.
cd "$(dirname "$0")/.." || exit 1
REGRAS="Photorealistic high-end 3D render, looks like an offline Blender Cycles still with global illumination and soft contact shadows. Frame of a premium award-winning website. One clear protagonist, few and large elements. Keep the lower left third calm for text added later. No text, no letters, no numbers, no logos, no watermark, no user interface. No people."
SALA="Use the reference image as the SAME ROOM: same walnut desk, same leather chair, same brass lamp, same window frames, same camera."
ALVOS=("$@")
gerar() {
  local nome="$1" ref="$2"
  if [ ${#ALVOS[@]} -gt 0 ] && [[ " ${ALVOS[*]} " != *" $nome "* ]]; then return; fi
  [ -f "assets/conceitos/$nome.png" ] && return
  echo "$nome"
  local r=(); [ "$ref" != - ] && r=(--ref "assets/conceitos/$ref.png")
  ~/projects/nexus/bin/gerar-imagem "assets/conceitos/$nome.png" "$3 $REGRAS" --formato "Landscape 16:9, 1536x864" "${r[@]}"
}
gerar rec-1 estudio "$SALA The only changes: it is a bright clear morning, soft golden sunlight across the floor, the hilly city in daylight outside. The desk is tidy, laptop closed, and in the centre of the desk lies one elegant cream paper folder, ready for a meeting. The chair is turned slightly towards the viewer, inviting them to sit. Optimistic, calm, trustworthy."
gerar rec-2 - "Close view of a dark walnut desk in soft morning light, a blurred window with a hilly city behind. On the desk stand exactly three small beautiful architectural objects in a row, well separated, like exhibits in a business meeting: a model of a football stadium, a model of a modern bus terminal with a curved roof, and a set of seven simple brass pawns with one slightly taller leading the others."
gerar rec-3 - "A long bright plaster wall in a sunlit modern studio, seen in perspective. One single thin brass line runs along the whole wall and rises in five steps from left to right, with a small warm brass disc at each step, the last disc much larger and glowing softly. A walnut floor, plant shadow, morning light. Extremely minimal."
gerar dev-1 estudio "Use the reference image only for the room style: dark walnut, leather chair, brass lamp, deep night. The studio's entire back wall, floor to ceiling, three times taller than the chair, is one colossal kinetic grid made of thousands of small square physical blocks, each block pushed out of the wall by a different depth and glowing from within in different intensities of green, some almost black, some brilliant. Green light spills over the floor and the chair in front of it, seen from behind, tiny in comparison. Awe inspiring."
gerar dev-2 dev-1 "Use the reference image for the material and light of the glowing green square blocks. Now the wall has fallen flat and the viewer flies low over it: the thousands of square blocks have become the towers of an endless night city of different heights, arranged on a perfect grid with straight avenues, glowing from within in different intensities of green, a few towers in amber. Low aerial camera, deep perspective, haze at the horizon. Immersive and vertiginous."
gerar fut-1 - "Grand hall of a football museum at night, dark and dramatic, polished black stone floor with reflections. Very few monumental exhibits, each under its own spotlight and widely spaced: in the centre right a huge floating model of a football stadium under construction; further back on the left a tall glass case with a giant glowing scoreboard panel made of blank warm lights; on the far wall one enormous framed blank comic page made of empty coloured panels. At the end of the hall a tall opening reveals a floodlit green pitch. Cinematic, reverent."
gerar fut-2 - "Inside a dark football museum, a long suspended line of large glass plates hangs in the air and recedes into the distance like a timeline, each plate holding one old leather football from a different era, from very old brown leather to modern white, each lit by its own warm spotlight. Deep black background, polished floor reflections, floodlit green pitch glowing far at the end."
