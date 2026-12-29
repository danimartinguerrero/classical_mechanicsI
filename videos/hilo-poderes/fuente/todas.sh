# Graba todas las tomas. KATEX=<carpeta dist de katex 0.16.9> bash todas.sh <carpeta>
cd "$(dirname "$0")" && node graba.js "$1" nombres rotulo muro espejo agujero lenta foto portada pauli nuevos \
  fx@tesla,schrodinger,noether,hamilton,laplace,hilbert,euler,heisenberg,faraday,lorentz,galileo,curie,newton,kepler,maxwell,lagrange,kovalevskaya,dirac \
  nu@carnot,joule,clausius,kelvin,gibbs,planck,pascal,arquimedes,copernico,clairaut,coulomb,payne,rutherford,bohr,born,wu,meitner,fermi,higgs,feynman,poincare,rubin,oppenheimer,hawking
