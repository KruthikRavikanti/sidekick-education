#!/bin/bash
# tools/m8/save.sh "what you finished" : commit your new files and share them. Only new worlds, their games and your log.
set -e; cd "$(dirname "$0")/../.."
[ "$(git rev-parse --abbrev-ref HEAD)" = math-k8-work ] || { echo "You are not on math-k8-work. Stop and check out that branch first."; exit 1; }
git add backend/games/kit/shells/*.js backend/games/kit/shells/worlds.json data/games/shells tools/m8/log tools/m8/PARTY.md tools/m8/final
git commit -q -m "$1 [skip ci]" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" || { echo "nothing new to save"; exit 0; }
for i in 1 2 3 4 5 6; do git fetch -q origin math-k8-work && git rebase -q FETCH_HEAD && git push -q origin HEAD:refs/heads/math-k8-work && echo saved && cat tools/m8/NOTES.md && exit 0; sleep $((i * 4)); done
echo "could not save, run git status"; exit 1
