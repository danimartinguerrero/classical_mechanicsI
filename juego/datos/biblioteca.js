// La colección de la Biblioteca Antigua: ocho libros. Cada línea es una carta: clave | nombre | periodo | dato | texto.
// El periodo es lo que tarda en salir: d diaria, l lunar, a anual, s secular. El orden no se toca: cada carta se guarda por su puesto, así que lo nuevo va al final de su libro.
const LIBROS = (() => {
  const R = String.raw, L = [];
  const libro = (id, n, s, tono, txt) => L.push({ id, n, s, tono, C: txt.trim().split('\n').map(l => { const [k, n, p, d, t] = l.split('|'); return { k, n, p, d, t }; }) });
  libro('efemerides', 'Efemérides', 'Sesenta días que cambiaron algo', '#b8343c', R`
0101|Nace un planeta, y luego no|l|1 de enero de 1801|Piazzi estrena el siglo encontrando Ceres. Se le pierde detrás del Sol y Gauss, con 24 años, le dice dónde mirar. Fue planeta medio siglo.
0104|Nace Isaac Newton|l|4 de enero de 1643|Cabía en una jarra. En Inglaterra aún era el día de Navidad de 1642, porque iban con otro calendario. La manzana tardó veintitrés años más.
0107|Las lunas de Júpiter|a|7 de enero de 1610|Galileo ve tres estrellitas en fila junto a Júpiter. El 13 son cuatro y se han movido. Ya hay algo que no gira alrededor de la Tierra.
0110|La Luna contesta|d|10 de enero de 1946|Le mandan un pulso de radar y el eco vuelve a los dos segundos y medio. Es la primera vez que tocamos otro mundo, aunque sea de rebote.
0127|La bombilla|d|27 de enero de 1880|Le dan a Edison la patente. Antes hubo más de veinte bombillas de otros; la gracia de la suya es que duraba.
0203|El péndulo de Foucault|l|3 de febrero de 1851|«Están invitados a ver girar la Tierra.» El péndulo no cambia de plano: es el suelo el que da la vuelta. En París, en casi 32 horas.
0206|Golf en la Luna|d|6 de febrero de 1971|Alan Shepard saca un hierro 6 del traje y da a una bola con una mano. «¡Millas y millas!», dijo. Medido después: 37 metros.
0214|El punto azul pálido|l|14 de febrero de 1990|La Voyager 1 se gira a 6000 millones de kilómetros y nos hace una foto. Salimos todos. Ocupamos menos de un píxel.
0223|Una supernova en la puerta|d|23 de febrero de 1987|Dos docenas de neutrinos llegan a la Tierra horas antes que la luz. Habían salido hace 168 000 años y traían la noticia.
0228|El efecto Raman|d|28 de febrero de 1928|Raman miraba el mar desde un barco y quiso saber por qué es azul. Por eso hoy es el Día de la Ciencia en la India.
0310|El teléfono|d|10 de marzo de 1876|«Señor Watson, venga, quiero verlo.» Fue la primera frase por teléfono y Watson estaba en la habitación de al lado.
0314|El día de π|a|14 de marzo|Porque en inglés se escribe 3/14. Una rueda de un metro de diámetro avanza π metros en cada vuelta. También es el cumpleaños de Einstein.
0316|El cohete de Goddard|d|16 de marzo de 1926|Dos segundos y medio de vuelo, en la granja de su tía, hasta un campo de coles. Así empezó el viaje a la Luna.
0320|La pila de Volta|l|20 de marzo de 1800|Discos de cobre y cinc con cartón mojado entre medias. Volta lo cuenta en una carta y, por primera vez, la corriente no se acaba en un chispazo.
0330|El polígono de 17 lados|l|30 de marzo de 1796|Gauss, con 18 años, demuestra que se puede hacer con regla y compás. Nadie lo había conseguido desde los griegos. Ese día eligió las matemáticas.
0408|Resistencia cero|d|8 de abril de 1911|Kamerlingh Onnes enfría mercurio a 4,2 kelvin y apunta: «prácticamente cero». Había visto el primer superconductor.
0410|La foto de un agujero negro|a|10 de abril de 2019|Ocho radiotelescopios repartidos por el mundo hacen de uno solo. Lo que brilla no es el agujero: es lo que está a punto de caerse.
0412|Gagarin|l|12 de abril de 1961|«¡Poyéjali!», o sea, «¡Vámonos!». Una vuelta a la Tierra en 108 minutos. Bajó en paracaídas, y por su cuenta.
0421|Ørsted y la brújula|l|21 de abril de 1820|En mitad de una clase, la corriente mueve la aguja. Acaban de juntarse la electricidad y el magnetismo. Los alumnos ni se enteraron.
0430|El electrón|d|30 de abril de 1897|Thomson anuncia que dentro del átomo hay algo más pequeño. Lo llama «corpúsculo». El nombre no cuajó; lo demás, sí.
0508|Las semiesferas de Magdeburgo|l|8 de mayo de 1654|Von Guericke junta dos medias bolas, saca el aire y engancha caballos a cada lado. No pueden. No tiraban contra él: tiraban contra la atmósfera.
0515|La tercera ley de Kepler|l|15 de mayo de 1618|La había tenido en marzo y la descartó por un error de cálculo. Hoy le vuelve a salir: el periodo al cuadrado va con la distancia al cubo.
0516|El primer láser|d|16 de mayo de 1960|Una barra de rubí y un flash. Una revista rechazó el artículo y lo llamaron «una solución en busca de un problema». Lo encontró.
0529|El eclipse de Eddington|a|29 de mayo de 1919|Desde la isla de Príncipe, entre nubes, mide que las estrellas junto al Sol están corridas. El espacio se curva. Einstein se levanta famoso.
0530|La última noche de Galois|d|30 de mayo de 1832|Tiene veinte años y un duelo al amanecer. Escribe su álgebra a toda prisa y en el margen pone: «No tengo tiempo». Se publicó catorce años después.
0604|El globo de los Montgolfier|d|4 de junio de 1783|Quemaron paja y lana creyendo que habían encontrado un gas nuevo. Era aire caliente. Subió igual.
0606|El tránsito de Venus|s|6 de junio de 2012|Venus pasa por delante del Sol. Así se midió el sistema solar, y no volverá a pasar hasta diciembre de 2117.
0621|Eratóstenes mide la Tierra|d|Hacia el 240 a. C.|Un pozo sin sombra, un palo con ella y siete grados de diferencia. Midió el mundo sin salir de la biblioteca.
0622|Eppur si muove|s|22 de junio de 1633|Galileo jura de rodillas que la Tierra está quieta. No hay pruebas de que dijera la frase. De que la Tierra se mueve, sí.
0623|El último teorema de Fermat|d|23 de junio de 1993|Wiles acaba tres días de charla con «Creo que lo dejo aquí». Llevaba 356 años abierto. Tenía un fallo, y arreglarlo le costó otro año.
0704|El bosón de Higgs|d|4 de julio de 2012|Lo anuncian en el CERN y a Peter Higgs se le escapa una lágrima. Lo había escrito 48 años antes.
0705|Los Principia|a|5 de julio de 1687|La Royal Society se había gastado el dinero en un libro de peces que no se vendió. Halley pagó el de Newton de su bolsillo.
0717|El aire acondicionado|d|17 de julio de 1902|Carrier no quería refrescar a nadie: era para que el papel de una imprenta de Brooklyn no se arrugara con la humedad.
0720|La Luna|a|20 de julio de 1969|En España ya era la madrugada del 21. Sin viento ni lluvia, las huellas seguirán ahí millones de años.
0722|El otro día de π|d|22 de julio|22/7 se acerca más a π que 3,14. Arquímedes lo sacó con polígonos de 96 lados, y sin calculadora.
0802|El eclipse de Cádiz|s|2 de agosto de 2027|Totalidad en Cádiz, Málaga, Ceuta y Melilla. Es el único pronóstico de esta casa que va con segundos. Con gafas homologadas, siempre.
0807|Los rayos cósmicos|d|7 de agosto de 1912|Victor Hess sube en globo a 5300 metros con tres aparatos. Cuanto más alto, más radiación: no venía del suelo, venía del cielo.
0812|Las perseidas|a|12 de agosto|Arenilla del cometa Swift-Tuttle a 59 kilómetros por segundo. Cada una dura lo que un deseo. Aquí, además, sirven de moneda.
0817|Oro en el cielo|l|17 de agosto de 2017|Chocan dos estrellas de neutrones a 130 millones de años luz. La luz llega 1,7 segundos después de la onda y deja varias Tierras de oro.
0826|Los puentes de Königsberg|d|26 de agosto de 1735|¿Se pueden cruzar los siete sin repetir? Euler dice que no y por qué. De un paseo imposible salió la teoría de grafos.
0901|La tormenta de Carrington|d|1 de septiembre de 1859|Una llamarada del Sol llega en 17 horas. Auroras en el Caribe y telégrafos que dan calambre. Hoy sería un gran apagón.
0905|La Voyager 1|l|5 de septiembre de 1977|Lleva un disco de oro con saludos en 55 idiomas, Bach y Chuck Berry. Es lo más lejos que ha llegado algo nuestro.
0914|La primera onda gravitacional|a|14 de septiembre de 2015|Dos agujeros negros chocan a 1300 millones de años luz y aquí todo tiembla cientos de veces menos que un protón. Lo midieron.
0923|Neptuno, a lápiz|d|23 de septiembre de 1846|Le Verrier manda por carta dónde tiene que estar. Galle lo encuentra esa misma noche, a menos de un grado.
0927|E = mc²|l|27 de septiembre de 1905|Tres páginas, casi una nota al pie de otro artículo. El Sol lo aplica a diario: pierde cuatro millones de toneladas por segundo.
1004|El Sputnik|d|4 de octubre de 1957|Una bola de 58 centímetros que hacía bip. Solo bip, tres semanas. El mundo entero se puso a estudiar Física.
1005|El día que no existió|s|5 de octubre de 1582|Del jueves 4 se pasó al viernes 15 para arreglar el calendario. Santa Teresa murió el 4, en Alba de Tormes, y la enterraron al día siguiente: el 15.
1014|La barrera del sonido|d|14 de octubre de 1947|Chuck Yeager la rompe en un avión naranja, con dos costillas rotas de caerse de un caballo. No se lo dijo a casi nadie.
1016|Los cuaterniones|l|16 de octubre de 1843|A Hamilton le vienen paseando y los graba con una navaja en un puente de Dublín. La placa sigue allí; la navaja, no.
1029|El signo de la integral|l|29 de octubre de 1675|Leibniz escribe por primera vez ∫, una ese estirada, de «suma». Apuntó que sería útil. Se quedó corto.
1107|Nace Marie Curie|l|7 de noviembre de 1867|Removió toneladas de mineral en un cobertizo para sacar una décima de gramo de radio. Sus cuadernos aún son radiactivos.
1108|Los rayos X|l|8 de noviembre de 1895|Röntgen no sabe qué son y los llama X. En diciembre radiografía la mano de Anna Bertha, con anillo. A ella no le hizo gracia.
1111|La estrella nueva de Tycho|s|11 de noviembre de 1572|Había una estrella donde no la había. Tycho preguntó a los criados si también la veían. El cielo, que no cambiaba nunca, había cambiado.
1123|El día de Fibonacci|d|23 de noviembre|1, 1, 2, 3. Cada número es la suma de los dos anteriores, y un girasol coloca así las pipas para que no sobre hueco.
1128|El primer púlsar|a|28 de noviembre de 1967|Jocelyn Bell ve un pulso cada 1,34 segundos. Lo apuntaron como LGM-1, «hombrecillos verdes». El Nobel se lo dieron a su director.
1207|No caben en una lista|d|7 de diciembre de 1873|Cantor demuestra que hay infinitos más grandes que otros. Cambia una cifra en cada fila y te sale un número que no está.
1214|Nace la cuántica|d|14 de diciembre de 1900|Planck propone que la energía va a saltos. Dijo que fue «un acto de desesperación». Le salió todo el siglo XX.
1222|La lotería|d|22 de diciembre|El Gordo es un número entre cien mil. La esperanza matemática es negativa. La otra, no.
1224|Sale la Tierra|a|24 de diciembre de 1968|Los del Apolo 8 iban a fotografiar la Luna y por la ventanilla apareció la Tierra. «¿Tienes un carrete en color, Jim?»
1231|El segundo de más|a|31 de diciembre de 2016|Las 23:59:60, hora universal. La Tierra no gira como un reloj y de vez en cuando hay que esperarla. Ha sido, de momento, el último.`);
  libro('cielo', 'El cielo', 'Las 88 constelaciones, con sus estrellas en su sitio', '#2f4fb0', R`
And|Andrómeda|a|Andromeda|Encadenada a una roca porque su madre presumía demasiado. Aquí está la galaxia más lejana que se ve bien a simple vista: a 2,5 millones de años luz.
Ant|Máquina Neumática|d|Antlia|Lacaille llenó el cielo del sur de aparatos. Esta es una bomba de vacío. No parece una bomba de vacío.
Aps|Ave del Paraíso|d|Apus|Significa «sin pies»: las primeras llegaron a Europa disecadas y sin patas, y se creyó que nunca se posaban.
Aqr|Acuario|l|Aquarius|Del cántaro sale agua y, por ahí abajo, la nebulosa de la Hélice. Neptuno se dejó ver por esta zona en 1846, donde decían las cuentas.
Aql|Águila|l|Aquila|Su estrella, Altair, da una vuelta sobre sí misma en menos de diez horas y por eso está achatada. El Sol tarda casi un mes.
Ara|Altar|d|Ara|Aquí juraron los dioses antes de ir contra los titanes. Desde Salamanca queda casi entero debajo del horizonte.
Ari|Carnero|d|Aries|Hace dos mil años el Sol estaba aquí al empezar la primavera. Ahora está en Peces: el eje de la Tierra cabecea.
Aur|Cochero|l|Auriga|Capella, su estrella más brillante, son cuatro: dos gigantes amarillas que bailan juntas y dos enanas rojas que miran de lejos.
Boo|Boyero|l|Bootes|Sigue la curva del mango del Carro y llegas a Arturo, la estrella más brillante de la mitad norte del cielo.
Cae|Cincel|d|Caelum|El buril de un grabador, otra idea de Lacaille. Es de las más pequeñas y de las más apagadas. Arte menor.
Cam|Jirafa|d|Camelopardalis|Camello por el cuello y leopardo por las manchas. Así explicaban una jirafa antes de las fotos.
Cnc|Cangrejo|d|Cancer|La más apagada del Zodiaco, pero guarda el Pesebre: unas mil estrellas que a simple vista son una nubecilla.
CVn|Lebreles|d|Canes Venatici|Dos perros de caza que añadió Hevelius en el siglo XVII. Dentro está la galaxia del Remolino.
CMa|Perro Mayor|a|Canis Major|Aquí está Sirio, la más brillante de la noche. «Canícula» viene de ella: la perrita que salía con el Sol en verano.
CMi|Perro Menor|d|Canis Minor|Dos estrellas y ya es un perro. Hay quien ha hecho carrera con menos.
Cap|Capricornio|d|Capricornus|Mitad cabra y mitad pez. El dios Pan se tiró al río a medio transformar, y así se quedó.
Car|Carina|l|Carina|La quilla del barco de los argonautas. Canopo, la segunda estrella más brillante, ha guiado a marinos y a sondas espaciales.
Cas|Casiopea|a|Cassiopeia|La W del cielo. Una reina tan presumida que la sentaron en un trono que pasa media noche boca abajo.
Cen|Centauro|l|Centaurus|En una pata tiene Alfa Centauri, el sistema más cercano al Sol: cuatro años y pico a la velocidad de la luz.
Cep|Cefeo|d|Cepheus|Delta Cephei late cada cinco días y pico. De estrellas como ella sacó Henrietta Leavitt la regla para medir el universo.
Cet|Ballena|d|Cetus|Su estrella Mira, «la maravillosa», aparece y desaparece cada once meses. Fue de las primeras a las que pillaron.
Cha|Camaleón|d|Chamaeleon|Un camaleón pegado al polo sur celeste. Se le da bien lo suyo: casi nadie lo encuentra.
Cir|Compás|d|Circinus|El de dibujar, no el de navegar. Está junto a la Escuadra: alguien echaba de menos la mesa.
Col|Paloma|d|Columba|La de Noé. Una de sus estrellas huye de Orión a más de cien kilómetros por segundo.
Com|Pelo de Berenice|l|Coma Berenices|La melena que una reina de Egipto ofreció por la vuelta de su marido. Desapareció del templo y un astrónomo juró que estaba en el cielo.
CrA|Corona Austral|d|Corona Australis|La corona pobre, a los pies de Sagitario. Dentro hay una nube de polvo donde se están haciendo estrellas.
CrB|Corona Boreal|l|Corona Borealis|Una de sus estrellas estalla cada ochenta años, más o menos, y se ve a simple vista. Lo hizo en 1866 y en 1946.
Crv|Cuervo|d|Corvus|Apolo lo mandó a por agua y se entretuvo con unos higos. Volvió tarde, con una excusa y una culebra. Ahí siguen los tres.
Crt|Copa|d|Crater|La del encargo del Cuervo. La tiene al lado, llena, y no le dejan beber.
Cru|Cruz del Sur|a|Crux|La más pequeña de las 88 y la más famosa del sur. Si estiras el palo largo unas cuatro veces y media, llegas al polo.
Cyg|Cisne|a|Cygnus|Vuela por la Vía Láctea. En la cola, Deneb; en el pico, Albireo; y en el cuello, el primer agujero negro que convenció a casi todos.
Del|Delfín|d|Delphinus|Dos de sus estrellas se llaman Sualocin y Rotanev. Léelas al revés: es el ayudante del observatorio que hizo el catálogo.
Dor|Pez Dorado|d|Dorado|Un dorado de mar, no el de la pecera. En su esquina está la Gran Nube de Magallanes, que es otra galaxia.
Dra|Dragón|l|Draco|Cuando se levantaban las pirámides, la estrella polar era suya: Thuban. El norte también se muda.
Equ|Caballito|d|Equuleus|La segunda más pequeña. Solo asoma la cabeza, por detrás de Pegaso.
Eri|Erídano|d|Eridanus|Un río que nace a los pies de Orión y baja muy al sur. Termina en Achernar, que significa justo eso: «el final del río».
For|Horno|d|Fornax|Un horno de química. En un trocito que parecía vacío, el Hubble contó unas diez mil galaxias.
Gem|Gemelos|l|Gemini|Cástor y Pólux. Parecen iguales, pero Pólux es una gigante sola y Cástor son seis estrellas.
Gru|Grulla|d|Grus|La dibujaron a finales del siglo XVI, cuando los barcos holandeses volvieron con el cielo del sur apuntado.
Her|Hércules|d|Hercules|Lleva M13, un cúmulo con cientos de miles de estrellas. En 1974 le mandamos un mensaje. Llega dentro de unos 25 000 años.
Hor|Reloj|d|Horologium|Un reloj de péndulo, de cuando no había nada más preciso. Desde aquí no se oye.
Hya|Hidra|d|Hydra|La más grande: tarda más de seis horas en salir entera. Su única estrella que llama la atención es Alphard, «la solitaria».
Hyi|Hidra Macho|d|Hydrus|La otra, la del sur. Esta es una simple culebra de agua y cabe en un rincón.
Ind|Indio|d|Indus|Épsilon Indi está a menos de doce años luz y corre tanto por el cielo que algún día se saldrá del dibujo.
Lac|Lagarto|d|Lacerta|BL Lacertae parecía una estrella variable. Era el centro de otra galaxia, con un chorro apuntándonos.
Leo|León|l|Leo|De los pocos que se parecen a su nombre. Su corazón es Régulo, y cada 33 años, más o menos, suelta una lluvia de estrellas de las gordas.
LMi|León Menor|d|Leo Minor|No tiene estrella alfa: a quien puso las letras se le olvidó. Beta sí hay.
Lep|Conejo|d|Lepus|Está a los pies del cazador Orión y delante de su perro. Ha elegido mal sitio.
Lib|Balanza|d|Libra|Antes eran las pinzas del Escorpión y sus estrellas aún se llaman así: Zubenelgenubi y Zubeneschamali. Suerte al decirlas.
Lup|Lobo|d|Lupus|En 1006 estalló aquí la estrella más brillante de la que hay noticia. Se veía de día.
Lyn|Lince|d|Lynx|Hevelius la llamó así porque hace falta vista de lince para dar con ella.
Lyr|Lira|a|Lyra|La de Orfeo. Vega fue la estrella polar hace unos 14 000 años y lo volverá a ser dentro de unos 12 000.
Men|Mesa|d|Mensa|La montaña de Ciudad del Cabo. Es la más apagada de las 88, pero con nube y todo: la de Magallanes.
Mic|Microscopio|d|Microscopium|Un microscopio que solo se ve con telescopio. Lacaille iba sobrado.
Mon|Unicornio|d|Monoceros|Casi invisible, como buen unicornio. Aquí está la nebulosa Roseta.
Mus|Mosca|d|Musca|Antes fue una abeja. Está pegada a la Cruz del Sur, molestando.
Nor|Escuadra|d|Norma|La del delineante. No tiene alfa ni beta y aun así se llama Norma.
Oct|Octante|d|Octans|El sur también tiene estrella polar, Sigma Octantis, pero se ve tan poco que los marinos preferían la Cruz.
Oph|Ofiuco|l|Ophiuchus|El Sol pasa por aquí a primeros de diciembre. El horóscopo aún no se ha dado por enterado.
Ori|Orión|s|Orion|El cazador. Tres estrellas en fila hacen el cinturón; Betelgeuse, el hombro; y en la espada hay una nube donde ahora mismo nacen estrellas.
Pav|Pavo|d|Pavo|Pavo real, se entiende. Su estrella principal se llama Peacock porque la aviación británica necesitaba un nombre para navegar.
Peg|Pegaso|l|Pegasus|Un cuadrado enorme que en otoño se ve desde cualquier sitio. En 51 Pegasi apareció el primer planeta de otra estrella como el Sol.
Per|Perseo|l|Perseus|De aquí salen las perseidas. Y aquí parpadea Algol, «el demonio», cada tres días: una estrella tapa a otra.
Phe|Fénix|d|Phoenix|Renace de sus cenizas cada noche, pero por el sur y muy bajito. Su estrella principal es Ankaa.
Pic|Caballete del Pintor|d|Pictor|Beta Pictoris tiene alrededor un disco de polvo donde se han visto planetas recién hechos. El cuadro está a medias.
Psc|Peces|d|Pisces|Dos peces atados por la cola. El primer día de primavera el Sol está aquí, y no en Aries.
PsA|Pez Austral|d|Piscis Austrinus|Se bebe el agua que derrama Acuario. Su estrella es Fomalhaut, que quiere decir «boca del pez».
Pup|Popa|d|Puppis|La parte de atrás del barco de los argonautas. Lo partieron en tres porque era demasiado barco.
Pyx|Brújula|d|Pyxis|Está junto al barco de los argonautas, que no la llevaban: la brújula llegó a Europa más de dos mil años después.
Ret|Retículo|d|Reticulum|La rejilla del ocular con la que Lacaille medía las estrellas. Hizo una constelación de su propia regla.
Sge|Flecha|d|Sagitta|De las más pequeñas y de las pocas que parecen lo que son. Quién la disparó depende de a quién preguntes.
Sgr|Sagitario|a|Sagittarius|Parece una tetera y del pitorro sale la Vía Láctea. Por ahí está el centro de la galaxia, con su agujero negro.
Sco|Escorpión|a|Scorpius|Antares es «el rival de Marte», por lo roja. En el sitio del Sol se habría tragado a la Tierra.
Scl|Escultor|d|Sculptor|Aquí está el polo sur de la galaxia. Como no hay polvo en medio, se ven muchas otras.
Sct|Escudo|d|Scutum|Lo pusieron por una batalla, la de Viena de 1683. Dentro está el cúmulo del Pato Salvaje.
Ser|Serpiente|d|Serpens|La única partida en dos: la cabeza a un lado de Ofiuco y la cola al otro. En la cola están los Pilares de la Creación.
Sex|Sextante|d|Sextans|A Hevelius se le quemó el suyo en 1679 con todo el observatorio. Este lo puso donde no ardiera.
Tau|Toro|a|Taurus|El ojo es Aldebarán; en el lomo, las Pléyades; y en la punta de un cuerno, lo que queda de la estrella que estalló en 1054.
Tel|Telescopio|d|Telescopium|Al telescopio le dedicaron un trozo de cielo donde apenas hay nada que mirar.
Tri|Triángulo|d|Triangulum|Tres estrellas, un triángulo. Como definición no admite pegas. Al lado tiene M33, la tercera galaxia del barrio.
TrA|Triángulo Austral|d|Triangulum Australe|El del sur. Con tres puntos que no estén en fila, siempre sale.
Tuc|Tucán|d|Tucana|Lleva la Pequeña Nube de Magallanes y uno de los cúmulos más brillantes del cielo. No está mal para un tucán.
UMa|Osa Mayor|a|Ursa Major|El Carro es solo un trozo de la osa. Sus dos estrellas de delante apuntan a la Polar, cinco veces más allá.
UMi|Osa Menor|a|Ursa Minor|En la punta de la cola está la Polar. No es la más brillante del cielo, pero es la única que no se mueve. Casi.
Vel|Vela|d|Vela|Las velas del barco de los argonautas. Aquí hay un púlsar que da once vueltas por segundo.
Vir|Virgen|l|Virgo|Lleva una espiga en la mano, que es su estrella. Detrás hay un cúmulo con más de mil galaxias.
Vol|Pez Volador|d|Volans|Los marineros los veían saltar junto al barco. Alguno debió de pasarse.
Vul|Zorro|d|Vulpecula|Se llamaba «el zorro y la oca». La oca ya no está. Aquí se oyó el primer púlsar.`);
  libro('astros', 'Astros', 'De aquí al lado hasta el principio', '#5b3a9c', R`
sol|El Sol|a|Estrella · a 8 minutos luz|Una estrella normalita que cada segundo convierte en luz cuatro millones de toneladas de sí misma. Le queda para unos 5000 millones de años.
mercurio|Mercurio|d|Planeta|Su día dura dos de sus años. De día, 430 grados; de noche, 180 bajo cero. No tiene aire que reparta.
venus|Venus|d|Planeta|El más caliente, aunque no sea el primero: 465 grados por efecto invernadero. Y gira al revés que casi todos.
tierra|La Tierra|d|Planeta|De momento, el único sitio con ranas. Se mueve a 30 kilómetros por segundo alrededor del Sol, y aun así.
luna|La Luna|d|Satélite de la Tierra|Se aleja 3,8 centímetros al año. Lo sabemos porque los del Apolo dejaron espejos y aún les disparamos láseres.
marte|Marte|d|Planeta|Rojo de óxido. Tiene el volcán más alto que se conoce, unos 22 kilómetros, y más robots que habitantes.
jupiter|Júpiter|l|Planeta|Pesa más del doble que todos los demás planetas juntos. La mancha roja es una tormenta más ancha que la Tierra.
saturno|Saturno|a|Planeta|Los anillos son hielo y miden unos 280 000 kilómetros de ancho y, casi en todas partes, menos de cien metros de grueso.
urano|Urano|d|Planeta|Rueda tumbado: su eje está casi en el plano de la órbita. Cada polo pasa 42 años de día y 42 de noche.
neptuno|Neptuno|l|Planeta|Se encontró con lápiz y papel antes que con el telescopio. Tiene vientos de unos 2000 kilómetros por hora.
pluton|Plutón|l|Planeta enano|Dejó de ser planeta en 2006. Tiene un corazón de hielo de unos mil kilómetros, por si querías sentirte mal.
ceres|Ceres|d|Planeta enano|Lo más grande del cinturón de asteroides. Las manchas blancas son sal, de una salmuera que salió de dentro.
io|Ío|d|Luna de Júpiter|Júpiter la estira y la encoge en cada vuelta hasta fundirla por dentro. Es el sitio con más volcanes que conocemos.
europa|Europa|l|Luna de Júpiter|Debajo del hielo agrietado hay un océano con más agua que todos los nuestros. Es de los mejores sitios para buscar vida.
encelado|Encélado|l|Luna de Saturno|Echa géiseres de agua salada por el polo sur, y de ahí sale uno de los anillos de Saturno.
titan|Titán|d|Luna de Saturno|Tiene atmósfera, ríos y mares, pero de metano. En 2005 una sonda se posó allí y aguantó más de una hora mandando datos.
ganimedes|Ganímedes|d|Luna de Júpiter|La luna más grande del sistema solar: más ancha que Mercurio. Es la única con campo magnético propio.
triton|Tritón|d|Luna de Neptuno|Gira al revés que su planeta: no nació allí, la atraparon. Algún día se acercará demasiado y será un anillo.
halley|El cometa Halley|a|Cometa · vuelve cada 76 años|Halley calculó que volvería y no vivió para verlo. Volvió. La próxima, en 2061. Apúntatelo.
asteroides|El cinturón de asteroides|d|Entre Marte y Júpiter|En las películas hay que esquivarlos. En realidad están tan separados que las sondas lo cruzan sin ver ninguno.
oort|La nube de Oort|d|El borde del sistema solar|De ahí vienen los cometas largos. Nadie la ha visto: se dedujo de por dónde llegan.
oumuamua|ʻOumuamua|l|De fuera · 2017|El primer visitante de otra estrella que pillamos pasando. Ya se iba cuando lo vimos.
sirio|Sirio|l|Estrella · a 8,6 años luz|La más brillante de la noche. Bessel vio que se tambaleaba y dedujo que tenía compañía: una enana blanca del tamaño de la Tierra.
betelgeuse|Betelgeuse|a|Supergigante roja|En el sitio del Sol se tragaría hasta Marte. Va a explotar pronto, que en astronomía es cualquier día de los próximos 100 000 años.
proxima|Próxima Centauri|l|Enana roja · a 4,2 años luz|La estrella más cercana después del Sol, y no se ve a simple vista. Con la Voyager tardaríamos unos 75 000 años.
eta|Eta Carinae|d|Estrella doble|En 1843 fue la segunda más brillante del cielo. Soltó dos globos de gas y siguió como si nada.
enana|Una enana blanca|d|Lo que será el Sol|Media masa del Sol en una bola como la Tierra. Una cucharadita pesa toneladas. Se pasa la eternidad enfriándose.
pleyades|Las Pléyades|l|Cúmulo abierto|Siete hermanas, aunque casi todo el mundo cuenta seis. En realidad son más de mil y tienen unos cien millones de años: unas crías.
omega|Omega Centauri|d|Cúmulo globular|Diez millones de estrellas en una bola. Quizá sea lo que quedó de una galaxia que nos comimos.
orion|La nebulosa de Orión|a|Cuna de estrellas|A simple vista es una mancha en la espada del cazador. Dentro hay cientos de estrellas con planetas a medio hacer.
cangrejo|La nebulosa del Cangrejo|l|Resto de supernova|Los chinos la vieron explotar en 1054, y de día. Su corazón es un púlsar que da treinta vueltas por segundo.
pilares|Los Pilares de la Creación|a|Nebulosa del Águila|Columnas de polvo de varios años luz. La foto del Hubble de 1995 colgó en más cuartos que muchos cantantes.
caballo|Cabeza de Caballo|d|Nebulosa oscura|No es un hueco: es polvo que tapa lo de detrás. La encontró Williamina Fleming en una placa de 1888.
helice|La Hélice|d|Nebulosa planetaria|Se llaman planetarias y no tienen nada que ver con planetas. Es una estrella como el Sol despidiéndose.
vialactea|La Vía Láctea|a|Nuestra galaxia|Entre cien mil y cuatrocientos mil millones de estrellas. Nosotros vamos en un brazo y tardamos unos 230 millones de años en dar la vuelta.
andromeda|La galaxia de Andrómeda|l|A 2,5 millones de años luz|La luz que te llega salió cuando aún no había humanos. Viene hacia aquí y quizá choquemos, pero no hace falta que hagas la maleta.
remolino|El Remolino|l|Galaxia M51|En 1845 lord Rosse vio que tenía forma de espiral, y ni siquiera se sabía que era otra galaxia. La pequeña de arriba le tira del brazo.
sombrero|El Sombrero|d|Galaxia M104|La vemos casi de canto, con su ala de polvo. De las pocas que aciertan con el nombre.
magallanes|Las Nubes de Magallanes|d|Galaxias vecinas|Las veían desde siempre en el sur y en Europa les pusieron el nombre de un señor que pasaba por allí.
antenas|Las Antenas|d|Dos galaxias chocando|Se atraviesan y casi ninguna estrella toca a otra: hay demasiado hueco. Lo que choca es el gas, y nacen estrellas a miles.
m87|M87|l|Galaxia elíptica|De su centro sale un chorro de 5000 años luz. Lo lanza el agujero negro de la famosa foto.
pulsar|Un púlsar|l|Estrella de neutrones|Una bola de veinte kilómetros con más masa que el Sol, girando como un faro. Algunos dan cientos de vueltas por segundo.
magnetar|Un magnetar|l|Estrella de neutrones|El imán más bestia que existe. A mil kilómetros, su campo te desharía los átomos. Mejor de lejos.
cygnus|Cygnus X-1|l|Agujero negro|Hawking apostó a que no era un agujero negro, por si acaso. Perdió y pagó.
sagitario|Sagitario A*|s|El centro de la galaxia|Cuatro millones de soles en el centro de nuestra galaxia. Lo pesaron viendo bailar estrellas durante años alrededor de nada.
cuasar|Un cuásar|a|Núcleo de galaxia|Un agujero negro comiendo. Brilla más que toda su galaxia y se ve desde la otra punta del universo.
pegasi|51 Pegasi b|d|Exoplaneta · 1995|El primer planeta de otra estrella como el Sol. Es como Júpiter, pero su año dura cuatro días.
trappist|TRAPPIST-1|d|Siete planetas|Siete mundos como la Tierra apretados junto a una estrella roja. Desde uno verías a los otros grandes como lunas.
fondo|El fondo de microondas|s|La luz más antigua|La luz de cuando el universo tenía 380 000 años. Penzias y Wilson creyeron que era suciedad de paloma en la antena. La limpiaron, y seguía.`);
  libro('curvas', 'Curvas', 'Y lo que las dibuja', '#1f7a6c', R`
elipse|La elipse|d|$\frac{x^2}{a^2}+\frac{y^2}{b^2}=1$|Dos clavos, una cuerda y un lápiz. La suma de distancias a los clavos no cambia. Los planetas lo hacen sin clavos.
parabola|La parábola|d|$y=x^2/4f$|Todo lo que llega recto acaba en el foco. Por eso las antenas tienen esa forma, y las linternas, pero al revés.
hiperbola|La hipérbola|d|$\frac{x^2}{a^2}-\frac{y^2}{b^2}=1$|Aquí lo que no cambia es la resta. Dos ondas que se cruzan dejan hipérbolas de silencio, y así navegaban los barcos.
cicloide|La cicloide|l|$x=r(t-\sin t),\ y=r(1-\cos t)$|El camino de un punto de la rueda de una bici. Debajo de cada arco cabe justo tres veces la rueda.
cardioide|La cardioide|d|$r=a(1+\cos\theta)$|Una rueda que da la vuelta a otra igual. Sale un corazón, y es lo que recoge un micrófono cardioide.
nefroide|La nefroide|d|Rueda de radio $a$ sobre otra de $2a$|Significa «con forma de riñón». Media nefroide es lo que brilla en el fondo de la taza cuando el sol entra de lado.
deltoide|La deltoide|d|Rueda de radio $a$ dentro de otra de $3a$|Una rueda por dentro de otra tres veces mayor. Dentro puede girar un palo tocando siempre los tres lados.
astroide|La astroide|d|$x^{2/3}+y^{2/3}=a^{2/3}$|Apoya una escalera en la pared y deja que resbale: irá rozando siempre esta curva.
espirografo|El espirógrafo|l|Hipotrocoide|La rueda de plástico con agujeritos. Se cierra cuando los radios son una fracción; si no, no acabaría nunca.
arquimedes|La espiral de Arquímedes|d|$r=a\,\theta$|Cada vuelta se separa lo mismo. Un vinilo, un rollo de papel, una ensaimada bien hecha.
logaritmica|La espiral logarítmica|a|$r=a\,e^{b\theta}$|Si la agrandas, es la misma girada. Bernoulli la quiso en su tumba; el cantero le grabó la de Arquímedes.
fermat|La espiral de Fermat|d|$r^2=a^2\theta$|Cada vuelta encierra la misma área. Así se reparten las pipas de un girasol.
clotoide|La clotoide|l|La curvatura crece con el camino|La curva de las salidas de autopista: giras el volante poco a poco. Con un círculo a secas, te irías contra la puerta.
lemniscata|La lemniscata|l|$r^2=a^2\cos 2\theta$|Un ocho tumbado. Bernoulli la bautizó en 1694: «lemniscus», una cinta que cuelga.
rosa|La rosa|d|$r=\cos\tfrac52\theta$|Si el número es una fracción, los pétalos se pisan. Con 5/2 salen diez.
agnesi|La bruja de Agnesi|a|$y=\frac{8a^3}{x^2+4a^2}$|No hay bruja. Agnesi la llamó «versiera» y alguien leyó «avversiera», bruja. La traducción se quedó.
folium|La hoja de Descartes|d|$x^3+y^3=3axy$|Descartes retó a Fermat a hallarle las tangentes. Fermat las sacó. Descartes no lo llevó bien.
catenaria|La catenaria|a|$y=a\cosh(x/a)$|Una cadena colgada. Galileo creía que era una parábola. Del revés, es el arco que mejor se aguanta solo.
tractriz|La tractriz|d|La tangente mide siempre lo mismo|Un perro que no quiere pasear y alguien que tira de la correa en línea recta. El perro dibuja esto.
lissajous|Las figuras de Lissajous|l|$x=\sin(3t+\delta),\ y=\sin 2t$|Dos vaivenes cruzados. En un osciloscopio dicen si dos notas están afinadas: si la figura se queda quieta, lo están.
seno|El seno|d|$y=\sin x$|La altura de un punto que da vueltas. Casi todo lo que vibra, si lo miras bien, es esto.
gauss|La campana de Gauss|l|$e^{-x^2/2\sigma^2}$|Suma muchas casualidades pequeñas y sale una campana. Da igual cuáles fueran.
logistica|La curva logística|d|$y=\frac{1}{1+e^{-x}}$|Al principio nadie se da cuenta, luego se dispara y al final se cansa. Ranas en una charca, modas y epidemias.
cisoide|La cisoide de Diocles|d|$y^2=\frac{x^3}{2a-x}$|Diocles la inventó para duplicar un cubo, que con regla y compás no se puede. Hizo trampa con elegancia.
concoide|La concoide de Nicomedes|d|$r=a\sec\theta\pm b$|La de la regla que pasa por un punto fijo. Nicomedes la usaba para partir un ángulo en tres.
caracol|El caracol de Pascal|d|$r=b+a\cos\theta$|Ni es un caracol ni es de ese Pascal: es de su padre, Étienne. De círculo a corazón y de corazón a lazo.
cassini|Los óvalos de Cassini|d|$d_1\,d_2=b^2$|Aquí lo que no cambia es el producto. Cassini creía que así iban los planetas. No, pero quedan bien.
mariposa|La mariposa|l|Temple H. Fay, 1989|Una fórmula con un seno, un coseno y una exponencial, y sale una mariposa. Nadie la esperaba.
helice|La doble hélice|l|$(\cos t,\ \sin t,\ ct)$|La escalera de caracol, el muelle y el ADN. La foto que lo delató era de Rosalind Franklin.
trebol|El nudo trébol|s|El nudo más sencillo que no se deshace|Con los cabos pegados, no hay manera de soltarlo. Y su reflejo en el espejo es otro nudo distinto.
viviani|La curva de Viviani|d|Esfera y cilindro|Donde se cortan una esfera y un cilindro que pasa por su centro. Viviani fue el último alumno de Galileo.
braquistocrona|La braquistócrona|a|El tobogán más rápido|La recta es la más corta, pero no la más rápida. Newton lo resolvió en una noche, sin firmar. «Conozco al león por su garra.»
caustica|La cáustica del café|l|Media nefroide|La luz rebota en la taza y se amontona en esta línea. Es óptica de verdad y cuesta un café.
persecucion|La curva de persecución|d|Cuatro ratones, $90^\circ$|Cada ratón persigue al siguiente. Nadie gira a propósito y acaban todos en espiral en el centro.
lame|La superelipse|d|$\lvert x/a\rvert^{n}+\lvert y/b\rvert^{n}=1$|Con n = 2, elipse; con n grande, casi un rectángulo. Con 2,5, la plaza de Sergel, en Estocolmo.
bezier|Las curvas de Bézier|d|$\sum\binom3i(1-t)^{3-i}t^iP_i$|Nacieron para dibujar coches, en Renault y en Citroën. Hoy casi todas las letras que lees están hechas así.
batidos|Las pulsaciones|d|$2\cos\tfrac{\Delta\omega}{2}t\,\cos\bar\omega t$|Dos notas casi iguales suenan a una que respira. Así se afina una guitarra de oído.
evolvente|La evolvente del círculo|d|El hilo de un carrete|Desenrolla un hilo tirante y la punta hace esto. Los dientes de casi todos los engranajes tienen esta forma.
fourier|Una onda cuadrada, a círculos|l|$\sum\frac{\sin(2k+1)t}{2k+1}$|Fourier dijo que cualquier señal es una suma de vueltas. No le creyeron. Tu música va comprimida así.
reuleaux|El triángulo de Reuleaux|a|Ancho constante|No es un círculo y mide lo mismo de ancho en todas direcciones. Con uno se hacen agujeros casi cuadrados.`);
  libro('cuerpos', 'Cuerpos', 'De los de Platón a los que no caben aquí', '#b0622a', R`
tetraedro|El tetraedro|d|4 caras · 4 vértices · 6 aristas|El más pequeño de los cinco de Platón. Para él era el fuego, porque pincha.
cubo|El cubo|d|6 caras · 8 vértices · 12 aristas|Platón le dio la tierra, porque no rueda. Es el único de los cinco que llena el espacio él solo.
octaedro|El octaedro|d|8 caras · 6 vértices · 12 aristas|Dos pirámides pegadas por la base. Cambia caras por vértices y tienes un cubo: son pareja.
dodecaedro|El dodecaedro|l|12 caras · 20 vértices · 30 aristas|Doce pentágonos. Platón dijo que con él se hizo el universo, y no dio más detalles.
icosaedro|El icosaedro|l|20 caras · 12 vértices · 30 aristas|El agua, según Platón. Muchos virus tienen esta forma: con una sola pieza repetida montas la caja entera.
cuboctaedro|El cuboctaedro|d|14 caras|A medio camino entre el cubo y el octaedro. Sus doce vértices están del centro a lo mismo que entre ellos.
icosidodecaedro|El icosidodecaedro|d|32 caras|Veinte triángulos y doce pentágonos. Lo que más cuesta es decirlo.
tetratruncado|El tetraedro truncado|d|8 caras|Le cortas las puntas a un tetraedro y salen cuatro hexágonos. Arquímedes hizo lo mismo con los demás.
cubotruncado|El cubo truncado|d|14 caras|Un cubo con las esquinas limadas: octógonos y triángulos. Un dado que no quiere hacer daño.
octatruncado|El octaedro truncado|d|14 caras|Llena el espacio sin dejar huecos. Kelvin propuso algo muy parecido como la espuma perfecta. Aguantó un siglo.
balon|El balón|a|Icosaedro truncado|El balón de fútbol de toda la vida: 12 pentágonos y 20 hexágonos. Con 60 átomos de carbono es una molécula, el fullereno.
rombicubocta|El rombicuboctaedro|l|26 caras|Leonardo lo dibujó para un libro de Pacioli. La Biblioteca Nacional de Bielorrusia es uno, a lo grande.
romo|El cubo romo|l|38 caras|Hay dos, como los guantes: el de la izquierda y el de la derecha. Ninguno se convierte en el otro.
rombico|El rombododecaedro|d|12 rombos|También llena el espacio. Los granates crecen así y el fondo de las celdillas de un panal es medio de estos.
estrellado|El pequeño dodecaedro estrellado|l|Kepler, 1619|Doce estrellas de cinco puntas que se atraviesan. Ya estaba en el suelo de San Marcos, en Venecia, sin que nadie dijera nada.
granestrellado|La gran estrella|a|Veinte puntas|Un icosaedro con una punta en cada cara. Kepler encontró una así; en los árboles de Navidad se encuentra sola.
octangula|La estrella octángula|l|Dos tetraedros|Kepler le puso el nombre. Dos tetraedros cruzados, y las ocho puntas son las esquinas de un cubo.
geodesica|La cúpula geodésica|l|Triángulos sobre una esfera|Cuanto más grande, más resistente para lo que pesa. Buckminster Fuller quiso tapar el centro de Manhattan con una.
esfera|La esfera|d|$V=\tfrac43\pi r^3$|Lo que más encierra con menos piel. Por eso las pompas son redondas y los planetas, también.
elipsoide|El elipsoide|d|$\frac{x^2}{a^2}+\frac{y^2}{b^2}+\frac{z^2}{c^2}=1$|La Tierra es uno, achatado unos 21 kilómetros por cada polo. Por eso el Chimborazo queda más lejos del centro que el Everest.
cono|El cono|d|$V=\tfrac13\pi r^2h$|Córtalo y tienes círculo, elipse, parábola e hipérbola. Apolonio le sacó ocho libros.
cilindro|El cilindro|d|$V=\pi r^2h$|Arquímedes demostró que la esfera ocupa dos tercios del suyo. Estaba tan contento que lo pidió en su tumba.
toro|El toro|a|Un agujero|Para quien hace topología, es lo mismo que una taza con asa. Por eso desayunan raro.
hiperboloide|El hiperboloide|l|Curvo, pero hecho con rectas|Dos aros unidos con hilos: gira uno y sale esto. Las torres de las centrales son así porque se hacen con barras rectas.
paraboloide|El paraboloide|d|$z=x^2+y^2$|Haz girar un cubo con agua y la superficie es esta. Hay telescopios con el espejo de mercurio líquido dando vueltas.
silla|La silla de montar|d|$z=x^2-y^2$|Hacia un lado sube y hacia el otro baja. También es una patata frita de bote, y por eso se apilan tan bien.
catenoide|La catenoide|l|Superficie mínima|La película de jabón entre dos aros. Euler la encontró en 1744: no existe otra con menos área.
helicoide|El helicoide|d|Superficie mínima|Una rampa de caracol. Se puede doblar hasta ser una catenoide sin estirarla ni romperla.
moebius|La cinta de Möbius|a|Una sola cara|Media vuelta antes de pegarla y ya solo tiene una cara y un borde. Córtala por el medio: no te salen dos.
klein|La botella de Klein|a|Ni dentro ni fuera|No se puede llenar, porque no tiene interior. Para hacerla sin que se atraviese hace falta una cuarta dimensión.
trompeta|La trompeta de Torricelli|l|$y=1/x$|Volumen finito y superficie infinita: la llenas con un cubo de pintura, pero no hay pintura para pintarla.
pseudoesfera|La pseudoesfera|l|Curvatura $-1$|La esfera al revés. En ella, los ángulos de un triángulo suman menos de 180 grados, y Euclides se va a casa.
borromeo|Los anillos borromeos|l|Tres aros|Ninguno está enganchado a ninguno, pero los tres juntos no se sueltan. Quita uno y se caen los otros dos.
teseracto|El teseracto|s|16 vértices · 32 aristas|Un cubo de cuatro dimensiones. Esto es solo su sombra, y es tridimensional. Parece que se da la vuelta, pero solo está girando.
cincocelda|El pentácoron|l|5 vértices · 10 aristas|El tetraedro de la cuarta dimensión: cinco puntos, todos a la misma distancia. En tres dimensiones no cabe el quinto.
hipericosa|El 24-celdas|a|24 vértices · 96 aristas|En cuatro dimensiones hay seis cuerpos regulares, y este no se parece a ninguno de los nuestros. Ni en cinco ni en más hay otro igual.`);
  libro('caos', 'Caos y fractales', 'Reglas sencillas, líos enormes', '#a8346c', R`
mandelbrot|El conjunto de Mandelbrot|s|$z\to z^2+c$|Una regla que cabe en un pósit y un borde que no se acaba nunca. Por mucho que te acerques, siempre hay más.
julia|Un conjunto de Julia|a|$z\to z^2+c$, con $c$ fijo|Hay uno por cada punto del de Mandelbrot. Gaston Julia los estudió en 1918 sin haber visto ninguno: no había ordenadores.
barco|El barco ardiendo|a|$z\to(\lvert x\rvert+i\lvert y\rvert)^2+c$|La receta de Mandelbrot con dos valores absolutos. Y dentro apareció un barco en llamas. Nadie lo puso ahí.
newton|El fractal de Newton|l|$z^3=1$|Newton inventó cómo acercarse a una solución. El color dice a cuál de las tres llegas. En la frontera, cualquiera sabe.
sierpinski|El triángulo de Sierpiński|d|Dimensión $1{,}585$|Quita el triángulo de en medio. Ahora, en los que quedan, otra vez. Al final no queda área y sigue habiendo triángulo.
koch|El copo de Koch|l|Dimensión $1{,}262$|Cabe en tu mano y su borde es infinito. Helge von Koch lo dibujó en 1904, sin estar nevando.
helecho|El helecho de Barnsley|l|Cuatro reglas y un dado|Se tira el dado, se mueve el punto y se marca. Veinte mil veces después hay un helecho.
dragon|La curva del dragón|d|Un papel doblado|Dobla una tira por la mitad muchas veces y ábrela en ángulo recto. Sale un dragón que no se cruza nunca.
hilbert|La curva de Hilbert|d|Dimensión $2$|Una línea que pasa por todo el cuadrado. Google ordena mapas con ella: lo que está cerca queda cerca.
cantor|El conjunto de Cantor|d|Dimensión $0{,}631$|Quita el tercio de en medio, y otra vez, y otra. Lo que queda no mide nada y tiene tantos puntos como al principio.
menger|La esponja de Menger|a|Dimensión $2{,}727$|Un cubo con agujeros en los agujeros. Volumen cero y superficie infinita. No sirve para fregar.
arbol|Un árbol|d|Ramas que son árboles|Cada rama es el árbol entero, más pequeño. Tus pulmones hacen lo mismo para meter media pista de tenis en el pecho.
lorenz|El atractor de Lorenz|a|Edward Lorenz, 1963|Lorenz redondeó un número a tres decimales y le cambió el tiempo entero. Por eso no hay parte fiable a un mes. La mariposa vino luego.
rossler|El atractor de Rössler|d|Otto Rössler, 1976|El caos más sencillo que se le ocurrió, mirando una máquina de estirar caramelo. Vuelta, vuelta, y un salto.
dejong|El atractor de De Jong|d|Senos y cosenos|Dos líneas de código y un millón de puntos. Mueve un parámetro una pizca y es otro velo.
henon|El atractor de Hénon|d|Michel Hénon, 1976|Parece una línea. Acércate: son dos. Acércate más. Lo inventó estudiando estrellas.
bifurcacion|La cascada de Feigenbaum|a|$x\to r\,x(1-x)$|Uno, dos, cuatro, ocho… y caos. Feigenbaum vio, con una calculadora de bolsillo, que el ritmo es siempre el mismo: 4,669.
pendulo|El péndulo doble|l|Seis, casi iguales|Salen juntos, con una diferencia de milésimas. A los pocos segundos ya no se conocen.
trescuerpos|El ocho de los tres cuerpos|a|Cristopher Moore, 1993|Tres cuerpos tirando unos de otros casi siempre acaban mal. Aquí se persiguen en un ocho para siempre.
arnold|El gato de Arnold|l|Aquí, una rana|Estira, corta y recoloca: a la segunda no queda nada. A la duodécima, vuelve la rana intacta. Arnold usaba un gato.
vida|El juego de la vida|l|John Conway, 1970|Nace con tres vecinas, vive con dos o tres y muere con lo demás. Con eso se puede construir hasta un ordenador.
hormiga|La hormiga de Langton|l|Dos reglas|En blanco, gira a un lado; en negro, al otro. Diez mil pasos de lío y, de golpe, se pone a hacer una autopista. No se sabe demostrar por qué.
regla30|La regla 30|d|Stephen Wolfram, 1983|Cada casilla mira a sus vecinas de arriba y decide. Del centro sale algo que parece azar puro. Hay un caracol que la lleva en la concha.
dla|Una dendrita|d|Cada grano se pega donde toca|Partículas que andan borrachas hasta que chocan. Así crecen los rayos, la escarcha y el cobre en un tubo.
turing|Las manchas de Turing|l|Alan Turing, 1952|Dos sustancias que se pelean y se difunden. Turing lo escribió para explicar las manchas de los animales. Funciona.
ulam|La espiral de Ulam|d|Stanisław Ulam, 1963|Ulam se aburría en una charla, escribió los números en espiral y marcó los primos. Salen diagonales. Aún no se sabe del todo por qué.`);
  libro('particulas', 'Partículas', 'De qué está hecho todo, y lo que aún falta', '#1f6f96', R`
u|El quark arriba|d|Carga $+\tfrac23$|Dos de estos y uno abajo, y tienes un protón. Nunca se ha visto uno suelto.
d|El quark abajo|d|Carga $-\tfrac13$|Pesa un poco más que el de arriba. Si fuera al revés, el hidrógeno no aguantaría y no habría nadie para contarlo.
s|El quark extraño|d|Carga $-\tfrac13$|Lo llamaron extraño porque las partículas que lo llevan duraban demasiado. «Demasiado» era una diezmilmillonésima de segundo.
c|El quark encanto|d|Carga $+\tfrac23$ · 1974|Lo predijeron para que salieran las cuentas. Lo encontraron dos equipos a la vez y lo contaron el mismo día.
b|El quark fondo|d|Carga $-\tfrac13$ · 1977|También lo llamaron «belleza». Ganó «fondo», que es como son los físicos poniendo nombres.
top|El quark cima|l|Carga $+\tfrac23$ · 1995|Pesa casi como un átomo de oro y es más pequeño que un protón. Dura tan poco que no le da tiempo ni a juntarse.
e|El electrón|d|Carga $-1$|Lleva la luz a tu casa y mantiene tu mano sin atravesar la mesa. Que se sepa, no está hecho de nada más.
mu|El muon|l|Carga $-1$ · vive 2,2 µs|Como un electrón, pero 207 veces más pesado. «¿Y este quién lo ha pedido?», dijo Rabi. Cada minuto te atraviesan cientos.
tau|El tau|d|Carga $-1$ · 1975|El hermano gordo: pesa casi el doble que un protón. Es el único de su familia que al morir deja quarks.
nue|El neutrino electrónico|d|Sin carga|Cada segundo te cruzan la uña unos 60 000 millones que vienen del Sol. De noche, también: por debajo.
numu|El neutrino muónico|d|Sin carga · 1962|Atraviesa la Tierra como si no estuviera. Para él, no está.
nutau|El neutrino tauónico|l|Sin carga · 2000|Los neutrinos cambian de sabor por el camino, y eso quiere decir que tienen masa. No estaba en el guion.
foton|El fotón|l|Sin masa|Del Sol a tu ojo tarda ocho minutos. Para el fotón, cero. Las prisas son relativas.
gluon|El gluón|d|Sin masa · 1979|La cola de los quarks. Cuanto más tiras, más fuerte pega. Al final se rompe y aparecen quarks nuevos.
W|El bosón W|l|Masa de 86 protones|Cambia un quark en otro. Sin él, el Sol no encendería: la primera reacción depende de que aparezca un instante.
Z|El bosón Z|d|Masa de 97 protones|El primo neutro del W. Midiendo cuánto dura se supo que hay tres familias de neutrinos ligeros, y ninguna más.
higgs|El bosón de Higgs|s|CERN, 2012|Su campo llena todo el vacío y da masa a las demás. Costó 48 años y un anillo de 27 kilómetros encontrar una onda suya.
proton|El protón|d|$uud$|Sus tres quarks solo suman un uno por ciento de la masa. Lo demás es energía: pesas lo que pesas por $E=mc^2$.
neutron|El neutrón|d|$udd$|Dentro de un núcleo dura para siempre. Suelto, unos quince minutos.
pion|El pion|d|$u\bar d$|Yukawa dijo que tenía que haber algo que pegara los núcleos. Apareció en 1947, en placas de fotos subidas a una montaña.
kaon|El kaón|d|$u\bar s$|Los neutros demostraron que la naturaleza distingue, un poquito, la materia de la antimateria. Menos mal.
jpsi|La J/ψ|l|$c\bar c$ · noviembre de 1974|Dos equipos la encontraron a la vez y ninguno cedió el nombre. Por eso tiene dos.
omega|La Omega menos|l|$sss$ · 1964|Gell-Mann miró un dibujo con diez huecos, vio que faltaba uno y dijo qué partícula era. Estaba.
pentaquark|El pentaquark|a|$uudc\bar c$ · 2015|Cinco quarks juntos. Se buscó medio siglo y un par de veces se creyó encontrado. A la tercera, sí.
alfa|La partícula alfa|d|Dos protones, dos neutrones|Rutherford las lanzó contra pan de oro y algunas volvieron. «Como disparar a un papel y que te rebote.» Así vio el núcleo.
positron|El positrón|a|Carga $+1$ · 1932|Dirac lo sacó de una ecuación con dos soluciones. Hoy se usa en los hospitales: la P de PET es suya.
antih|El antihidrógeno|a|CERN, 1995|Un átomo al revés. En 2023 se comprobó que también cae hacia abajo. Había que mirarlo.
graviton|El gravitón|a|Por encontrar|La gravedad debería tener su partícula, como las demás fuerzas. Nadie la ha visto, y quizá no se pueda.
axion|El axión|l|Por encontrar|Le pusieron el nombre de un detergente porque limpiaba un problema. Hay quien ha apuntado al Sol con un imán, a ver si caía alguno.
monopolo|El monopolo magnético|a|Por encontrar|Parte un imán y tendrás dos imanes. Uno con un solo polo explicaría por qué la carga va a saltos. El 14 de febrero de 1982 sonó uno. No volvió.
taquion|El taquión|l|Seguramente, no|Iría más rápido que la luz y para frenarlo habría que darle energía. Recibirías la carta antes de enviarla.
oscura|La materia oscura|a|Por encontrar|Hay cinco veces más que de la otra. Dobla la luz y sujeta las galaxias. Lo que no sabemos es qué es.
fonon|El fonón|d|Vibración de un cristal|El sonido también va a trocitos. No es una partícula de las de verdad, pero se comporta tan bien que nadie se lo dice.`);
  libro('formulas', 'Fórmulas', 'A tiza, con su garabato', '#2e5c46', R`
newton|La segunda ley de Newton|a|1687|Empuja y se acelera. Con esto se llega a la Luna. Newton no la escribió así; lo hizo Euler, que pasaba por allí.
gravedad|La gravitación universal|a|1687|La manzana y la Luna caen igual, solo que la Luna falla siempre el suelo. Al doble de distancia, cuatro veces menos fuerza.
hooke|La ley de Hooke|d|1678|La publicó como un anagrama, «ceiiinosssttuv», para que nadie se la quitara. Dice: como el estirón, así la fuerza.
pendulo|El péndulo|d|1673|No depende de la masa ni, si es poco, de cuánto lo apartes. Con uno de un metro, cada ida dura un segundo.
bernoulli|La ecuación de Bernoulli|d|1738|Donde el fluido corre, aprieta menos. Su padre publicó lo mismo con fecha falsa para decir que fue antes. Menudas cenas.
arquimedes|El principio de Arquímedes|d|Siglo III a. C.|Un barco de acero flota porque aparta más agua de la que pesa. Lo de salir desnudo no está documentado del todo.
lagrange|La ecuación de Lagrange|l|1788|De todos los caminos, la naturaleza coge el de acción estacionaria. Y sin una sola flecha: Lagrange presumía de no poner dibujos.
hamilton|Las ecuaciones de Hamilton|l|1833|Posición y momento, a partes iguales. Cada péndulo es un punto que da vueltas en un mapa. Sin esto no habría mecánica cuántica.
gases|El gas ideal|d|1834|Aprieta, y se calienta o empuja. Es mentira para todos los gases y funciona con casi todos.
entropia|La entropía de Boltzmann|a|1877|Cuenta de cuántas maneras puede estar algo y sabrás hacia dónde va el tiempo. La tiene grabada en la tumba.
carnot|El rendimiento de Carnot|l|1824|Ninguna máquina térmica puede pasar de aquí, por buena que sea. Carnot creía que el calor era un fluido, y acertó igual.
coulomb|La ley de Coulomb|d|1785|Como la gravedad, pero también sabe empujar. Entre dos electrones gana a la gravedad por un cuatro con 42 ceros.
gausse|La ley de Gauss|l|Maxwell, I|Las líneas de campo nacen en las cargas. Cuenta las que salen de una bolsa y sabrás cuánta carga hay dentro, sin abrirla.
gaussb|No hay monopolos|l|Maxwell, II|Todo lo que sale de un imán vuelve a entrar. Un signo igual y un cero, y llevamos siglo y medio buscando la excepción.
faraday|La ley de Faraday|l|Maxwell, III|Mueve un imán junto a una bobina y sale corriente. «¿Y para qué sirve?» Para que puedas leer esto.
ampere|La ley de Ampère y Maxwell|a|Maxwell, IV|Maxwell le añadió un término que nadie había pedido y de ahí salió la luz.
fuerza|La fuerza de Lorentz|d|1895|El campo magnético empuja de lado, así que nunca acelera: solo hace girar. De ahí las auroras y los aceleradores.
ohm|La ley de Ohm|d|1827|Cuando la publicó le dijeron que era «una red de fantasías». Ahora es lo primero que se olvida en un examen.
snell|La ley de Snell|d|Ibn Sahl, 984|La luz se dobla para tardar menos. Ibn Sahl la escribió en Bagdad seis siglos antes que Snell.
onda|La ecuación de ondas|l|1747|D'Alembert pensaba en una cuerda. Vale para el sonido, para la luz, para los terremotos y para la cuerda.
calor|La ecuación del calor|l|1822|Lo picudo se aplana. Fourier la resolvió sumando senos, y era tan friolero que vivía envuelto en mantas.
schrodinger|La ecuación de Schrödinger|a|1926|La escribió unas navidades en los Alpes. Dice cómo cambia la onda; qué es la onda aún se discute.
heisenberg|La incertidumbre|a|1927|No es que midamos mal. Es que no están las dos cosas a la vez.
planck|El cuanto de Planck|l|1900|La luz se cobra por unidades. Planck metió la $h$ como truco y pasó años intentando quitarla.
broglie|La onda de De Broglie|d|1924|Si la luz es partícula, ¿por qué no va a ser onda un electrón? Era su tesis. Le dieron el Nobel por la tesis.
emc|La masa es energía|s|1905|Un gramo de lo que sea son unos 25 millones de kilovatios hora. Lo difícil es convencerlo.
gamma|El factor de Lorentz|l|1904|En un avión vale 1,0000000000004 y no se nota. Al 99 por ciento de la luz, tu reloj va siete veces más lento.
campo|La ecuación de Einstein|a|1915|A la izquierda, cómo se curva el espacio; a la derecha, lo que hay dentro. Son diez ecuaciones haciéndose pasar por una.
dirac|La ecuación de Dirac|a|1928|Juntó la cuántica con la relatividad y le salió una solución de más. Era la antimateria. Está en el suelo de la abadía de Westminster.
hubble|La ley de Hubble y Lemaître|l|1929|Cuanto más lejos, más deprisa se va. No somos el centro: le pasa a todo el mundo, como en un bizcocho con pasas.
euler|La identidad de Euler|s|1748|El cero, el uno, π, e y la i en la misma línea, y sin pelearse. Da media vuelta y suma uno: estás en el origen.
pitagoras|El teorema de Pitágoras|d|Siglo VI a. C.|Los babilonios ya lo usaban mil años antes. Hay cientos de demostraciones, y una es de un presidente de Estados Unidos.
barrow|La regla de Barrow|l|1670|El área se saca mirando solo los extremos. Sumar y derivar son el mismo camino, de ida y de vuelta.
taylor|El desarrollo de Taylor|l|1715|Dime todo lo que pasa en un punto y te diré lo que pasa en los demás. Con seno, sale. Con otras, cuidado.
basilea|El problema de Basilea|a|1734|Suma uno partido por los cuadrados. Sale π. ¿Y el círculo dónde está? Euler, con 27 años, lo encontró.
campana|La integral de Gauss|l|$\pi$, otra vez|No tiene primitiva que se pueda escribir. Pero la elevas al cuadrado, das una vuelta y sale.
stokes|El teorema de Stokes|a|En su versión corta|Lo que pasa en el borde cuenta lo que hay dentro. Barrow, Green, Gauss y Stokes: eran la misma.
poliedros|La fórmula de Euler|d|1750|Caras más vértices, aristas más dos. Cuéntalo en cualquiera sin agujeros. Dos mil años mirando poliedros y nadie lo había dicho.
autovalor|Los autovalores|l|Álgebra lineal|La matriz lo mueve todo menos unas direcciones, que solo estira. Así ordenaba Google las páginas.
schwarz|La desigualdad de Cauchy-Schwarz|d|1821|Una sombra nunca es más larga que lo que la da. De aquí sale medio curso.`);
  // El pronóstico del día: no falla nunca
  L.PRONOSTICO = R`Hoy la Tierra dará una vuelta. Alguien se mareará, pero no será por eso.
Se caerá algo. Lo hará con aceleración constante.
Buen día para la entropía. Mañana, mejor todavía.
Algo que lanzaste volverá a bajar.
Si vas despacio, la relatividad no te afectará. Si vas deprisa, el radar sí.
Perderás un signo menos. Aparecerá en el último paso.
Saldrá el Sol. Es una forma de hablar: saldremos nosotros.
Un gato estará vivo, muerto o encima del teclado.
Se avecina una cuenta que no sale. La segunda vez, saldrá otra cosa.
Nada irá más rápido que la luz. Ni siquiera el lunes.
Habrá gravedad durante todo el día, más intensa al levantarse.
Te cruzarás con billones de neutrinos. Ninguno saludará.
Conocerás a alguien. O no. Las dos probabilidades suman uno.
La energía se conservará. La tuya, no lo sé.
El café se enfriará exponencialmente. Date prisa al principio.
La Luna enseñará la misma cara de siempre.
Hoy habrá en el mundo dos personas con los mismos pelos. Lo garantiza el palomar.
Un objeto en reposo querrá seguir en reposo. No se lo tomes a mal.
Las unidades no coincidirán. Te estarán avisando.
Una tostada caerá. Ya sabes cómo.
El universo estará un poco más grande que ayer y seguirá sin caberte en el armario.
Si no lo mides, no sabrás dónde está. Y las llaves, tampoco.
Algo vibrará. Será un oscilador armónico, en primera aproximación.
Alguien dirá «es trivial». No lo será.`.split('\n');
  return L;
})();
