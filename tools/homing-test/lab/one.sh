#!/bin/sh
# one.sh フォルダ 試験 引数… → out/k_試験_引数 (1件を走らせ、かかった秒を times.txt へ)
A=$(date +%s); L=$(cd "$(dirname "$0")" && pwd); D=$1; T=$2; shift 2
N=$(echo "k_$T $*" | tr ' /' '__'); cd "$L/$D" || exit 1
node "$T.js" "$@" > "$L/out/$N" 2>&1
echo "$(( $(date +%s)-A )) $T $*" >> "$L/times.txt"
