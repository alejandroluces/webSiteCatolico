# PDFs de Chile para diciembre de 2026

El envío matinal debe usar las lecturas de la celebración chilena preparada en la web. Dominicos ofrece la feria española el 12 y la misa de la noche el 24; el 27 ofrece otras lecturas legítimas. Vatican News ofrece la misa de la noche el 25. Se seleccionan Guadalupe (12), mañana de Adviento (24), Navidad del día (25) y Sagrada Familia, ciclo B (27), desde Eucaristía Diaria, Área de Liturgia y Espiritualidad de Santiago.

Se incorporan cuatro instantáneas revisadas en `telegram/data/readings-chile-2026-12.json`. El emisor las usa solo para sus fechas exactas y valida fecha, fuente HTTPS y secuencia completa de lecturas antes de generar el PDF. Las demás fechas conservan Dominicos y sus validaciones. El pie y el mensaje muestran la fuente real; el plan conserva la instantánea para reintentos. No cambian horario, canal, reservas ni permisos.

Aceptación: cuatro fechas con referencias chilenas verificadas; PDF del 24 con Lc 1,67-79 y del 25 con Jn 1,1-18; día 12 con Lc 1,39-48; día 27 con Gn/Heb/Lc. Pruebas que detecten datos incompletos/fecha errónea y comprueben que el resto mantiene su extracción. Generación y revisión visual de los PDFs; despliegue Render live antes de declarar los cuatro PDFs preparados para el cron.
