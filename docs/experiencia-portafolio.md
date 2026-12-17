# Recorrido del portafolio

## 1. Presentación y navegación

Al entrar, el visitante debe poder identificar a Eddy, entender qué desarrolla y elegir entre ver proyectos y abrir GitHub. La estación de radio ilustrada conecta la electrónica y la programación con el laboratorio Morse. En pantallas estrechas, la escena pasa debajo del texto para conservar la legibilidad.

El audio es opcional. Se genera localmente al activarlo y se detiene al ocultar la pestaña. La ilustración se sirve como WebP estático y sigue visible con movimiento reducido.

## 2. Proyectos y experiencia

- **Selección.** P3W muestra el vínculo con la electrónica, Sputnik presenta trabajo de interfaz y BAKA cubre aplicaciones de escritorio. Cada ficha explica el problema, el aporte y una decisión técnica. Para añadir una ficha, vincular su entrada en `lib/projectCases.ts` con un proyecto publicado de `data/projects.json`.
- **Catálogo.** Combinar búsqueda y tipo permite acotar resultados. La búsqueda ignora tildes y acepta varias palabras. Limpiar restablece ambos controles.
- **Electrónica.** Tres fotografías comentadas introducen la experiencia de campo. La galería carga una foto ampliada a la vez. Las flechas y los botones permiten avanzar y retroceder.
- **Laboratorio y contacto.** El visitante puede escuchar un mensaje en Morse sin instalar nada. Los recursos de mascotas y la demostración Web3 se solicitan al abrir cada panel. El correo sigue disponible junto al formulario.

## Comprobaciones antes de publicar

1. Compilar con `NEXT_PUBLIC_BASE_PATH=/index npm run build` y servir la carpeta `out` bajo `/index/`.
2. Revisar desde 320 px hasta escritorio con movimiento reducido. Cerrar el menú móvil con Escape y comprobar que el foco vuelve al botón.
3. Abrir cada ficha por URL directa, recorrer las tres con el enlace siguiente y volver a la selección.
4. Buscar «diseno 3d», elegir «Diseño 3D» y comprobar que aparece P3W. Probar una búsqueda vacía de resultados y restablecer los controles.
5. En la primera fotografía, pulsar la flecha izquierda para llegar a la última. Cerrar con Escape y confirmar que el foco vuelve al botón de galería.
6. Traducir «SOS», iniciar y detener el audio. Abrir los otros paneles sin conectar ninguna cuenta.
7. Comprobar el enlace de correo y validar el formulario sin enviar datos de prueba.
