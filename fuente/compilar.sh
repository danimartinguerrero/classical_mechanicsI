#!/usr/bin/env bash
# Uso: compilar.sh tema4 [claro|oscuro] [extra-tex]   -> build/<tema>-<modo>.pdf  (dos o tres pasadas)
set -u; cd "$(dirname "$0")"; mkdir -p build
T=$1; M=${2:-oscuro}; X=${3:-}; J=${4:-$T-$M}
[ "$M" = claro ] && X="\\def\\modoclaro{1}$X"
for i in $(seq ${P:-3}); do
  lualatex -interaction=nonstopmode -halt-on-error -output-directory=build -jobname="$J" "$X\\input{$T.tex}" > build/$J.salida 2>&1 || { grep -nE -A6 '^!|Error' build/$J.salida | head -40; exit 1; }
  grep -qE 'Rerun to get|undefined references|Label\(s\) may have changed' build/$J.log || [ $i = 1 ] || break
done
echo "$J: $(grep -oE 'Output written.*\(([0-9]+) pages' build/$J.salida | grep -oE '[0-9]+ pages')"
grep -E 'Overfull \\[hv]box \(([1-9]|[0-9]{2,})[0-9.]*pt|undefined|multiply defined|Font Warning' build/$J.log | sort | uniq -c | head -${N:-25}
