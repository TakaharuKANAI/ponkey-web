#!/bin/sh
# HOMING の全体試験 (音は出ない)。 sh tools/homing-test/run.sh [比べる版 (既定 origin/main)] [並列の数 (既定 5)]
S=$(cd "$(dirname "$0")" && pwd); R=$(cd "$S/../.." && pwd); REF=${1:-origin/main}; P=${2:-5}
mkdir -p "$S/shots"; rm -rf "$S/old19"; mkdir -p "$S/old19"; for f in homing.html ponkey.js play.js game.js; do git -C "$R" show "$REF:$f" > "$S/old19/$f" || exit 1; done
rm -rf "$S/lab/prev"; test -d "$S/lab/out" && mv "$S/lab/out" "$S/lab/prev"; mkdir "$S/lab/out"; : > "$S/lab/times.txt"
# 実ブラウザの確認は 8742 番の手元サーバーを使う。自分で立てた時だけ、終わりに止める
curl -s -o /dev/null http://127.0.0.1:8742/homing.html || { (cd "$R" && exec python3 -m http.server 8742 --bind 127.0.0.1 >/dev/null 2>&1) & SV=$!; sleep 1; }
(node "$S/keys.mjs" 1 > "$S/keys.txt" 2>&1) & K=$!
(cd "$S" && node monkey.mjs 390 844 m1 dusk 1 > monkey.txt 2>&1) & M=$!
xargs -P"$P" -L1 sh "$S/lab/one.sh" < "$S/lab/jobs"; wait $K $M; test -n "$SV" && kill $SV
echo "$(wc -l < "$S/lab/jobs") 件 / 出力 $(ls "$S/lab/out" | wc -l)"; grep 'Esc\|エラー\|はみ出し 縦 [1-9]' "$S/keys.txt"; tail -1 "$S/monkey.txt" | cut -c1-120
cd "$S/lab/out"; test -d ../prev && { echo "=== 前の回と違う出力"; for f in *; do cmp -s "$f" "../prev/$f" || echo "$f"; done; }
echo "=== 失敗"; grep -q "^エラー \[\]" "$S/keys.txt" || { echo "✗ キー操作の確認が最後まで終わっていない"; tail -5 "$S/keys.txt"; }; grep -q "エラー \[\]" "$S/monkey.txt" || echo "✗ でたらめ操作の確認が最後まで終わっていない"; grep -l "Error:" *; grep -h "✗\|往復NG\|一致 false\|音同じ false\|エラー[1-9]\|エラー [1-9]\|err [1-9]" * | cut -c1-160; for f in *; do test -s "$f" || echo "空 $f"; done
