#!/usr/bin/env bash
# Use the app by hand in a real browser that stays open between commands. For the ui-reviewer agent.
#   export HAND_OUT=/tmp/my-review              a folder of your own; the report goes in it too
#   bash e2e/hand.sh phone-light open [url]     a new, empty device: phone, large, small or laptop, light or dark
#   bash e2e/hand.sh phone-light look start     sharp screenshot; the path is printed
#   bash e2e/hand.sh phone-light click e12      any other command: npx playwright cli --help
# COACH_URL=<share link of a Vercel preview> gives the local app the real AI feedback of that preview.
# Every command is kept in actions.log, so a review can show what was really done.
set -euo pipefail
screen=${1:?screen, for example phone-light} command=${2:?command}
shift 2
mkdir -p "${HAND_OUT:?a folder for this review}"
out=$(cd "$HAND_OUT" && pwd)
dir=$out/$screen
mkdir -p "$dir"
cd "$dir"
# Two reviews at the same time each have their own browsers.
session=$screen-$(cksum <<<"$out" | cut -d" " -f1)
hand() { npx --no-install playwright cli -s="$session" "$@"; }

case ${screen%-*} in
  # The visible part of an iPhone in Safari, bars shown (iPhone 13, and the Pro Max size).
  phone) width=390 height=664 mobile=true ;;
  large) width=430 height=776 mobile=true ;;
  small) width=360 height=640 mobile=true ;;
  laptop) width=1440 height=900 mobile=false ;;
  *) echo "Kies phone, large, small of laptop"; exit 1 ;;
esac
case ${screen##*-} in light | dark) ;; *) echo "Kies light of dark"; exit 1 ;; esac

log="$(date +%T) $command $*"
case $command in
  open)
    cat >config.json <<JSON
{"browser":{"browserName":"chromium","launchOptions":{"headless":true},"contextOptions":{
"viewport":{"width":$width,"height":$height},"deviceScaleFactor":2,"isMobile":$mobile,"hasTouch":$mobile,
"colorScheme":"${screen##*-}","locale":"nl-NL","timezoneId":"Europe/Amsterdam"}},"outputDir":"$dir/snapshots"}
JSON
    hand open --config=config.json about:blank >/dev/null
    # This browser looks like a person's, so keep its visits out of the usage numbers.
    hand route "**/api/stats" --status=204 >/dev/null
    if [ -n "${COACH_URL:-}" ]; then
      origin=${COACH_URL%%\?*}
      hand run-code "async page => {
        await page.context().request.get('$COACH_URL');
        await page.context().route('**/api/coach{,/answer}', async route => {
          const path = route.request().url().split('/api/')[1];
          const answer = await page.context().request.post('${origin%/}/api/' + path, { data: route.request().postDataJSON() });
          await route.fulfill({ response: answer });
        });
      }" >/dev/null
    fi
    hand goto "${1:-http://localhost:3100}"
    ;;
  look)
    name=$(printf %03d $(($(ls ./*.png 2>/dev/null | wc -l) + 1)))-${1:-screen}.png
    shift || true
    hand screenshot "$@" --hires --filename="$name" >said.txt || { cat said.txt; exit 1; }
    [ -s "$name" ] || { cat said.txt; exit 1; }
    # Which version this was. A preview on Vercel is not the build of this folder.
    cp "${TMPDIR:-/tmp}/luktie-play/built.json" "$out/built.json" 2>/dev/null || true
    echo "$dir/$name"
    ;;
  *) hand "$command" "$@" ;;
esac
echo "$log" >>actions.log
