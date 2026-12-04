#!/usr/bin/env bash
set -euo pipefail

project_root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
dist_root="$project_root/dist"
hosting_manifest="$project_root/.openai/hosting.json"

# Embed the current texts from core/ and skills/ into the Worker before packaging.
node "$project_root/scripts/generate-instructions.mjs"

rm -rf "$dist_root"
mkdir -p "$dist_root/server"
cp "$project_root/worker/index.js" "$dist_root/server/index.js"

# Optional: the Sites hosting manifest is managed in the Sites project, not in this repo.
if [[ -s "$hosting_manifest" ]]; then
  mkdir -p "$dist_root/.openai"
  cp "$hosting_manifest" "$dist_root/.openai/hosting.json"
else
  echo "Note: no .openai/hosting.json; Sites supplies its own hosting configuration."
fi

echo "Built $dist_root"
