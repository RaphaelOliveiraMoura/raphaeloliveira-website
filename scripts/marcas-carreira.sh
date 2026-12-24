#!/bin/bash
# Baixa os logos dos sites oficiais para os crachás e quadros da carreira. Ficam fora do git: a marca é de cada empresa.
# Uso, da raiz do repo: scripts/marcas-carreira.sh
cd "$(dirname "$0")/.." || exit 1
D=assets/conceitos/carreira/marcas
UA='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130 Safari/537.36'
mkdir -p "$D"
baixar() { [ -s "$D/$1" ] || curl -sfL -A "$UA" -m 30 -o "$D/$1" "$2" || echo "falhou: $1"; }
baixar kukac.png https://kukac.com.br/images/kukac-logo.png
baixar kukac-brilho.webp https://kukac.com.br/images/footer-glow.webp
baixar nata-branco.svg https://www.natahouse.com/_next/static/media/logo-nh-white.5316e164.svg
baixar betruck-banner.webp https://betruck.com.br/wp-content/uploads/2024/12/Banner-Desktop-scaled.webp
# o logo do Grupo Boticário vem dentro da página
[ -s "$D/gb.svg" ] || curl -sfL -A "$UA" -m 30 https://www.grupoboticario.com.br |
  python3 -I -c 'import re,sys; print(re.search(r"<svg width=\"251\".*?</svg>", sys.stdin.read(), re.S)[0])' >"$D/gb.svg"
