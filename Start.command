#!/bin/zsh
cd "${0:A:h}" || exit 1
if ! command -v node >/dev/null; then
  export NVM_DIR="$HOME/.nvm"
  [[ -s "$NVM_DIR/nvm.sh" ]] && source "$NVM_DIR/nvm.sh"
fi
if ! command -v node >/dev/null; then
  echo "Install Node.js 24, then reopen Start.command."
  read -r "?Press Return to close."
  exit 1
fi
echo "Open http://127.0.0.1:4173 in Chrome. Keep this window open while using BoloBill."
node server.mjs
