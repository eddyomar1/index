# Registro de avance

## 2027-01-02 UTC — giro del panorama

- Al volver a vertical se recupera el centro manual de la [torre](reviews/giro-torre.png) o del [lago](reviews/giro-lago.png). Se mantienen los destinos elegidos por botón y teclado.
- La prueba de giro falló antes de corregir el encuadre y pasó después en Chromium al recorrer 390 × 844, 844 × 390, 1024 × 360 y 390 × 844. Pasaron 22 pruebas unitarias, tipos, ESLint, formato, auditoría, seguridad y exportación estática.
- Queda aplicar el mismo criterio al regreso desde fichas, que aún guarda la fracción del recorrido. Pendientes la referencia oficial y Android físico.

## 2027-01-02 UTC — pistas en pantallas táctiles

- La lupa y la puerta muestran su función durante los primeros cinco segundos o hasta interactuar. Se activan con un toque en [vertical](reviews/pistas-vertical.png) y [horizontal](reviews/pistas-horizontal.png).
- A 568 × 320 los controles tapaban la puerta. Se compactó la barra y se añadió una comprobación de solapamiento. Chromium verificó las etiquetas, el foco, la navegación y las luces del porche. Pasaron 22 pruebas unitarias, exportación estática, tipos, ESLint, formato, seguridad y auditoría.
- Siguiente paso, conservar el encuadre al girar la pantalla. Pendientes Android físico y la referencia oficial.

## 2027-01-02 UTC — etiquetas de exploración

- La puerta y la lupa identifican su acción al recibir el [foco del teclado](reviews/etiqueta-teclado.png) o al [pasar el ratón](reviews/etiqueta-raton.png).
- Chromium detectó un recorte inicial a 320 píxeles. Tras corregirlo, las etiquetas caben en cuatro tamaños y dejan libres las siete balizas. Pasaron panorama, porche, taller en Canvas y WebGL, 22 pruebas unitarias, exportación, ESLint, formato, seguridad y auditoría.
- Próximo objetivo, una pista inicial para pantallas táctiles. Pendientes la referencia oficial y Android físico.

## 2027-01-01 UTC — selección de la torre durante la visita

- La lupa mantiene el nivel y las luces al ocultar los controles y al regresar del taller en [móvil emulado](reviews/seleccion-movil.png) y [escritorio](reviews/seleccion-escritorio.png). Una nueva entrada comienza en la cima.
- La prueba falló en master y pasó con la corrección en Chromium. Pasaron el porche, Canvas, 22 pruebas unitarias, exportación, ESLint, formato, seguridad y auditoría. WebGL pasó por separado tras interrumpirse la ejecución conjunta.
- Próximo objetivo, etiquetas para la puerta y la lupa. Pendientes la referencia oficial y Android físico.

## 2026-12-31 UTC — lupa horizontal

- La lupa distribuye la ampliación y las acciones en dos columnas en [480 × 320](reviews/torre-compacta.png) y [844 × 390](reviews/torre-horizontal.png). En 568 × 320 el contenido pasó de 411 a 243 píxeles de alto.
- Chromium verificó cinco tamaños sin desbordamiento, controles de 44 × 44 píxeles como mínimo y selección tras girar. Pasaron panorama, porche, Canvas, 22 pruebas unitarias, exportación, ESLint, formato, seguridad y auditoría. WebGL pasó al repetirlo por separado tras una interrupción del proceso.
- Pendientes Android físico y la referencia oficial. Siguiente objetivo, conservar la selección al ocultar los controles.

## 2026-12-31 UTC — monitoreo desde la torre

- La lupa enlaza con la [ficha industrial en móvil emulado](reviews/monitoreo-movil.png). Al [volver en escritorio](reviews/monitoreo-escritorio.png) conserva el nivel, las balizas y el encuadre.
- Chromium verificó dos recorridos seguidos con toque y teclado. Una espera del foco al entrar por la puerta agotó el tiempo una vez y pasó al repetir la prueba aislada y la suite completa. Pasaron porche, Canvas, WebGL, 22 pruebas unitarias, exportación, ESLint, formato y seguridad.
- Próximo objetivo, adaptar la lupa a pantallas horizontales bajas. Pendientes la referencia oficial y Android físico.

## 2026-12-30 UTC — ciclo de las balizas en el panorama

- Se alternan el [nivel medio en móvil emulado](reviews/ciclo-movil.png) y el [inferior en escritorio](reviews/ciclo-escritorio.png). Las máscaras reutilizan la ilustración y aproximan el color de las nubes.
- Chromium comprobó los seis centros en dos fases, pausa, reanudación, movimiento reducido, lupa y porche. Pasaron los recorridos del taller en Canvas y WebGL, 22 pruebas unitarias, exportación para /index, ESLint, formato y seguridad. npm audit informó de cero vulnerabilidades.
- Próximo objetivo, llegar a monitoreo y control desde la torre. Pendientes la referencia oficial y Android físico.

## 2026-12-29 UTC — regreso desde proyectos individuales

- Las fichas abiertas desde el taller ofrecen el regreso incluso después de cambiar de proyecto. Capturas de [P3W en móvil emulado](reviews/ficha-movil.png) y [BAKA en escritorio](reviews/ficha-escritorio.png).
- Chromium verificó el acceso directo, el recorrido entre fichas, el foco, la posición de la mesa, las luces y el encuadre en Canvas y WebGL sin errores de consola. Pasaron el panorama, 22 pruebas unitarias, exportación para /index, seguridad, formato y ESLint.
- La recarga reinicia el recorrido. Pendientes la referencia oficial y Android físico. Próximo objetivo, explorar la torre desde el panorama.

## 2026-12-29 UTC — proyectos de software desde el taller

- Acceso a los proyectos destacados desde el [taller en móvil emulado](reviews/software-movil.png) y [regreso desde la selección en escritorio](reviews/software-escritorio.png). El catálogo sigue accesible desde el monitor.
- Chromium verificó toque, teclado, foco y posición del monitor con tolerancia de un píxel en Canvas y WebGL sin errores de consola. Pasaron el panorama, 22 pruebas unitarias, exportación para /index, seguridad, formato y ESLint.
- Falta conservar el regreso tras entrar en la página individual de un proyecto. Pendientes la referencia oficial y Android físico.

## 2026-12-29 UTC — regreso al lago desde las fichas

- Tras abrir una ficha desde un monitor y volver por el taller, se recupera el [lago en móvil emulado](reviews/regreso-lago-movil.png) o la [posición manual en escritorio](reviews/regreso-lago-escritorio.png).
- Chromium verificó las dos fichas, el giro, el foco y la entrada independiente en Canvas y WebGL sin errores de consola. Pasaron el panorama, 22 pruebas unitarias, exportación para /index, seguridad, formato y ESLint.
- Pendientes la referencia oficial y Android físico. Próximo objetivo, conectar el taller con los proyectos de software.

## 2026-12-29 UTC — puerta del taller

- La puerta permite entrar con toque o teclado. Al volver se conservan el encuadre y las luces. Capturas en [móvil emulado](reviews/puerta-movil.png) y [escritorio](reviews/puerta-escritorio.png).
- Chromium verificó el foco de ida y vuelta, el porche y los monitores en Canvas y WebGL. Pasaron 22 pruebas unitarias, exportación para /index, seguridad, formato y ESLint.
- Pendientes la referencia oficial y Android físico. Siguiente paso, conservar el encuadre también al visitar una ficha desde el taller.

## 2026-12-29 UTC — encuadres del lago y la cabaña

- El acceso directo conserva la iluminación y el lugar elegido al girar. Capturas en [móvil emulado](reviews/encuadre-movil.png) y [escritorio](reviews/encuadre-escritorio.png).
- Chromium verificó toque, Enter, Espacio, Inicio, Fin, giro y conservación del estado del porche. Pasaron los recorridos en Canvas y WebGL, 22 pruebas unitarias, compilación, seguridad, formato y ESLint.
- Pendientes la referencia oficial y Android físico. Próximo objetivo, conectar la puerta con el taller.

## 2026-12-29 UTC — salida del panorama y baliza

- Los controles del lago dejan visible la baliza superior en [móvil emulado](reviews/baliza-movil.png) y [escritorio](reviews/baliza-escritorio.png). El taller y el sendero conservan la salida a la derecha.
- Chromium verificó la separación y posición fija a 320 × 844, 390 × 844, 844 × 390 y 1280 × 720. Pasaron los controles del porche, Canvas, WebGL, 22 pruebas unitarias, compilación, seguridad, formato y ESLint.
- Pendientes la referencia oficial y Android físico. Siguiente objetivo, acceso directo a los encuadres del lago y la cabaña.

## 2026-12-28 UTC — panorama despejado

- El botón del ojo despeja la zona inferior en [móvil emulado](reviews/panorama-movil.png) y [escritorio](reviews/panorama-escritorio.png). Conserva luces y encuadre. En escritorio, al centrar el lago, la salida puede cubrir la baliza superior.
- Chromium verificó toque, Enter, Espacio, flechas, orientación, pausa, Escape, salida y reapertura. Pasaron los recorridos de agua, porche, Canvas y WebGL, 22 pruebas unitarias, compilación, seguridad, formato y ESLint.
- Pendientes la referencia oficial y la validación física en Android.

## 2026-12-27 UTC — máscara del agua

- Las ondas ocupan 12 488 píxeles del recorte de 300 × 84. Las franjas dejan fuera la orilla, los islotes y las siluetas. Capturas en [móvil emulado](reviews/ondas-movil.png) y [escritorio](reviews/ondas-escritorio.png).
- Chromium verificó el canal alfa, el movimiento, la pausa, la reanudación, el movimiento reducido y Escape. Pasaron los controles del porche, el taller en Canvas y WebGL, las pruebas unitarias, ESLint, formato, seguridad y la exportación para /index.
- Sigue faltando la referencia oficial. Siguiente paso, despejar el reflejo en móvil mediante controles que puedan ocultarse y recuperarse.

## 2026-12-26 — centrar la mesa sin arrastrar

- [Centrar monitores](reviews/centrar-monitores.png) aparece cuando el desplazamiento oculta uno o ambos enlaces. Al activarlo, vuelve el foco al primer monitor recuperado.
- Chromium pasó las pruebas de toque, Enter, giro y regreso en Canvas y WebGL con vistas de 320, 390, 844 y 1280 píxeles de ancho. Pasaron las pruebas unitarias, compilación, seguridad, formato y ESLint.
- No había un Android conectado. Siguen pendientes la prueba física y la referencia artística oficial.

## 2026-12-26 — prueba reproducible de gestos

- Pasó el recorrido de ambos monitores en Chromium local con Canvas y WebGL. La [captura de escritorio](reviews/regreso-escritorio.png) coincide byte a byte con la anterior. También pasaron las pruebas unitarias, compilación, seguridad, formato y ESLint.
- El Android conectado cargó la página por USB, pero no se confirmó el recorrido. Se retiraron las conexiones temporales. Falta la prueba física con giro y la referencia artística oficial.

## 2026-12-27 UTC — lámpara del porche

- El farol y los reflejos de la madera se pueden apagar sin modificar la luz interior. Capturas en [móvil emulado](reviews/porche-movil.png) y [escritorio](reviews/porche-escritorio.png).
- En Chromium se comprobaron los interruptores, la restauración de píxeles a escala original y el encuadre al girar. Pasaron 21 pruebas unitarias, compilación, ESLint, formato, seguridad y la navegación en Canvas y WebGL.
- Falta la referencia oficial. Siguiente objetivo, limitar las ondas al agua del lago.

## 2026-12-27 UTC — luz interior del panorama

- El interruptor controla el ático, el ventanal, la puerta y la franja superior. Capturas con [luz encendida](reviews/luz-encendida.png), [apagada](reviews/luz-apagada.png) y en [escritorio](reviews/luz-escritorio.png).
- Chromium pasó toque, Espacio, Enter, Escape y regreso del taller. Con movimiento reducido a 1983 × 793, las primeras 650 filas no presentaron diferencias fuera del recorte de la fachada. También se verificaron 390 × 844, 844 × 390 y 1280 × 720. Pasaron 21 pruebas, compilación, ESLint, formato, seguridad y el recorrido en Canvas y WebGL.
- Sigue pendiente la referencia oficial. Próximo paso, aislar la luz del porche.

## 2026-12-27 UTC — estrellas fugaces del lago

- Se sustituyeron las siete pasadas genéricas por las dos estelas de la portada. Capturas de la [larga en escritorio](reviews/estela-larga.png) y la [corta en móvil emulado](reviews/estela-corta.png).
- En Chromium a 1983 × 793, la diferencia media absoluta del canal rojo en los píxeles con más de 30 puntos de luz añadida fue de 2,42 y 2,78 sobre 255 frente a la portada. Se verificaron pausa, reanudación, movimiento reducido, Escape, giro y alineación de estrellas. Pasaron las 20 pruebas, ESLint, formato, seguridad, exportación y el recorrido del taller en Canvas y WebGL.
- Falta la referencia oficial. Siguiente objetivo, medir la iluminación de la cabaña y separar el halo de las ventanas.

## 2026-12-26 — cielo del lago

- Los 15 puntos aproximados se sustituyeron por halos sobre 53 estrellas de la ilustración. Capturas en [escritorio](reviews/estrellas-escritorio.png) y [móvil emulado](reviews/estrellas-movil.png).
- En Chromium a 1280 × 720, 390 × 844 y 844 × 390 la desviación máxima respecto del mapa fue inferior a 0,023 píxeles CSS. Pasaron pausa, reanudación, movimiento reducido, Escape y el recorrido del taller en Canvas y WebGL. Pasaron 19 pruebas unitarias, compilación, formato, seguridad y ESLint.
- Sin teléfono conectado ni referencia oficial. Siguiente paso visual, comparar las estelas de portada y panorama.

## 2026-12-26 — ayuda contextual del taller

- Las flechas muestran los atajos de teclado sin duplicar el aviso táctil. Capturas en [móvil emulado](reviews/ayuda-movil.png) y [escritorio](reviews/ayuda-escritorio.png).
- En Chromium pasaron las pruebas de Canvas, WebGL, giro, cierre automático y selección con Inicio, Fin y Enter. La caída simulada de la imagen mostró el menú de respaldo. Pasaron las pruebas automatizadas, formato, seguridad, ESLint y exportación para /index.
- Android conectado sin depuración de Chrome disponible. Falta la referencia oficial.

## 2026-12-25 — atajos del taller

- Inicio enfoca el catálogo y [Fin enfoca Monitoreo y control](reviews/teclado-fin.png). Enter abre el destino. Las teclas también funcionan en el menú de respaldo.
- En Chromium se verificaron los extremos de la mesa en Canvas y WebGL, escritorio y fallo simulado de la textura. Ctrl + Fin conserva su comportamiento nativo. Sin teléfono conectado ni referencia oficial disponible.

## 2026-12-24 — regreso al taller tras un giro

- Al pasar de horizontal a vertical en el catálogo, el monitor de código podía quedar fuera de pantalla. Ahora se recupera el foco del monitor de origen y solo se centra la mesa si hace falta.
- Chromium pasó el regreso con giro, el toque sin giro conservando el encuadre y el cierre con Escape en Canvas y WebGL, sin errores de consola. Capturas en [vertical](reviews/regreso-vertical.png) y [escritorio](reviews/regreso-escritorio.png).
- Pasaron las dos pruebas automatizadas, ESLint, formato, seguridad y exportación para /index. Quedan pendientes el teléfono físico y la referencia oficial.

## 2026-12-24 UTC — navegación al desplazar la mesa

- Reproduje la pérdida del foco al ocultar el monitor de código. Ahora el foco pasa al [monitor visible](reviews/foco-monitor-visible.png) o al [enlace general](reviews/foco-extremo.png) si ambos quedan fuera. Se respeta cualquier otro control seleccionado.
- Chromium pasó las pruebas de flechas, Enter y giro con Canvas 2D en 320 × 844, 390 × 844 y 1280 × 720, además de WebGL en 390 × 844. También pasaron la pérdida de contexto, seis gestos rápidos, las pruebas automatizadas, ESLint, formato, seguridad y exportación para /index.
- Sin teléfono conectado por ADB. Sigue pendiente la referencia oficial. Próxima prueba, volver del catálogo tras cambiar la orientación.

## 2026-12-23 — gestos rápidos de la mesa

- Reproduje el toque sin clic y el salto provocado por un segundo dedo. El lienzo conserva un solo puntero y los monitores siguen siendo enlaces nativos.
- En Chromium a 390 × 844 pasaron seis arrastres rápidos alternados con toque inmediato y regreso en Canvas 2D, un arrastre con toque en WebGL, la prueba de dos dedos y la cancelación. Verifiqué también escritorio a 1280 × 720 y giro a vertical. Sin errores de consola. El controlador gráfico avisó de esperas durante la captura WebGL.
- Pasaron las pruebas, ESLint, seguridad, formato y la exportación para /index. ADB no detectó teléfonos. Quedan pendientes la validación física y la referencia oficial.

## 2026-12-23 — pista para explorar la mesa

- Partí de master 78a193b tras la fusión del PR #40. La [pista de la mesa](reviews/pista-mesa.png) aparece en vertical al cargar el taller. Se descarta al desplazar la mesa o tras cinco segundos y no se repite al volver desde el catálogo.
- Pasaron npm test, ESLint, seguridad, formato y exportación para /index. En Chromium con movimiento reducido probé WebGL y Canvas 2D en 390 × 844, escritorio en 1280 × 720, giro, flechas, temporizador, regreso y Escape. No hubo errores de consola en las pruebas finales.
- Un arrastre sintético sin intervalos seguido de toque agotó el tiempo de navegación. Con eventos espaciados 32 ms funcionó incluso sin pausa antes del toque. Pendientes la comprobación física y la referencia oficial.

## 2026-12-23 — foco al perder WebGL

- Reproduje la pérdida del foco al sustituir el lienzo en el taller. Ahora se recupera el [enlace seleccionado](reviews/foco-taller.png) o su equivalente en el menú si falla la imagen. Se respeta cualquier control elegido durante la carga.
- Con WEBGL_lose_context en Chromium comprobé el taller desplazado en 390 × 844 y el paseo en 1280 × 720. La primera prueba de escritorio agotó el tiempo antes de simular la pérdida. Al repetir desde el primer fotograma, Canvas 2D continuó el recorrido y permitió pausar, reanudar y abrir el catálogo con Enter. Pasaron las pruebas, ESLint, formato, seguridad y la exportación para /index.
- La referencia oficial sigue ausente. Siguiente objetivo, facilitar el descubrimiento de la mesa desplazable.

## 2026-12-23 UTC — recuperación del taller

- El [menú sin imagen](reviews/taller-sin-imagen.png) conserva ambos destinos al fallar studio.webp. Tras [recuperar la imagen](reviews/taller-recuperado.png) el foco vuelve al primer monitor visible si seguía en el menú.
- Pasaron las pruebas, ESLint, formato, seguridad y exportación para /index. En Chromium sin WebGL (390 × 844 y 1280 × 720) y con WebGL (390 × 844) bloqueé la ilustración, comprobé ambos destinos, el regreso, dos reintentos y Escape. La consola solo registró los bloqueos simulados.
- Sigue pendiente la referencia oficial. Próxima prueba prevista con pérdida del contexto WebGL durante la visita.

## 2026-12-22 — taller sin WebGL

- Tras la fusión de #38 y #39 en master, Canvas 2D muestra la ilustración del taller con sus dos enlaces, en [móvil](reviews/canvas-taller.png) y [escritorio](reviews/canvas-escritorio.png). La mesa es estática y admite desplazamiento.
- Pasaron las pruebas, ESLint, seguridad, formato y exportación para /index. En Chromium sin WebGL, a 390 × 844 y 1280 × 720, comprobé los dos destinos, foco, regreso, búsqueda, pausa y reanudación del paseo. No se solicitaron las texturas del bosque ni del gato. También verifiqué la navegación WebGL en móvil. Sin errores de consola.
- Falta la referencia oficial. Si no carga studio.webp se conserva la escena simplificada. Queda pendiente dar acceso directo a ambos destinos también en ese caso.

## 2026-12-22 — acceso al catálogo desde el taller

- Los [dos monitores](reviews/monitores.png) comparten el cálculo de posición. El izquierdo abre el [catálogo de software](reviews/catalogo-taller.png) y el derecho lleva a Monitoreo y control. Ambos destinos ofrecen el regreso al taller.
- Pasaron las pruebas, ESLint, formato, seguridad y exportación para /index. Chromium verificó toque con movimiento reducido en 390 × 844 y teclado y ratón en 1280 × 720. Comprobé el foco en ambos destinos, el encuadre al volver y la conservación de la búsqueda. Sin errores de consola.
- Pendientes la referencia oficial y el acceso al catálogo en la alternativa Canvas 2D.

## 2026-12-22 — regreso al encuadre de la mesa

- La [ficha visitada](reviews/volver-taller.png) permite [volver al taller](reviews/mesa-restaurada.png) con el desplazamiento horizontal guardado durante la visita. Recargar la página borra esa posición.
- Pasaron las pruebas, ESLint, seguridad, formato y la exportación para /index. En Chromium comprobé el regreso por toque en 390 × 844 con movimiento reducido y por teclado en 1280 × 720. El monitor mantuvo las mismas coordenadas, incluso tras desplazarlo 87 píxeles en móvil. Escape devolvió el foco al botón. Sin errores de consola.
- Sigue pendiente la referencia oficial. El próximo objetivo es conectar la pantalla de código con el catálogo de software.

## 2026-12-22 UTC — monitor interactivo del taller

- Vinculé el [monitor de señales](reviews/monitor.png) con la [ficha de monitoreo y control](reviews/monitoreo.png) mediante la cámara de Three.js. El acceso general a electrónica se mantiene en las dos versiones del taller.
- Pasaron las pruebas, ESLint, formato, seguridad y exportación para /index. Chromium verificó la salida y regreso del indicador al desplazar la mesa, el toque en 390 × 844 con movimiento reducido, el teclado en 1280 × 720 y el foco en ambos destinos. Sin errores de consola.
- Falta la referencia visual oficial. El siguiente objetivo es volver desde la ficha al encuadre anterior del taller.

## 2026-12-21 — del taller a los trabajos de electrónica

- Desde master 940180b, el [taller](reviews/taller-electronica.png) enlaza a la [sección profesional](reviews/electronica-taller.png). El botón de esa sección abre directamente el taller.
- Pasaron las pruebas, ESLint, seguridad, formato y la exportación para /index. En Chromium verifiqué el enlace táctil con movimiento reducido en 390 × 844 y la navegación por teclado en 1280 × 720. En ambos casos comprobé el foco al llegar, al volver y tras Escape. Sin errores de consola.
- El PR #38 sigue separado. Falta la referencia oficial. El siguiente paso es asociar un instrumento del taller a un trabajo documentado.

## 2026-12-20 — siete balizas del panorama

- Medí los centros luminosos de horizonte.webp y compartí las siete posiciones entre la portada y el panorama. Los halos cambian de opacidad por nivel sin cubrir las luces pintadas.
- Comprobé el panorama en 1280 × 720 y 390 × 844. Las siete posiciones coinciden al redondear a píxeles de la ilustración. La pausa detuvo los siete pulsos. Escape y el salto al panorama funcionaron sin errores ni avisos en la consola.
- Pasaron npm test, ESLint y la compilación para /index. La referencia oficial sigue ausente. Queda pendiente reconstruir la celosía para apagar por completo las luces de los dos niveles inferiores.

## 2026-12-18 — base de evolución y validación previa a PR

- Verificado que origin es https://github.com/eddyomar1/index.git.
- Consultado GitHub y obtenido el master actual (e53fde0, integración del PR #15).
- Confirmado que el despliegue de ese commit terminó correctamente.
- Revisado el sitio publicado en móvil: la portada identifica el perfil y enlaza
  a proyectos y GitHub; el resto de secciones conserva catálogo, trabajos
  industriales, laboratorio y contacto.
- Probada la búsqueda “diseno 3d”: devuelve la ficha P3W aunque falte la tilde.
- Probada la galería con 43 fotos: la flecha izquierda desde la primera lleva a
  la última; Escape cierra el visor y devuelve el foco al botón de apertura.
- La ruta solicitada docs/references/world-reference.webp no está en el árbol
  actual de master ni en el checkout. No se usó otra imagen como sustituto.
- No existían ROADMAP.md, PROGRESS.md, ART_DIRECTION.md ni ARCHITECTURE.md.
- El workflow de Pages ejecutaba validaciones al desplegar desde master, pero
  no había validación automática para los pull requests.
- Este cambio crea los cuatro documentos de seguimiento y un workflow separado
  de validación de pull requests. No modifica el sitio publicado.

## Estado técnico observado

- La página sigue siendo un portafolio de secciones, no un mundo explorable.
- Hay una portada pixel art existente, sonido opcional, fichas estáticas, búsqueda
  y filtro, galería con teclado, Morse y paneles de mascotas/Web3.
- package.json no define un script de pruebas automatizadas.
- El build de Pages usa NEXT_PUBLIC_BASE_PATH=/index y exportación estática.
- La siguiente decisión visual depende de recuperar la referencia oficial.

## Próximos pasos

1. Añadir la referencia oficial al repositorio y registrar su proporción, detalle
   y paleta antes de rediseñar el exterior.
2. Prototipar una única escena exterior que preserve el contenido y tenga enlaces
   accesibles como alternativa.
3. Evaluar movimiento y colisiones en esa escena antes de ampliar el alcance a
   interiores o primera persona.

## Validación de esta rama

- Instalación limpia con npm ci --ignore-scripts: correcta.
- Sincronización pública: 38 repositorios revisados y 6 proyectos generados.
- npm run lint, npm run format:check y npm run typecheck: correctos.
- Auditoría con npm audit --audit-level=high: pasó el umbral configurado; npm
  informó una vulnerabilidad moderada transitiva en semver.
- Build estático con NEXT_PUBLIC_BASE_PATH=/index: correcto; se generaron la
  portada y las tres fichas de proyecto.
- npm run security:check: correcto.
- Al inicio de esta rama no existía un script de pruebas; ahora se añade npm test.

## 2026-12-18 — pruebas unitarias para el catálogo

- Extraje la normalización y el filtrado a una función pura para probarlos sin renderizar React.
- Añadí cuatro pruebas para tildes, palabras combinadas, filtros por tipo y búsqueda vacía.
- El workflow de PR y el de Pages ejecutan npm test antes de compilar o publicar.
- No se incorporaron dependencias de pruebas.
- npm test: 4 de 4 pruebas pasaron.
- npm run lint, npm run format:check, npm run typecheck, build con /index y npm run security:check: correctos.
- npm audit --audit-level=high pasó el umbral configurado y reportó una vulnerabilidad moderada transitiva en semver.

## 2026-12-18 — pulso ambiental de las balizas

- Reinspeccioné el sitio publicado y confirmé que la portada usa la ilustración pixel art de cabaña, lago y torre; la referencia oficial docs/references/world-reference.webp sigue ausente.
- Añadí cinco halos CSS con pulsos desfasados, alineados a las luces rojas ya dibujadas. No alteré el arte, su encuadre ni la torre; el efecto se desactiva en tabletas y móviles por el recorte cover.
- La preferencia prefers-reduced-motion usa la regla global existente y deja el halo sin movimiento perceptible.
- El primer git fetch origin falló por DNS; el reintento con acceso de red refrescó las ramas sin nuevos commits en master (e53fde0). GitHub confirmó que el PR #16 sigue abierto, mergeable y sin revisiones ni comentarios.
- npm test, npm run lint, npm run format:check, npm run typecheck, el build estático con /index, npm run security:check y git diff --check: correctos.
- Revisé la portada en escritorio y en móvil; el contenido y el catálogo siguen accesibles, y la consola no mostró errores ni advertencias.

## 2026-12-18 — remediación de semver transitivo

- Verifiqué el remoto de index y actualicé las referencias; master está en 8b9f048, el PR #16 fue integrado y el despliegue de Pages pasó.
- Confirmé que docs/references/world-reference.webp continúa ausente. La portada publicada conserva su ilustración actual; no se trató como sustituto de la referencia oficial.
- npm audit identificó una alerta moderada de ReDoS en semver 6.3.1 y 7.8.5. El arreglo disponible cambió solo esas entradas del lockfile a 6.3.2 y 7.8.6; package.json no cambió.
- npm ci --ignore-scripts y npm audit --audit-level=moderate: correctos; cero vulnerabilidades.
- npm test, npm run lint, npm run format:check, npm run typecheck, build estático con /index y npm run security:check: correctos.
- Revisé la página publicada: conserva la portada y muestra 6 de 15 proyectos; consola sin errores ni advertencias.

## 2026-12-19 — umbral de auditoría en CI

- PR #17 continúa abierto y mergeable; su corrección del lockfile dejó npm audit sin vulnerabilidades.
- El workflow anterior auditaba con nivel high, por lo que no detenía futuras alertas moderadas como la que motivó el PR.
- Cambié CI y Pages a npm audit --audit-level=moderate; la instrucción ahora cubre el nivel que se acaba de corregir.
- El sitio publicado sigue disponible y conserva navegación, portada y catálogo; no modifiqué la interfaz.
- La referencia docs/references/world-reference.webp sigue ausente; el trabajo de escena continúa pendiente de recibirla.

## 2026-12-19 — identidad profesional estructurada

- El remoto correcto se actualizó a master d5711b2; el PR #17 ya está integrado y la auditoría moderada dejó de bloquear el flujo.
- El PR #18 de puntos de interés fue cerrado sin fusionarse y sin comentarios ni revisiones; no lo reabrí ni dupliqué.
- Añadí JSON-LD de tipo Person con nombre público, nombre usado en el sitio, perfil profesional, habilidades verificadas y perfil de GitHub. El HTML estático lo incluye sin dependencia ni JavaScript de cliente.
- No añadí imagen personal ni credenciales que no estén confirmadas. La referencia oficial docs/references/world-reference.webp continúa ausente.
- npm test: 4 de 4; lint, formato, typecheck, security:check y build estático /index: correctos. npm audit --audit-level=moderate: cero vulnerabilidades.
- El HTML exportado contiene un único JSON-LD válido con identidad y perfil comprobados; el navegador local no mostró errores ni advertencias y las solicitudes de recursos respondieron 200.
- PR #19 está abierto; las comprobaciones de GitHub Actions para su primer commit terminaron correctamente.

## 2026-12-19 — paisaje inmersivo

- «Vivir la experiencia» abre la ilustración existente con estrellas, meteoros, reflejos y balizas. Escape o la cruz devuelven al portafolio.
- En vertical se puede recorrer el panorama horizontalmente. En escritorio la barra aparece al acercar el puntero al borde derecho.
- Sigue pendiente la referencia oficial para comparar la composición.

## 2026-12-19 — controles del paisaje inmersivo

- Partí de master a277dac tras la integración del PR #20. La referencia oficial sigue pendiente. Documenté la propuesta de capas en ART_DIRECTION.md sin cambiar la ilustración.
- Incorporé pausa y reanudación para el cielo, las balizas y el agua. Las flechas recorren el panorama cuando supera el ancho disponible.
- En 1280 × 720, dos capturas en pausa coincidieron y las 22 animaciones CSS se reanudaron. En 390 × 844, cuatro pulsaciones desplazaron la vista de 1003 a 743 px. Pausar y reanudar conservó esa posición.
- Escape y el botón de salida devolvieron el foco a «Vivir la experiencia». No hubo errores ni avisos en la consola.
- Pasaron las cuatro pruebas del catálogo, ESLint, TypeScript, el control de seguridad y la exportación para /index. La auditoría de npm informó de cero vulnerabilidades.

## 2026-12-19 — baliza superior en dos escalas

- En el borrador #27, la torre completa y el detalle 3× comparten el mismo grupo SVG. Ajusté la máscara del halo y la continuidad del mástil apagado. La imagen original y la portada siguen intactas.
- Comprobé clic y teclado en 1280 × 720 y 390 × 844 sin avisos ni errores de consola. Pasaron npm test, ESLint, el control de seguridad y la exportación para /index.
- Sigue pendiente la referencia oficial. Antes de extender el ensayo a las otras seis luces, revisar cómo reconstruir los tramos de celosía bajo sus halos.

## 2026-12-20 — acceso al taller y repetición del paseo

- Los PR #27 y #28 ya están en master a661294. La referencia docs/references/world-reference.webp sigue pendiente.
- Añadí acceso estático al taller desde el lago y el sendero, repetición desde el taller y pausa de los efectos del panorama mientras está cubierto.
- Probé la exportación local para /index en 1024 × 640 y 390 × 844. Verifiqué el acceso directo, llegada automática, repetición con teclado, pausa al volver al lago y retorno del foco con Escape. La consola no mostró errores ni avisos.
- Pasaron npm test, ESLint, la compilación con TypeScript y el control de seguridad. Falta vincular los objetos del taller con contenido profesional y habilitar el movimiento libre.

## 2026-12-20 — validación de las texturas del mundo

- Actualicé la rama sobre master 6059c9e tras la integración del PR #32. El motor y las pruebas comparten las rutas de las seis texturas y los recortes del gato. La referencia oficial sigue pendiente.
- Las pruebas verifican formato, dimensiones, transparencia y las seis poses. La exportación compara las texturas con sus originales. En dos ensayos temporales rechazó un archivo ausente y otro modificado.
- Pasaron npm test, ESLint y la compilación para /index. Comprobé el bosque en 1024 × 640 y el taller en 390 × 844, el regreso al lago y Escape. La consola quedó sin errores ni avisos.
- Queda pendiente extender la comprobación de recortes a la cabaña y la vegetación.

## 2026-12-20 — recortes de la fachada y del bosque

- Partí de master 3632ba7 tras la integración de los PR #33 a #35. Sigue pendiente la referencia oficial. Las ilustraciones se conservan intactas.
- Centralicé los 20 recortes de Three.js y añadí el lago y el meteoro a la verificación de los ocho recursos exportados. La fachada se valida píxel a píxel dejando libres la puerta y las dos ventanas.
- Pasaron las 18 pruebas, ESLint y la exportación para /index. En Brave revisé el bosque y el gato en 1024 × 640, el taller y el lago en 390 × 844, el interruptor del maullido, la pausa y Escape. La consola quedó sin avisos ni errores.
- El panorama móvil conserva márgenes oscuros arriba y abajo. Revisar el encuadre vertical sin perder la torre ni distorsionar el arte.

## 2026-12-21 — panorama vertical a pantalla completa

- Partí de master 940180b con las fusiones #36 y #37. Eliminé el límite de ancho y la máscara vertical que dejaban franjas oscuras. La vista inicial muestra la cabaña y la torre. El reflejo del lago se descubre al desplazarse hacia la izquierda.
- Pasaron las pruebas, ESLint, formato, seguridad y la exportación para /index. En Chromium comprobé flechas, giro y Escape en 390 × 844, 1280 × 720 y 320 × 640. En el último tamaño probé movimiento reducido. Sin errores de consola.
- [Captura vertical](reviews/panorama-vertical.png). Falta la referencia artística oficial. Queda pendiente indicar cómo desplazarse en móvil.

## 2026-12-21 — pista para explorar el lago

- Amplié el PR #38 con una [pista temporal](reviews/pista-panorama.png) en vertical. Desaparece al desplazarse más de ocho píxeles o tras cinco segundos. Incluye instrucciones de teclado para lectores de pantalla.
- Pasaron pruebas, ESLint, formato, seguridad y exportación de /index. Chromium verificó el gesto táctil en 390 × 844, el temporizador con movimiento reducido en 320 × 640, la ausencia de la pista en 1280 × 720, las flechas y Escape. La consola quedó sin errores.
- Sigue pendiente la referencia oficial. El siguiente objetivo es enlazar el taller con los trabajos reales de electrónica.

## 2026-12-30 UTC — inspección de balizas

- La lupa permite inspeccionar los tres niveles de la torre en [móvil emulado](reviews/torre-movil.png) y [escritorio](reviews/torre-escritorio.png).
- Chromium verificó las siete posiciones, toque, teclado, Escape, foco y encuadre. Pasaron los recorridos del porche y el taller en Canvas y WebGL, 22 pruebas unitarias, exportación para /index, seguridad, formato y ESLint.
- Sigue pendiente la referencia artística oficial y la validación en Android físico. Próximo paso, comparar la baliza superior encendida y apagada.

La auditoría de GitHub detectó un aviso moderado en minimatch. Tras actualizar el bloqueo a 11.0.31, npm audit informó de cero vulnerabilidades.

## 2026-12-30 UTC — comparación de la baliza superior

- La lupa muestra la cima [apagada en móvil emulado](reviews/cima-apagada.png) y [encendida en escritorio](reviews/cima-encendida.png) sin cambiar la animación del paisaje.
- Chromium verificó el cambio de intensidad y la restauración exacta en ambas resoluciones, el teclado, el toque, el porche y el taller en Canvas y WebGL. Pasaron las 22 pruebas, la exportación para /index, ESLint, formato, seguridad y la auditoría de npm.
- Próximo objetivo, aislar las tres luces del nivel medio. Pendientes la referencia oficial y Android físico.

## 2026-12-30 UTC — seis balizas independientes

- Controles de izquierda, centro y derecha en la lupa del [nivel medio en móvil emulado](reviews/balizas-medio.png) y el [inferior en escritorio](reviews/balizas-inferior.png).
- Chromium comprobó que cada control oscurece el centro de su luz sin alterar los otros dos centros y que la captura se recupera al encenderla. Pasaron el panorama, el porche, el taller en Canvas y WebGL, 22 pruebas unitarias, exportación, formato, seguridad y ESLint. La auditoría de npm no detectó vulnerabilidades.
- Siguiente paso, aplicar las máscaras durante el parpadeo del panorama. Pendientes la referencia oficial y Android físico.
