#!/bin/bash
# renderiza los vídeos uno tras otro (cada uno usa los cuatro núcleos): ./cola.sh v2_bertrand v3_rutherford …
# si existe build/<vídeo>.placa, la simulación se está haciendo aparte: espera a que ponga «hecha» y solo rotula
cd "$(dirname "$0")"; for v in "$@"; do m=""; p=build/$v.placa
  if [ -f $p ]; then while grep -q "en curso" $p; do sleep 2; done; grep -q hecha $p && m=rotula; rm -f $p; fi
  python3 $v.py $m > build/$v.log 2>&1 || echo "FALLO $v"; tail -1 build/$v.log; done
