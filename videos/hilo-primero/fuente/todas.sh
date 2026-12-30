# Graba todas las tomas con la grabadora del hilo de los poderes. SITIO=<copia de eppursicroa.github.io> KATEX=<su libre/katex> bash todas.sh <carpeta>
cd "$(dirname "$0")" && TOMAS="$PWD" node ../../hilo-poderes/fuente/graba.js "$1" dorsos modelos banda1 suma salto rueda \
  lluvia gcarta gexamen gruleta gsalto perfil otro rana2 banda2 \
  logros maquina rev@fourier,euclides,agnesi quieta banda3 \
  muro adivina rotulo4 po@leibniz,grassmann,green,agnesi,fourier,stokes,euclides,hipatia,riemann,germain,taylor,cauchy
