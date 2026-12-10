# Verificación · Mobile Pro
- Base: versión GTM-5JCLHSZ5. Conservados dominio, rutas, imágenes y video originales de esa versión.
- Validación estática: HTML con IDs únicos, enlaces/recursos locales y anclas sin errores encontrados, JSON-LD parseable, JS con sintaxis válida.
- Pruebas Chromium mediante documento HTML cargado en memoria con CSS/JS y fotos locales incorporados: anchuras 320, 390, 430, 768 y 1440 px, sin desbordamiento horizontal ni excepciones JS en las pruebas de menú, selección del servicio, distancia, formulario, apertura y cierre de selector WhatsApp. Se corrigió referencia inexistente a savedAttribution.
- Prueba de cálculo con datos ficticios temporales en memoria; no se incluyen tarifas de prueba en archivos publicables.
- Limitaciones: navegación a servidor local y file:// bloqueadas por política del entorno. Pruebas de carga real por HTTPS, reproducción de video desde servidor, Safari/iOS y Android físicos, destinos externos y GTM publicado quedan pendientes. Las capturas son de la representación local del HTML, no del dominio en producción.
- No se publicaron cambios en GitHub ni en Ads. El posicionamiento no está garantizado.

## Actualización Ultra · verificación final
- Se conservaron los 39 archivos de la versión ZIP entregada por el cliente, y todos los IDs HTML previos. Se agregaron cuatro recursos WebP (dos fotografías, cada una con versión móvil y completa).
- Se verificaron enlaces internos, anclas, imágenes, srcset, JSON-LD, sitemap, manifest, sintaxis de ambos JS y presencia del contenedor GTM-5JCLHSZ5 en los nueve HTML.
- Chromium: carga del HTML en memoria con CSS, JavaScript y fotos locales incorporados. Navegación, apertura/cierre de galería y visualización de las dos fotos, sin desbordamiento horizontal ni excepciones JS detectadas en 320, 390, 430, 768, 940, 1024 y 1440 px.
- Cotizador: prueba de formulario, distancia, selector de WhatsApp y cierre por Escape completada en 320, 390, 430, 768, 940 y 1024 px; la segunda ejecución alcanzó 1440 px pero terminó por límite de tiempo antes de confirmar el último formulario. No se enviaron mensajes reales.
- Pendientes en producción: Safari/iPhone y Android físicos, reproducción de video por HTTPS, carga completa de recursos y conversiones reales de Ads. No se cambiaron campañas ni se desplegó el sitio.
- Las fotografías nuevas incluyen edición digital de uniformes y rotulación; se identifican como tales en la sección. Se conservaron los teléfonos de contacto del sitio (el impreso en una foto puede ser diferente). Las tarifas no confirmadas siguen desactivadas.
