# El buzón del duelo

Quien reta manda su parte en un enlace. La de quien contesta vuelve sola: la deja en un buzón y el juego de quien retó la recoge al abrirse, al volver a él o, si el reto es reciente, cada medio minuto. El programa es `juego/buzon.js`.

El buzón es una base de datos **Firestore** (Google), con el plan gratuito Spark: 20 000 respuestas y 50 000 consultas al día, sin tarjeta. Si se acaban, no hay conexión o el navegador no deja, el resultado se manda en un enlace, como antes.

**Qué se guarda:** un sobre por respuesta, cifrado con AES-GCM. La dirección y la llave salen del propio reto, así que solo puede abrirlo quien tenga el enlace; ni Google ni quien administre la base de datos pueden leerlo. Al recogerlo se borra.

## Montarlo, una sola vez

1. En https://console.firebase.google.com, «Crear un proyecto». El nombre da igual y Google Analytics no hace falta.
2. En el menú, «Firestore Database» y «Crear base de datos». Edición estándar, ubicación `europe-southwest1` (Madrid) y **modo de producción**.
3. En la pestaña «Reglas», borrar lo que haya, pegar `firestore.rules` y «Publicar».
4. En «Configuración del proyecto» está el **ID del proyecto**. Va en `caja`, al principio de `juego/buzon.js`. No es un secreto: lo que protege son las reglas.
5. `node juego/pruebas/buzon.js` comprueba el de verdad: deja un sobre, lo recoge, lo borra y prueba que no se puede hacer nada más.

Con `caja` vacía no hay buzón y todo va por enlace. Solo funciona en https://eppursicroa.github.io: la versión de Claude no puede llamar a otras webs.
