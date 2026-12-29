# Dirección artística

## Referencia principal

La referencia oficial de este proyecto debe ser
docs/references/world-reference.webp. Esa ruta no existe en master al 20 de
diciembre de 2026. La imagen del encabezado actual, public/img/horizonte.webp,
es parte del sitio publicado, pero no se tratará como reemplazo de la referencia
solicitada.

Hasta incorporar la referencia, conservar el arte existente y limitar los
cambios visuales a correcciones que no impongan una composición nueva. No crear
una referencia alternativa ni describir como inspeccionados detalles de una
imagen que no está disponible.

## Interacción visual actual

La portada y el lago usan un SVG con las mismas coordenadas que las ilustraciones de 1983 × 793. En la fase oscura se cubre la luz pintada de la cima y se reconstruye la punta del mástil. Las seis balizas inferiores conservan su brillo de fondo y pulsan por nivel. El recorte adaptable de portada se aplica también a la capa SVG.

La baliza principal se apaga durante 1,2 s, se enciende en 0,1 s, brilla durante 0,4 s y se atenúa en 0,3 s. El recorrido Three.js y su alternativa Canvas siguen el mismo ritmo. Con movimiento reducido, las luces permanecen encendidas.

El panorama actual conserva sus estrellas pintadas. El halo violeta varía de
tamaño e intensidad según el brillo del núcleo y desaparece con movimiento
reducido. Se excluyeron la luna, las nubes y las luces de la torre. Las dos
estelas se obtienen de la portada sobre el fondo limpio del lago. Cada una
pasa por su posición original en el instante de máximo brillo. El movimiento
hacia abajo y a la izquierda sigue la dirección de las colas. La duración y
la separación temporal son decisiones de animación.

La luz interior apagada en el panorama es una interpretación en azul y violeta.
Conserva los marcos, la silueta de los objetos tras los cristales y la textura
de la madera. La lámpara del porche se controla por separado. El estado
apagado estima el tono del cristal y atenúa el halo, los postes y la baranda. Los reflejos de luz difusa
más allá de las máscaras no se han separado del atardecer.

## Evaluación de capas para el exterior

Conviene probar primero una escena 2.5D con la cámara fija. La ilustración
actual mide 1983 × 793 píxeles. Para poder compararla con el resultado, se
conservarían el archivo original y la posición de cada recorte en esa cuadrícula.
Si se dispone del archivo por capas, conviene partir de él. El WebP aplanado
solo contiene los píxeles visibles.

- **Cielo.** Registrar el centro y brillo de cada estrella visible. Mantener las
  estelas originales separadas del fondo. Si cambia una textura, revisar la
  alineación de ambas antes de volver a usar la diferencia de color.
- **Torre y cabaña.** Preparar una base apagada que conserve celosía, marcos y
  madera. Separar cada baliza, las ventanas y la lámpara del porche de sus halos
  y de la luz que proyectan. Apagar una fuente debe retirar también su reflejo.
- **Lago.** Mantener las ondas dentro de las franjas de agua de la máscara, sin mover las orillas ni los pinos.
  Separar el reflejo del sol y las pequeñas ondulaciones. Al pausar, ambas
  capas deben conservar su posición.

El [ensayo local](baliza.html) muestra la baliza superior a escala 1× y 3×. Al encenderla,
comparar el recorte recompuesto con el original a escala 1:1. Al apagarla,
revisar la continuidad del metal del mástil y comprobar que ningún píxel fuera
de la máscara cambió. Las zonas ocultas bajo el brillo requerirán interpretación
artística.

Para explorar en 3D, los planos lejanos pueden conservar el cielo y las sierras.
La cabaña, la torre y el terreno cercano necesitarán geometría y texturas de las
caras que la ilustración no muestra. Conviene validar primero que la vista desde
la cámara inicial conserve la silueta y el encuadre antes de permitir el giro.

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
