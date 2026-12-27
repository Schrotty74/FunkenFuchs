#!/bin/sh
# Baut beide Spielanleitungen neu / rebuilds both game guides: sh tools/anleitung.sh
cd "$(dirname "$0")" || exit 1
rm -f ../dist/bilder/*.png
node anleitung-bilder.js en ui & node anleitung-bilder.js de ui &
node anleitung-bilder.js en low & node anleitung-bilder.js en high &
wait
node anleitung.js en && node anleitung.js de
