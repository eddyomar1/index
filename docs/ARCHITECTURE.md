# Arquitectura

## Estrellas del lago

`data/lake-stars.json` registra los centros en píxeles desde la esquina superior
izquierda de `public/world/lake.webp`. El campo `peak` guarda el máximo de
0,2126 R + 0,7152 G + 0,0722 B en un área de 3 × 3 píxeles. La prueba de
texturas comprueba los centros y el brillo. `Horizon` convierte las posiciones
en porcentajes del panorama para mantener la alineación al desplazarlo.
La animación CSS solo modifica la opacidad.

## Estrellas fugaces

`data/lake-meteors.json` delimita dos rectángulos de proporción 2:1 en la
cuadrícula de 1983 × 793. Cada elemento de `Meteors` alinea la portada y el
lago con el mismo tamaño y posición de fondo. La mezcla `difference` aísla
las estelas y `plus-lighter` añade su luz sobre el panorama. Una máscara
diagonal suaviza las diferencias de compresión. Sin las dos mezclas CSS o
con movimiento reducido, solo se muestra el cielo de fondo. El ciclo dura
13 segundos y cada paso ocupa el 8 % del ciclo.

## Luz interior del lago

`Horizon` conserva el estado de «Luz interior» durante la vida de la página.
El botón usa `aria-pressed`. Al apagarlo, `CabinLights` proyecta un recorte SVG
de la textura del lago, con una matriz de color y cuatro máscaras de bordes
suaves en `data/cabin-lights.json`. Al encenderlo, se retira el SVG. El paseo
y el taller mantienen sus propias texturas y su iluminación original.

El botón «Porche» controla una segunda máscara SVG de 73 × 83 píxeles en
`PorchLight`. Conserva el encuadre salvo cuando la lámpara queda fuera de
vista o a menos de 32 píxeles del borde. Con el servidor de prueba del taller
activo, ejecutar `node scripts/check-porch.mjs` para comparar las primeras
600 filas del panorama y comprobar los controles a distintos anchos.

## Sitio actual

- **Aplicación:** Next.js 16 con Pages Router, React 19 y TypeScript.
- **Presentación:** Tailwind CSS y estilos globales en styles/globals.css.
- **Despliegue:** exportación estática (output: 'export') a GitHub Pages.
  NEXT_PUBLIC_BASE_PATH=/index configura la ruta del proyecto; las rutas de
  archivos públicos pasan por lib/basePath.ts.
- **Rutas:** pages/index.tsx compone portada y secciones; las fichas de proyecto
  se generan desde pages/proyectos/[slug].tsx y lib/projectCases.ts.
- **Contenido:** data/projects.json contiene proyectos curados;
  scripts/sync-github-projects.mjs actualiza la lista pública generada. Las
  fotos industriales se enumeran en tiempo de build desde public/img/industrial.
  pages/index.tsx publica un nodo Person de JSON-LD con el nombre, perfil,
  habilidades y GitHub ya mostrados en el sitio.
- **Interacción:** componentes de components/ implementan menú, búsqueda,
  galería con diálogo nativo, laboratorio Morse, sonido ambiental y demos
  opcionales. lib/ centraliza URL seguras, base path, datos y acceso opcional a
  Supabase. La portada y el lago comparten las balizas SVG de la torre en todos los tamaños de pantalla.
- **Assets:** archivos estáticos viven en public/; no se usa un servidor de
  ejecución para renderizar las páginas exportadas.

## Pruebas

- Node.js ejecuta las pruebas con su módulo integrado. Las pruebas de texturas usan Sharp como dependencia de desarrollo. No se incluye en el navegador.
- El motor y las pruebas leen las rutas de Three.js y los 20 recortes del cielo, la vegetación, la fachada, el taller y el gato de `data/world-atlas.json`. Cada región indica la esquina superior izquierda, el ancho y el alto en píxeles. Al sustituir imágenes, revisar las dimensiones y los recortes antes de actualizar el archivo.
- `npm test` decodifica los ocho WebP, incluida la portada, verifica sus dimensiones y comprueba la transparencia del bosque, la fachada y el gato. Cada recorte de vegetación y cada pose del gato deben contener píxeles visibles y transparentes según el umbral del material. Al terminar `npm run build`, el paso postbuild compara cada textura de `out` con su original en `public` byte por byte.
- lib/projectSearch.mjs contiene la lógica pura de búsqueda y filtrado; tests/projectSearch.test.mjs cubre acentos, palabras combinadas y tipos.

Las rutas del lago y la portada se mantienen en `data/panorama.json` para que el cargador de Three.js no las solicite al iniciar el paseo. El control de exportación incluye ambos recursos. La prueba de fachada comprueba que cada píxel pertenezca a un único panel o a uno de los tres huecos de la puerta y las ventanas.

## Validación y publicación

- .github/workflows/gh-pages.yml compila, revisa dependencias y seguridad, y
  publica al recibir cambios en master.
- Los workflows de PR y Pages usan npm audit --audit-level=moderate para bloquear
  alertas moderadas o superiores antes de validar o publicar.
- Esta rama añade .github/workflows/ci.yml para repetir las comprobaciones en
  los pull requests dirigidos a master, incluyendo npm test, sin publicar ni pedir permisos de Pages.
- El CI usa GITHUB_TOKEN con permiso de lectura para descubrir los proyectos
  públicos; deshabilita Supabase y la página administrativa durante la compilación.

## Arquitectura prevista para el mundo interactivo

Esta estructura es una propuesta, todavía no implementada:

- Mantener pages/index.tsx como entrada y separar el exterior en una escena
  modular, por ejemplo components/world/WorldScene.tsx.
- Mantener configuración de ubicaciones e interacciones en datos, separada del
  renderizado y del control del personaje.
- Separar representación visual, estado de exploración, controles y detección
  de colisiones para poder probarlos independientemente.
- Usar una capa HTML accesible para etiquetas, diálogo e interacción; Canvas o
  WebGL solo si el prototipo visual lo justifica.
- Compartir ubicación y estado entre modos RPG y primera persona cuando ambos
  existan, sin depender de un backend.
- Mantener navegación HTML directa como alternativa, carga progresiva de assets,
  soporte para teclado y toque, y la ruta /index de GitHub Pages.
- No fijar proporciones, mapa ni arquitectura de sprites hasta que la referencia
  principal esté disponible.

## Vista inmersiva

Horizon.tsx abre un diálogo nativo con la imagen de portada. CSS anima el cielo y la torre. Un canvas de 300 × 84 desplaza franjas del lago a un máximo de 20 fps. Se detiene al cerrar, ocultar la pestaña o solicitar movimiento reducido.

El diálogo usa las flechas izquierda y derecha cuando el paisaje desborda la ventana.
La máscara de `data/lake-water.json` usa coordenadas del panorama original.
Cada franja excluye los límites derecho e inferior. El lienzo solo pinta
los tramos de agua y deja transparentes los huecos entre ellos. La prueba
comprueba que el margen de tres píxeles de desplazamiento tampoco alcance
las siluetas oscuras. El umbral de rojo se calibró para esta ilustración.

El botón de visibilidad usa `aria-expanded` y `aria-controls` para la fila
inferior del lago. El atributo `hidden` la retira también de la navegación
por teclado. La salida y la pausa permanecen fuera del grupo. El cierre
restablece la fila. Con la vista previa local en el puerto 8795, ejecutar
`node scripts/check-panorama.mjs` para verificar foco, giro y reapertura.

La presencia de `.panorama-toggle` agrupa los controles superiores del lago
a la izquierda. En vistas de proporción 1:2 o más estrechas, la salida pasa
a la segunda fila si hay botón de pausa. El desplazamiento horizontal no
cambia la posición de los controles. La prueba del panorama comprueba que
permanezcan fuera del halo superior y no se solapen.

Inicio centra el reflejo del lago y Fin lleva a la cabaña hasta el límite
del panorama. El botón alterna los destinos y se omite cuando coinciden.
El observador de tamaño conserva el punto seleccionado hasta que un
desplazamiento manual fija el centro como fracción del ancho de la ilustración.
Al girar, se conserva esa coordenada aunque el navegador limite temporalmente
el desplazamiento o muestre toda la imagen. El observador registra la posición
resultante para distinguir el ajuste automático del siguiente gesto manual.
La prueba de panorama admite el prefijo de capturas `ROTATION_CAPTURE`.

La pausa conserva el encuadre y el tiempo de animación del agua. CSS congela el cielo
y las balizas. Con movimiento reducido, la escena es estática y el control se oculta.
El sonido ambiental es independiente.

### Paseo a la cabaña

El enlace «Proyectos de software» consulta la posición actual de la mesa mediante `Trail.getPan()` y usa el mismo recorrido que los monitores. La sección `#proyectos` recibe el foco y ofrece el regreso solo si se abrió desde el taller. Al regresar se enfoca el enlace de software. El proveedor `WorkshopVisitProvider` en `pages/_app.tsx` conserva la visita entre rutas de Next.js, incluidas las luces y la posición de la mesa. Solo «Volver al taller» marca el regreso pendiente con `onNavigate`. La portada consume esa marca una vez. Una recarga o una pestaña nueva empieza sin visita.

Antes de abrir una ficha, `Horizon` guarda en memoria el destino elegido y la fracción de desplazamiento horizontal. Al volver desde la ficha, recalcula el centro del destino para el ancho actual o recupera la fracción si hubo desplazamiento manual. Las entradas independientes mantienen el encuadre inicial. La posición se pierde al recargar la página.

La puerta del panorama es un botón nativo con un área mínima de 44 × 44 píxeles CSS. Su centro corresponde a (1828, 491) en la ilustración de 1983 × 793. Desaparece al ocultar los controles. Comparte el cambio de escena de «Ver taller» y mantiene el panorama montado. Al entrar por la puerta, el foco pasa a «Volver al lago» y se devuelve a la puerta si sigue dentro del encuadre.

Al abrir «Vivir la experiencia», `components/Trail.tsx` superpone al panorama un canvas que usa un reloj local. La pausa, el cambio de pestaña y el cambio de tamaño conservan el tiempo. Al cerrar el diálogo se desmonta el paseo. «Saltar al panorama» recupera las flechas y el desplazamiento del lago. Con movimiento reducido se abre directamente el panorama y «Recorrer el sendero» permite iniciar el paseo de forma explícita.

El diálogo importa `lib/world.ts` bajo demanda. Three.js proyecta una escena 2.5D con terreno curvo, vegetación instanciada, cables, luces y una puerta con bisagra. La fachada y el taller son planos ilustrados a diferentes profundidades. El atlas del gato incluye seis poses. Las poses activas se escalan según la anchura de la cabeza. La cámara sigue una trayectoria fija. Si falla WebGL o la carga de recursos, `lib/trail.ts` y `lib/cabin.ts` mantienen el recorrido en Canvas 2D.

Las texturas de `public/world/` son ilustraciones originales generadas con la imagen de portada como referencia. Las coordenadas de los atlas se expresan en píxeles. Al sustituir una textura hay que revisar las regiones en `data/world-atlas.json`. Se reutiliza `public/img/horizonte.webp` para las montañas y el cielo.

En la vista del lago, `lake.webp` mantiene la proporción 1983 × 793 y permite desplazamiento horizontal. `Meteors.tsx` anima las dos estelas de la portada sobre el cielo. Con movimiento reducido se ocultan las estrellas fugaces.

En Three.js, el gato salta a la ventana a los 16 s y baja antes de que la puerta se abra a los 22 s. Al entrar, salta a la silla, ladea la cabeza durante 1,5 s y maúlla durante los primeros 0,8 s antes de bajar y salir corriendo. El gesto y el sonido sintetizado comparten los tiempos de `lib/meow.ts`. El interior permanece visible hasta volver al lago, repetir el paseo o cerrar.

Horizon distingue tres escenas. Desde el lago o el sendero, «Ver taller» muestra
el interior sin recorrer el bosque. La llegada automática
activa la misma vista. «Repetir paseo» reinicia el reloj sin recargar la escena.
Mientras el canvas cubre el panorama, se suspenden los efectos del lago y el
cielo. El control de pausa también detiene el taller.

La vegetación próxima combina troncos cilíndricos y capas curvas radiales. El shader flexiona las puntas en función de la distancia a la cámara. Las rocas usan mallas cerradas. El segundo tramo de cielo excluye el disco solar. La persiana del taller sube en la aproximación final, después de dejar atrás el horizonte.

La puerta tiene cuatro cristales sobre dos paneles. Las ventanas laterales muestran estantes y equipos detrás del vidrio. En WebGL, `lib/workshop.ts` actualiza la textura interior hasta 18 veces por segundo. El cautín, los cables y la mesa se componen una vez. Las señales se recortan dentro de cada pantalla y el vapor se superpone sin desplazar el fondo. Los cuatro cristales de la puerta dejan ver el taller detrás del gato. Con movimiento reducido, el taller conserva una vista estática. En vertical se puede arrastrar o usar las flechas para explorar la mesa. El sendero alternativo conserva su ilustración simplificada hasta entrar al taller.

## Navegación del taller

El enlace a `#electronica` cierra el diálogo y enfoca la sección antes de que
el navegador siga el fragmento. El botón de la sección usa
`HorizonHandle.openWorkshop()` para abrir el mismo diálogo sin recorrer el
sendero. Al cerrar, el navegador devuelve el foco al botón que lo abrió.
La sección y sus trabajos siguen disponibles en el HTML exportado.

La pantalla de código usa el punto (260, 312) y el monitor de señales usa
(365, 312) en la cuadrícula de 630 unidades del taller. Three.js proyecta
los dos puntos con la cámara activa al montar la
escena, cambiar el tamaño o desplazar la mesa. El enlace HTML conserva un
área mínima de 44 × 44 píxeles. Se oculta si sale del encuadre o falta la ficha
de destino. El enlace general a electrónica también está disponible en Canvas 2D.

Antes de importar Three.js, `Trail` comprueba si el navegador permite crear
el contexto WebGL 2. Si no está disponible, `lib/canvasWorkshop.ts` dibuja
la textura estática del taller y coloca los enlaces con el mismo recorte.
Solo redibuja al cambiar la vista o cargar la ilustración. El taller ligero
omite el gato animado, el maullido y la pausa. El paseo conserva su pausa.

Al abrir la ficha, `Horizon` guarda el desplazamiento horizontal de `Trail`.
Un nuevo paseo empieza con la mesa centrada. Recargar borra el encuadre.
El catálogo o la ficha visitada desde la escena muestra «Volver al taller». Al reabrirlo
se crea otra escena con el mismo desplazamiento relativo. El reloj de las
animaciones vuelve al instante de entrada.

Si falla `studio.webp`, el taller muestra una lista de los destinos disponibles
en la página. El reintento conserva la lista hasta recuperar la imagen. Si
el foco sigue en el menú, pasa al primer monitor visible cuando carga la mesa.
El desmontaje libera los eventos de carga y de error de la imagen.

Si WebGL pierde el contexto, `Trail` registra el destino del monitor que
tenía el foco. Al cargar la mesa en Canvas 2D o aparecer el menú alternativo,
intenta enfocar ese mismo destino sin desplazar la página. Si el visitante
ya eligió otro control durante la transición, se respeta su elección.

## Gestos de la mesa

El lienzo reserva el gesto táctil al empezar el contacto para que el navegador
no suprima el siguiente clic tras un arrastre rápido. Los enlaces de los
monitores son elementos HTML independientes y conservan su activación nativa.
Solo el puntero principal inicia el arrastre. El identificador y la coordenada
se descartan al soltar, cancelar o perder la captura.

Para verificarlo en Chromium con entrada táctil, abrir el taller en 390 × 844,
arrastrar 48 píxeles y tocar enseguida el monitor de código. Volver del catálogo
y repetir en sentido contrario. Con dos dedos, el segundo contacto no debe
cambiar la posición inicial del primero. Tras cancelar el gesto, un nuevo
arrastre debe funcionar sin saltos.

Si el desplazamiento o un cambio de tamaño ocultan el monitor enfocado,
`Trail` actualiza primero ambos enlaces y después enfoca el que sigue visible.
Si los dos quedan fuera del encuadre, enfoca «Ver trabajos de electrónica».
Volver a mostrar un monitor no quita el foco al control actual. La recuperación
por pérdida del contexto WebGL mantiene su propio destino pendiente.

Al volver desde un trabajo, la página pasa el identificador del monitor a
`Horizon`. En la primera proyección disponible, `Trail` conserva el encuadre
guardado si el enlace cabe en pantalla o centra la mesa si queda fuera.
El foco vuelve al enlace salvo que el visitante ya haya cambiado de control.
Desplazar la mesa cancela la restauración pendiente.

Inicio y Fin usan la misma lógica de encuadre que el regreso al taller.
Con el menú de respaldo, enfocan el primer o último enlace disponible.
Los enlaces superpuestos excluyen las transiciones CSS para seguir al lienzo
incluso con la duración global de movimiento reducido.

En el taller, la primera flecha horizontal muestra los atajos en una región
de estado sin mover el foco. La ayuda sustituye al aviso táctil y se retira
a los seis segundos, al usar Inicio o Fin o al iniciar un arrastre. En vistas
de hasta 370 píxeles de alto se reserva para lectores de pantalla.

## Prueba de gestos del taller

La prueba usa Playwright Core con un proceso de Chromium aislado y gestos
emulados. Desde la raíz, con las dependencias instaladas, preparar la vista
previa local de Pages en una terminal.

```sh
NEXT_PUBLIC_BASE_PATH=/index NEXT_PUBLIC_ENABLE_SUPABASE=false ENABLE_ADMIN_PAGE=false npm run build
preview=$(mktemp -d)
ln -s "$PWD/out" "$preview/index"
python3 -m http.server 8795 --bind 127.0.0.1 --directory "$preview"
```

En otra terminal, ejecutar ambas variantes. Para otro ejecutable, definir
`CHROMIUM_PATH` con su ruta absoluta. La ruta predeterminada es
`/usr/bin/chromium`. La captura final es opcional.

```sh
npm run test:workshop
WORKSHOP_WEBGL=1 WORKSHOP_CAPTURE=/tmp/taller.png npm run test:workshop
```

Cada recorrido comprueba el desplazamiento horizontal en vertical, el toque
del enlace, el foco del destino y el regreso al monitor en horizontal.
Detener el servidor con Ctrl+C al terminar.

El botón «Centrar monitores» usa la misma proyección que los enlaces.
Se muestra al desplazar la mesa si un destino existente queda fuera del
encuadre. Restablece el desplazamiento y enfoca el primer enlace recuperado.
La prueba comprueba ambos extremos a 320 píxeles y la recuperación individual
a 390 píxeles. La variable `WORKSHOP_EDGE_CAPTURE` permite guardar la vista
del extremo izquierdo.

## Inspección de la torre

`TowerInspector` amplía tres regiones fijas de la imagen del lago con un SVG de 196 × 80 unidades. Comparte las coordenadas de los dos grupos laterales con `TowerLights`. Los círculos señalan las luces sin modificar los píxeles de la escena. En la cima se alterna la imagen original con la máscara SVG de `UnlitMast`, compartida con el panorama. Solo el panorama anima la máscara. En los niveles medio e inferior, cada baliza se identifica por nivel y coordenada horizontal. El componente `UnlitBeacon` atenúa el halo mediante un degradado multiplicativo de radio 18 y dibuja una carcasa de 6 × 6 unidades. Es una aproximación local al estado apagado. El componente permanece montado durante la visita y devuelve `null` cuando los controles están ocultos o se visita otra escena. Así conserva la selección sin dejar elementos interactivos ocultos. Al cerrar la experiencia se desmonta y una entrada nueva empieza en la cima. El regreso desde monitoreo sigue recuperando la visita guardada. `RETAIN_CAPTURE` guarda las vistas al regresar del taller. `SIDE_CAPTURE` guarda las vistas con la luz central apagada. La prueba de Chromium comprueba la caída de intensidad en el centro y la restauración exacta de la captura. `BEACON_CAPTURE` permite guardar ambas fases.

El diálogo nativo captura el teclado y devuelve el foco a la lupa al cerrar. La prueba de panorama cubre los tres niveles, el cierre y el encuadre. `TOWER_CAPTURE` indica el prefijo de las capturas.

### Parpadeo en el lago

`Horizon` proporciona la ruta del lago a `TowerLights`. Cada nivel comparte el desfase de su halo con la máscara inversa durante un ciclo de dos segundos. La opacidad del grupo SVG aísla la mezcla de colores, por lo que se reutiliza la imagen del lago dentro de seis recortes de radio 18. Los extremos recuperan el tono de las nubes con un degradado y el centro conserva el contraste del metal. La portada conserva su comportamiento anterior.

La pausa detiene las animaciones CSS. Con movimiento reducido queda visible la ilustración estática. `CYCLE_CAPTURE` permite guardar las fases del panorama en la prueba de Chromium.

### Regreso desde monitoreo y control

La lupa y el monitor del taller enlazan a la misma ficha industrial. Una visita iniciada en la torre incluye el nivel, el estado de la cima y las posiciones apagadas. El enlace cierra primero la lupa y después el panorama para poder enfocar la ficha. Al volver, `Horizon` recupera el encuadre y consume una sola vez la solicitud de apertura de la lupa. El botón de la torre recibe el foco antes de abrir el diálogo para recuperarlo al cerrar. La visita se mantiene en memoria hasta recargar o elegir otra ficha.

### Lupa en horizontal

El diálogo abierto utiliza dos columnas CSS en horizontal a partir de 30 rem de ancho y hasta 36 rem de alto. La primera contiene la imagen y la ayuda, la segunda las acciones. Se respetan los márgenes seguros y se mantiene el desplazamiento interno para ampliaciones de texto. La prueba de panorama verifica cinco tamaños entre 480 × 320 y 1280 × 720, incluido el regreso a vertical. La variable `LANDSCAPE_CAPTURE` indica el prefijo de las capturas.

### Etiquetas de la puerta y la torre

Cada botón conserva su nombre accesible y contiene una etiqueta visual con `aria-hidden`. El foco visible o un puntero con capacidad de pasar por encima revela la etiqueta. Al abrir el diálogo de la torre se ocultan ambas. La prueba `node scripts/check-panorama-labels.mjs` usa la exportación en el puerto 8795, comprueba cuatro tamaños y acepta el prefijo `LABEL_CAPTURE`.

En pantallas táctiles sin detección de puntero suspendido, `data-hint` muestra ambas etiquetas durante los cinco segundos de la pista inicial. Desplazar el panorama o activar un botón descarta la pista. Las etiquetas dejan pasar los gestos. La variable `TOUCH_CAPTURE` permite guardar las cuatro capturas táctiles. La comparación de píxeles del porche espera a que termine la pista para aislar el cambio de iluminación.
