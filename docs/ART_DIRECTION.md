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

La portada usa public/img/horizonte.webp. Un halo CSS acompaña las siete
luces rojas que ya están dibujadas en la torre, sin cambiar el archivo ni su
composición. En la portada se oculta en tabletas y móviles por el recorte.
En la vista inmersiva, los halos comparten el plano del panorama. Con movimiento
reducido se muestra la ilustración sin destellos animados ni ondulación del agua.

La ilustración actual contiene siete balizas y dos estelas pintadas. TowerLights.tsx
comparte sus coordenadas entre portada y panorama. Cada halo pulsa por nivel
sin tapar el centro original. La baliza central inferior está 4,5 píxeles más
arriba que las laterales en la imagen de 1983 × 793. Las luces pintadas siguen
visibles al detener los halos. El apagado real sigue en evaluación.

## Evaluación de capas para el exterior

Conviene probar primero una escena 2.5D con la cámara fija. La ilustración
actual mide 1983 × 793 píxeles. Para poder compararla con el resultado, se
conservarían el archivo original y la posición de cada recorte en esa cuadrícula.
Si se dispone del archivo por capas, conviene partir de él. El WebP aplanado
solo contiene los píxeles visibles.

- **Cielo.** Registrar el centro y brillo de cada estrella visible. Separar las
  dos estrellas fugaces con sus colas originales y reconstruir el cielo debajo
  antes de moverlas. Desactivar las estelas CSS al probar esos recortes para
  evitar duplicados.
- **Torre y cabaña.** Preparar una base apagada que conserve celosía, marcos y
  madera. Separar cada baliza, las ventanas y la lámpara del porche de sus halos
  y de la luz que proyectan. Apagar una fuente debe retirar también su reflejo.
- **Lago.** Delimitar el agua con una máscara que excluya orillas y pinos.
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
