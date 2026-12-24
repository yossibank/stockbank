#!/bin/bash
# 計算と画面を確かめる。Chrome を画面なしで動かし、幅ごとに並べて流す
set -u
cd "$(dirname "$0")/.."
chrome=${CHROME:-$(command -v google-chrome || echo "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")}
tmp=$(mktemp -d)
trap 'kill $server 2>/dev/null; rm -rf "$tmp"' EXIT
fail=0
for f in site/js/*.js site/js/ch/*.js site/book/*.js; do node --check "$f" || fail=1; done
node tests/chapters.js || fail=1
port=${PORT:-8765}
python3 -m http.server "$port" --bind 127.0.0.1 >/dev/null 2>&1 & server=$!
sleep 1
pids=()
for part in 360 390 700 1280 ops book360 book1280; do
  page=screens; [[ $part == book* ]] && page=book
  "$chrome" --headless=new --disable-gpu --no-first-run --user-data-dir="$tmp/$part" --virtual-time-budget=60000 --timeout=45000 \
    --dump-dom "http://127.0.0.1:$port/tests/$page.html?part=$part" >"$tmp/$part.html" 2>/dev/null & pids+=($!)
done
node tests/realtime.js "$chrome" "http://127.0.0.1:$port/tests/book.html?part=bookread" "$tmp/bookread" >"$tmp/bookread.html" & pids+=($!)
( sleep 50; kill "${pids[@]}" 2>/dev/null ) & guard=$!
wait "${pids[@]}"
kill $guard 2>/dev/null
for part in 360 390 700 1280 ops book360 book1280 bookread; do
  perl -0ne 'print $1 if /<pre id="o">(.*?)<\/pre>/s' "$tmp/$part.html" >"$tmp/$part.txt"; echo >>"$tmp/$part.txt"
  if ! grep -q '^OK' "$tmp/$part.txt" || grep -Eq '^(NG|ERR|EXC)' "$tmp/$part.txt"; then fail=1; echo "NG 画面 $part"; cat "$tmp/$part.txt"; else echo "OK 画面 $part $(grep -c '^OK' "$tmp/$part.txt") 件"; fi
done
exit $fail
