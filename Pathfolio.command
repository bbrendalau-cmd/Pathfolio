#!/bin/zsh
cd "${0:A:h}" || exit 1
runtime="$(command -v node)"
if [[ -z "$runtime" || "$("$runtime" -p "typeof require('node:sqlite').DatabaseSync" 2>/dev/null)" != "function" ]]; then
  runtime=/Applications/ChatGPT.app/Contents/Resources/node
fi
if [[ ! -x "$runtime" ]]; then
  echo "Install Node.js 24 to start Pathfolio."
  exit 1
fi
if [[ -z "$OPENAI_API_KEY" && ! -f .env ]]; then
  echo "An OpenAI API key enables avatar generation for this session."
  echo "Press Return to skip. Typing is hidden."
  read -rs "OPENAI_API_KEY?OpenAI API key (optional) "
  echo
  export OPENAI_API_KEY
fi
echo "Use the local link below. Press Control-C to stop Pathfolio."
export PATHFOLIO_OPEN_BROWSER="${PATHFOLIO_OPEN_BROWSER:-1}"
exec "$runtime" server.js
