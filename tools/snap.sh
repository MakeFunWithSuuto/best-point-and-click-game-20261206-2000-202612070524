#!/bin/sh
# snap.sh <url-path-and-query> <out.png> : one headless render of the served game at 1280x720.
H=$(find ~/.cache/ms-playwright/chromium_headless_shell-* -name chrome-headless-shell -type f | head -1)
timeout 60 "$H" --no-sandbox --disable-gpu --hide-scrollbars --window-size=1280,720 --virtual-time-budget=${BUDGET:-1500} --screenshot="$2" "http://localhost:${PORT:-8093}/$1" 2>/dev/null >/dev/null
