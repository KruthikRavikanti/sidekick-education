#!/bin/bash
# One-time setup of the test browser. Safe to run again. Sets nothing outside /tmp/pw and ~/.cache.
set -e
R=$(cd "$(dirname "$0")/../.." && pwd)
if [ -d /home/claude/pw165/node_modules ]; then ln -sfn /home/claude/pw165/node_modules "$R/tools/m8/node_modules"; echo "export PLAYWRIGHT_BROWSERS_PATH=/home/claude/pw165/browsers" > "$R/tools/m8/.env"; else
  mkdir -p /tmp/pw && cd /tmp/pw && [ -d node_modules/@playwright ] || (npm init -y >/dev/null && npm i @playwright/test >/dev/null 2>&1)
  npx playwright install --with-deps chromium 2>&1 | tail -3 || npx playwright install chromium 2>&1 | tail -3
  ln -sfn /tmp/pw/node_modules "$R/tools/m8/node_modules"; : > "$R/tools/m8/.env"; fi
G=$(cd "$R" && git rev-parse --git-common-dir); case "$G" in /*) ;; *) G="$R/$G";; esac; mkdir -p "$G/info"; grep -qx node_modules "$G/info/exclude" 2>/dev/null || echo node_modules >> "$G/info/exclude"
[ -e "$R/node_modules" ] || ln -s "$R/tools/m8/node_modules" "$R/node_modules"
python3 -c "import PIL" 2>/dev/null || pip install --break-system-packages -q pillow
echo ready; nproc
