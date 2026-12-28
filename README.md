# Estantes

Puzle de ordenar productos en una tienda. Elige la dificultad y reúne tres productos idénticos en la misma fila. Puedes arrastrar o tocar primero el producto y después el destino. Solo se puede mover la fila delantera.

## Despliegue

El sitio se publica en [estantes.alon.one](https://estantes.alon.one) mediante GitHub Pages. Cada push a `master` compila la app y despliega `dist` con GitHub Actions. En la configuración del repositorio, activa Pages con **GitHub Actions** como origen. Configura los registros DNS del dominio para GitHub Pages y activa **Enforce HTTPS** cuando GitHub lo permita. El archivo `CNAME` conserva el dominio en los despliegues.

## Desarrollo

Se ha probado con Node 24. Instala con `npm ci` y ejecuta `npm run dev`. Para probar la PWA, ejecuta `npm run build` y `npm run preview`. En producción sirve el contenido de `dist` en la raíz de un sitio HTTPS. La primera visita debe tener conexión hasta que se complete la instalación del service worker.

## Pruebas

- `npm test` comprueba reglas, bloqueos, pistas, deshacer y la reproducción de las soluciones de 300 tableros aleatorios.
- `npm run lint` ejecuta Oxlint.
- Con la vista previa en el puerto 4173 y Chromium de Playwright instalado, ejecuta `npm run test:browser`. Se prueban tres tamaños de ventana, arrastre, selección táctil, pausa, ajustes, restauración sin conexión y victoria.

## Motor

Los parámetros están en [src/config.ts](src/config.ts). Cada tipo ocupa tres posiciones. El número de huecos iniciales debe ser múltiplo de tres y como máximo igual al número de estantes. Las filas posteriores se llenan por completo. El número de filas posteriores debe caber en la profundidad indicada.

[generator.ts](src/generator.ts) baraja el catálogo y descarta las distribuciones que no tienen un recorrido comprobado con [rules.ts](src/rules.ts). [solver.ts](src/solver.ts) busca secuencias que eliminan un trío o descubren una fila. Una pista usa el recorrido certificado mientras coincida con las jugadas y vuelve a buscar si el jugador se desvía. La búsqueda tiene un presupuesto limitado. Si se agota, se ofrece deshacer o reiniciar sin gastar pista. La detección de bloqueos comprueba si se podrían liberar las filas restantes incluso suponiendo que fuese posible agrupar todos los tríos visibles.

El almacenamiento local conserva una partida y los ajustes. El historial retiene los últimos 100 movimientos. Deshacer no devuelve las pistas gastadas. Reiniciar recupera el tablero original. Otra partida genera una distribución nueva.

### Actualizaciones de la PWA

La aplicación comprueba versiones nuevas al arrancar, al recuperar el foco o la conexión y una vez por minuto en primer plano, sin reutilizar la caché HTTP del service worker. Si hay una nueva versión instalada, espera hasta la portada o una pausa para recargar, conservando el progreso y los ajustes. No borra los datos locales y mantiene el funcionamiento sin conexión. `npm run test:pwa` reproduce la actualización con la caché HTTP de GitHub Pages.

## Analítica agregada

Analítica de juego: contamos aperturas, acciones y resultados agregados, además del tipo de dispositivo y navegador. No guardamos tu IP, User-Agent completo ni identificadores en la analítica, ni usamos cookies de medición. Respetamos DNT y GPC del navegador. Los eventos solo se envían desde el dominio HTTPS oficial; la red o el bloqueador de privacidad nunca impiden jugar. No se mide a personas únicas.
