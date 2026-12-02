#!/usr/bin/env sh
set -eu

mkdir -p dist/server dist/client
cp worker.js dist/server/index.js
cp index.html index.md llms.txt 404.html IMG_6206.jpeg Panagiotis_Theodoropoulos_CV.pdf og.png robots.txt sitemap.xml dist/client/
for page in about contact privacy; do
  mkdir -p "dist/client/$page"
  cp "$page/index.html" "dist/client/$page/"
done
mkdir -p dist/client/assets
cp -R assets/. dist/client/assets/

printf 'Built static site in dist/\n'
