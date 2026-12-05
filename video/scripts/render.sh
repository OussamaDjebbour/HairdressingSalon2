#!/bin/sh
# Renders every video. Social versions (out/) end on "Lien en bio"; in-person versions (out/in-person/) end on the
# QR code and the demo address. Usage: sh scripts/render.sh [social|in-person]   (default: both)
set -e
cd "$(dirname "$0")/.."
r() { npx remotion render "$1" "$2" --props="$3"; }
if [ "${1:-social}" = social ]; then
  for l in fr en ar; do
    r Explainer out/explainer-$l.mp4 "{\"lang\":\"$l\",\"ctaUrl\":\"\",\"cta\":\"bio\"}"
    r Short out/short-$l.mp4 "{\"lang\":\"$l\",\"ctaUrl\":\"\",\"cta\":\"bio\"}"
  done
  for a in 9x16 1x1; do r Launch out/launch-fr-$a.mp4 "{\"aspect\":\"$a\",\"ctaUrl\":\"\",\"cta\":\"bio\"}"; done
fi
if [ "${1:-in-person}" = in-person ]; then
  mkdir -p out/in-person
  for l in fr en ar; do r Explainer out/in-person/explainer-$l.mp4 "{\"lang\":\"$l\",\"ctaUrl\":\"\",\"cta\":\"qr\"}"; done
  for a in 9x16 16x9; do r Launch out/in-person/launch-fr-$a.mp4 "{\"aspect\":\"$a\",\"ctaUrl\":\"\",\"cta\":\"qr\"}"; done
fi
