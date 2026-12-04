#!/usr/bin/env bash
set -euo pipefail

project_root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
dist_root="$project_root/dist"
hosting_manifest="$project_root/.openai/hosting.json"

if [[ ! -f "$hosting_manifest" ]]; then
  echo "Build stopped: .openai/hosting.json is missing." >&2
  echo "Copy it from the Sites hosting project into .openai/ (no credentials), then build again." >&2
  exit 1
fi

# Embed the current texts from core/ and skills/ into the Worker before packaging.
node "$project_root/scripts/generate-instructions.mjs"

rm -rf "$dist_root"
mkdir -p "$dist_root/server" "$dist_root/.openai"
cp "$project_root/worker/index.js" "$dist_root/server/index.js"
cp "$hosting_manifest" "$dist_root/.openai/hosting.json"

echo "Built $dist_root"
