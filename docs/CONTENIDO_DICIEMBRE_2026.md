# Validación de diciembre de 2026

Actualización del 1 al 31 de diciembre, realizada el 1 de diciembre de 2026 siguiendo SDD §9.1.

## Resultado de contenido

- Supabase: 31 evangelios, 31 lecturas y 31 santos publicados y activos, consultados también con el rol público de la web.
- 31 reflexiones y 31 oraciones de la mañana; 93 audios accesibles. Reproducción comprobada en la web para una muestra de cada tipo de audio.
- Calendario de Chile: 39 entradas que cubren las 31 fechas; Adviento y Navidad, ciclo B. Incluye Inmaculada, Guadalupe, Navidad, San Esteban, Sagrada Familia y Santos Inocentes.
- 31 PDFs generados y verificados: 71 páginas, revisión de texto y revisión visual de todas las páginas sin recortes ni superposiciones detectados.
- Telegram: 31 jornadas con seis partes preparables; comprobación de permisos mediante `--check` satisfactoria. No se ejecutó ningún envío ni se cambió el horario `30 09 * * *` de Render (UTC).

## Correcciones y fuentes

Se reutilizaron los resultados válidos de extracción y se completó el mes ausente en Supabase. Se corrigieron las referencias de lecturas, rutas locales de imágenes y formato de oraciones. Se preservó el texto de las fuentes para los santos, sin añadir biografías generadas.

Los días 12, 24, 25 y 27 usan lecturas revisadas de [Eucaristía Diaria de Santiago](https://www.eucaristiadiaria.cl/): Guadalupe en Chile, misa matutina del 24, misa del día de Navidad y Sagrada Familia. Los PDFs incluyen su atribución. El resto mantiene la preparación habitual de Dominicos. Las cuatro instantáneas revisadas se incluyen en `telegram/data/readings-chile-2026-12.json`.

Calendario contrastado con [GCatholic Chile 2026](https://gcatholic.org/calendar/2026/CL-es) y [los tiempos litúrgicos de Iglesia.cl](https://www.iglesia.cl/tiempos_liturgicos.php). Evangelios y lecturas habituales extraídos de Vatican News; PDFs habituales de Dominicos.

## Evidencia reproducible

- `data/content-audit-2026-12-01-2026-12-31.json`: 31/31 listos, comprobación de audios, mensajes y PDFs.
- `data/public-validation-2026-12.json`: comparación del contenido público con los archivos del mes; sin errores.
- `data/pdf-validation-2026-12.json` y `data/pdf-layout-validation-2026-12.json`: PDFs y revisión de sus 71 páginas.
- `npm run test:telegram`: 25 pruebas aprobadas, incluidas las lecturas locales y rechazo de instantáneas incompletas.
- `npm run build`: correcto; avisos no bloqueantes de Browserslist y tamaño de bundle.
- Respaldos previos, PDFs y renders de revisión permanecen en `.local-archive/december-2026/`, fuera de Git.

## Publicación y pendientes

Contenido de Supabase publicado y validado. Revisión de código y archivos publicada en `master`: `5a83992ad55441c78017b4bd1fb5e0a778649ce2`.

- Netlify: despliegue de producción [`6b0f448fee1eda59c14c33a4`](https://app.netlify.com/sites/c6efdc15-59fe-4bce-865e-7105edd0cf11/deploys/6b0f448fee1eda59c14c33a4), estado `ready`, correspondiente a esa revisión. Los 87 archivos de diciembre (62 JSON y 25 imágenes) servidos por `https://caminodefe.cl` coinciden con los archivos locales validados.
- Render: despliegue [`dep-dc7kbcu1egvs73d2t0mg`](https://dashboard.render.com/cron/crn-d5b8r7tactks738ga2o0), estado `live`, misma revisión, finalizado el 1 de diciembre a las 22:13:55 UTC. Reconstrucción con caché limpia tras no iniciarse el despliegue automático. Build correcto y cero vulnerabilidades informadas por `npm ci`; no se disparó una ejecución del cron.
- Horario confirmado después de publicar: `30 09 * * *`, sin cambios. No quedan despliegues necesarios pendientes para el contenido del mes.

El cron del 1 de diciembre falló antes de esta actualización por ausencia de evangelio con oración. No se ha reenviado esa jornada; cualquier recuperación del envío requiere una decisión posterior del responsable del canal. Los envíos siguientes quedan sujetos a la ejecución diaria de Render y a la disponibilidad de Telegram y de las fuentes externas de PDFs. No se han enviado publicaciones anticipadas.

El cambio preexistente del usuario en `docs/SDD_PROYECTO.md` se conserva separado de esta publicación.
