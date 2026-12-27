# Radar de entregas — demo de SofHand

**Estado:** prototipo de portafolio, ejecución local. No es un sistema instalado en un cliente ni un producto comercial validado.

**Stack:** HTML, CSS y JavaScript sin dependencias externas; reglas de cálculo separadas y probadas con `node:test`.

## Problema que explora

Pequeños comercios y equipos de distribución pueden necesitar una lectura más clara de entregas a tiempo, retrasos y causas de novedad que la que obtienen revisando registros dispersos.

## Usuario previsto

Persona encargada de despachos o logística en una pyme que ya registra guías en una hoja de cálculo.

## Qué hace

- Muestra indicadores calculados desde una muestra ficticia de 24 guías.
- Filtra por zona, operador, estado y texto libre.
- Compara la puntualidad de operadores sobre entregas finalizadas.
- Agrupa causas de las novedades.
- Descarga los registros filtrados como CSV.
- Funciona sin servidor, cuenta, conexión de red ni dependencias externas.

## Criterios de aceptación de la demo

- La puntualidad se calcula solo sobre entregas finalizadas; “En ruta” y “Novedad” quedan fuera del denominador.
- Los filtros actualizan indicadores, gráficas, tabla y exportación.
- Si no hay coincidencias, se muestra un estado vacío y no se habilita la descarga.
- El CSV escapa comas, comillas y saltos de línea.
- La interfaz se puede usar con teclado y se adapta a pantallas pequeñas.
- Los datos están marcados como ficticios y no representan resultados de clientes.

## Ejecutar

Abre `index.html` en un navegador moderno. No hace falta instalar nada.

## Pruebas

Con Node.js 20 o superior, desde esta carpeta ejecuta:

```bash
node --test tests/core.test.cjs
```

## Otros problemas candidatos (hipótesis, aún no validadas)

1. **Alertas de reposición para inventario:** sugerir qué referencias revisar según existencias, consumo promedio y tiempo de reposición. Buena continuidad con logística y análisis de datos; requeriría reglas visibles y nunca emitir pedidos automáticamente en la demo.
2. **Lista de control de despacho:** preparar pedidos, marcar verificación y registrar novedades antes de salida. Alcance pequeño y fácil de probar con datos ficticios.
3. **Costos por ruta o pedido:** comparar costo estimado y real por trayecto. Tiene encaje analítico, pero necesita datos de combustible, tarifas y operación más sensibles; la dejaría para después.

La selección del Radar de entregas se basa en afinidad con tu formación y posibilidad de demostrar cálculos; no equivale a entrevistas ni prueba de demanda.

## Límites y siguiente validación

Esta versión no importa archivos, no se integra con transportadoras, WhatsApp, pagos ni IA, y no guarda datos. Antes de convertirla en una oferta de COP 3.500.000 habría que descubrir el flujo real de un cliente, acordar alcance, validar disponibilidad/calidad de sus datos, estimar horas y riesgos, y firmar aceptación del alcance. El precio indicado es el precio que el fundador planea cobrar; este demo no valida disposición de pago ni costos de entrega.

## Licencia

Código: MIT (ver `LICENSE`). Datos: sintéticos, creados solo para esta demo.
