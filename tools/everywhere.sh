#!/bin/zsh
# Keeps every copy of the brand in step with this kit. Started every 10 minutes by launchd on the Mac
# (tools/launchd.plist); does nothing until the kit on GitHub changes, from an app or by hand. Then:
#   1. rebuilds what is made from the kit (CSS, React, boards, brand book) and pushes it here
#   2. website and panels: logos, colours and the home page's kit files in the Gire source, tests, push, site deployed (panels go out with the next release)
#   3. public repository gire-io/Gire: logos and colours, push
#   4. Claude Design: writes the new version to ~/.cache/gire-kit-sync/claude-design; only a Claude session can send it, so a notice asks for one
# Works on its own copies, never in a working folder. Log: ~/.cache/gire-kit-sync/log.txt. Run by hand: sh tools/everywhere.sh now
unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE GIT_PREFIX GIT_COMMON_DIR
C=~/.cache/gire-kit-sync; SRC=~/_DATA/APPS/gire; mkdir -p $C
LOG=$C/log.txt; LOCK=$C/lock
KIT_URL=https://github.com/gire-io/gire-kit; PUB_URL=https://github.com/gire-io/Gire
mkdir $LOCK 2>/dev/null || exit 0
WT=$C/source
trap 'git -C $SRC worktree remove --force $WT 2>/dev/null; rmdir $LOCK 2>/dev/null' EXIT
NEW=$(git ls-remote $KIT_URL refs/heads/main 2>/dev/null | cut -f1)
[ -n "$NEW" ] || exit 0
LAST=$(cat $C/last 2>/dev/null)
[ "$NEW" = "$LAST" ] && [ "$1" != now ] && exit 0
[ "$NEW" = "$(cat $C/failed 2>/dev/null)" ] && [ "$1" != now ] && exit 0
exec >> $LOG 2>&1
echo "=== $(date '+%F %T') ${LAST:0:7} -> ${NEW:0:7}"
fail() { echo "STOPPED: $1"; echo $NEW > $C/failed; osascript -e "display notification \"$1\" with title \"Gire kit: copies not updated\"" ; exit 1; }
MSG="Brand kit ${NEW:0:7}: logos and colours in step

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"

# clean copies
[ -d $C/kit ] || git clone -q -c core.symlinks=false $KIT_URL $C/kit || fail "the kit could not be downloaded"
git -C $C/kit fetch -q && git -C $C/kit checkout -q -f -B main origin/main && git -C $C/kit clean -fdq || fail "the kit could not be downloaded"
git -C $SRC fetch -q origin main; git -C $SRC worktree prune; git -C $SRC worktree add -q --detach -f $WT origin/main || fail "no copy of the Gire source"
ln -s $SRC/node_modules $WT/node_modules; ln -s $SRC/licence/node_modules $WT/licence/node_modules

# only values, boards and logos come from GitHub: the programs must be the ones in this folder, which we have read
diff -rq ${0:A:h} $C/kit/tools || fail "the kit's programs changed on GitHub: read them and update ~/_DATA/APPS/gire-kit first"
[ -z "$(git -C $C/kit ls-files | grep -E '(^|/)(node_modules|package\.json)(/|$)')" ] || fail "the kit on GitHub holds programs that are not ours"

# 1. the kit's own files. A component or board edited in an app is not in the build's source: stop, never undo it
export GIRE_SRC=$WT DS_OUT=$C/claude-design/project
export PLAYWRIGHT_CORE=${PLAYWRIGHT_CORE:-$(ls -d ~/.npm/_npx/*/node_modules/playwright-core 2>/dev/null | head -1)}
export CHROMIUM=${CHROMIUM:-$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell 2>/dev/null | tail -1)}
for f in $PLAYWRIGHT_CORE $CHROMIUM; do case $f in $C/*) fail "wrong drawing program";; /*) ;; *) fail "wrong drawing program";; esac; done
[ -d "$PLAYWRIGHT_CORE" ] && [ -x "$CHROMIUM" ] || fail "the drawing program (Playwright) is missing on this Mac"
cd $C/kit
node tools/build.mjs || fail "the kit did not build"
node tools/everywhere.mjs --same || fail "the kit was edited in an app beyond colours and text styles: the build would undo it"
node tools/check.mjs || fail "the kit has mistakes"
# the browser draws a few pixels differently each time: pictures count only with a change beside them
if [ -n "$(git status --porcelain | grep -v '\.png$')" ]; then
  git add -A && git commit -qm "Rebuilt from the kit's values

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" && git push -q origin main || fail "the rebuilt kit could not be pushed"
  NEW=$(git rev-parse HEAD)
else git checkout -q -f .; fi
SINCE=(); [ -n "$LAST" ] && SINCE=(--from $LAST)

# 2. website and panels
OUT=$(node tools/everywhere.mjs $WT $SINCE) || fail "the website's copy"
echo "source: $OUT"
# the home page is drawn with these files of the kit, copied as they are
K=$WT/licence/public/kit
if [ -d $K ]; then cp tokens.css react/Badge.css fonts/InstrumentSans-Variable.ttf fonts/OFL.txt $K/ || fail "the website's kit files"; fi
if [ -n "$(git -C $WT status --porcelain -- licence/public community src scripts)" ]; then
  cd $WT
  node scripts/panel-logos.js >/dev/null || fail "the panels' logos"
  if echo "$OUT" | grep -q 'colours changed'; then sh licence/public/logo/render.sh >/dev/null; node scripts/brand-pictures/make.mjs >/dev/null || fail "the website's pictures"; echo "redraw by hand: guide pictures and film"; fi
  (cd licence && npm test 2>&1 | tail -3 | tee $C/test.txt; [ $pipestatus[1] = 0 ]) || fail "the website's tests"
  git add licence/public community src scripts && git commit -qm "$MSG" && GIRE_SITE_DRIFT=1 git push -q origin HEAD:main || fail "the website's copy could not be pushed"
  GIRE_SITE_DRIFT=1 sh scripts/deploy-site.sh > $C/deploy.txt 2>&1 || fail "the website could not be put online"
  cd $C/kit
fi

# 3. the public repository
[ -d $C/public ] || git clone -q -c core.symlinks=false $PUB_URL $C/public || fail "the public repository could not be downloaded"
git -C $C/public fetch -q && git -C $C/public checkout -q -f -B main origin/main
echo "public: $(node tools/everywhere.mjs $C/public $SINCE)"
if [ -n "$(git -C $C/public status --porcelain)" ]; then
  git -C $C/public add -A && git -C $C/public commit -qm "$MSG" && git -C $C/public push -q origin main || fail "the public repository could not be updated"
fi

# 4. Claude Design: is the page made from this kit?
H=$(cd $DS_OUT && find . -type f ! -name design-system.json ! -name '*.png' | sort | xargs shasum | shasum | cut -d' ' -f1)
if [ "$H" != "$(cat $C/claude-design.sent 2>/dev/null)" ]; then
  echo "claude design: behind ($H)"
  osascript -e 'display notification "Ask the Gire coordinator session to update the Claude Design page." with title "Gire kit changed"'
else echo "claude design: in step"; fi
echo $NEW > $C/last; rm -f $C/failed; echo "done"
