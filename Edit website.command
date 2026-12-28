#!/bin/zsh
# Double-click to edit the website. Close the window (or press Control-C) to stop.
cd "${0:A:h}" || exit 1
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
if ! command -v node >/dev/null; then echo "Node.js is not installed (nodejs.org)."; read -r "?Press Return to close."; exit 1; fi
[[ -d node_modules/yaml && -d node_modules/sharp ]] || npm install --no-audit --no-fund || exit 1
[[ -d editor/node_modules ]] || (cd editor && npm ci --no-audit --no-fund) || exit 1
node editor/server.mjs || read -r "?Something went wrong (see above). Press Return to close."
