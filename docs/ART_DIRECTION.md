# Dirección artística

## Referencia principal

La referencia oficial de este proyecto debe ser
docs/references/world-reference.webp. Esa ruta no existe en master al 18 de
diciembre de 2026. La imagen del encabezado actual, public/img/horizonte.webp,
es parte del sitio publicado, pero no se tratará como reemplazo de la referencia
solicitada.

Hasta incorporar la referencia, conservar el arte existente y limitar los
cambios visuales a correcciones que no impongan una composición nueva. No crear
una referencia alternativa ni describir como inspeccionados detalles de una
imagen que no está disponible.

## Interacción visual actual

La portada usa public/img/horizonte.webp; sigue siendo el arte existente del
sitio, no el reemplazo de la referencia oficial. Un halo CSS acompaña cinco
luces rojas que ya están dibujadas en la torre, sin cambiar el archivo ni su
composición. Se oculta en tabletas y móviles porque allí la imagen se recorta de
otra forma. La regla global de prefers-reduced-motion limita el efecto a un
solo fotograma.

## Criterios que deberán guiar cada escena

- Pixel art con densidad de píxel, nivel de detalle y perspectiva consistentes.
- Atmósfera nocturna en azul marino y violeta, con atardecer rosa y naranja.
- Luz interior cálida y contraste legible entre zonas iluminadas y oscuras.
- Profundidad por capas de montañas, horizonte, lago reflectante, pinos y terreno rocoso.
- Cabaña de madera integrada con el paisaje y luz interior cálida.
- Antena parabólica visible como parte del entorno de telecomunicaciones.
- Composición cinematográfica con profundidad y contraste entre planos.
- Cielo con estrellas, luna creciente y estrellas fugaces.
- La torre debe conservar proporciones y estructura reconocibles: celosía metálica,
  antenas y luces rojas de navegación.
- Evitar estructuras genéricas, siluetas demasiado simplificadas, filtros borrosos
  y estilos de arte que no pertenezcan al mismo mundo.

## Movimiento y accesibilidad

- Usar movimiento ambiental sutil y con una función clara.
- Respetar prefers-reduced-motion; toda información necesaria debe seguir visible.
- El audio debe ser opcional y tener un control claro de pausa o silencio.
- Cada objeto interactivo debe tener alternativa operable con teclado y nombre
  accesible.
- Mantener una presentación convencional para quien necesite llegar directamente
  a proyectos, experiencia o contacto.
- Probar contraste y lectura sobre las zonas claras y oscuras de cada fondo.

## Flujo para nuevos recursos

1. Añadir la referencia oficial y comprobar sus dimensiones y formato.
2. Documentar encuadre, horizonte, escala de la torre y zonas de luz antes de crear
   escenas derivadas.
3. Mantener una escala de píxel común y usar animaciones cortas, discretas.
4. Comprobar la escena en móvil, escritorio y movimiento reducido.
5. Optimizar los archivos sin introducir desenfoque ni alterar la silueta de la torre.
