#!/bin/sh
# Downloads the music beds into public/music/ (not committed: Mixkit's licence covers use in videos, not passing the
# files on). All four are from mixkit.co under the Mixkit Stock Music Free License.
set -e
cd "$(dirname "$0")/.."
mkdir -p public/music
get() { [ -f "public/music/$2.mp3" ] || curl -fsSL -A "Mozilla/5.0" "https://assets.mixkit.co/music/$1/$1.mp3" -o "public/music/$2.mp3"; }
get 475 majestic       # Diego Nava: explainer and short
get 836 lets-move      # Michael Ramir C.: launch film
get 744 house-02       # Lily J: alternate
get 105 see-line-funk  # Alejandro Magaña: alternate
echo "music in public/music/"
