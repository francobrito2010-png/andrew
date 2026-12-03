# Prompt para nueva sesión: Web de Orikiki (v3)

Copia todo lo de abajo en una sesión nueva de Claude, abierta en tu ordenador.

---

## Contexto

Estoy creando la web de **Orikiki**, un restaurante venezolano en Lisboa. Instagram: https://www.instagram.com/orikiki.lx
Quiero una **versión 3 bonita e impresionante**, a la altura de webs de restaurantes premiadas, hecha con **fotos reales del local** y no con fotos de banco de imágenes.

### Lo que sabemos del restaurante (hay que confirmarlo)
- Un TikTok lo sitúa en la zona de **Saldanha (Lisboa)**.
- Existe un sitio llamado "RIKIKI" en **Av. Praia da Vitória 47, Lisboa**, descrito como un local venezolano donde se pide en barra (empanadas, arepas, tequeños). Fuente: corner.inc. **No está confirmado que sea el mismo local**: compruébalo en el Instagram o en Google Maps.
- Todavía no tenemos la carta real, los precios, el horario ni los enlaces de pedidos.

### Estado actual del código
- Repositorio: `francobrito2010-png/andrew`, rama `claude/great-dirac-xa37o7`
- Archivo: `orikiki/index.html`. Es una sola página en HTML, CSS y JS, sin dependencias aparte de Google Fonts.
- Carpeta de fotos preparada: `orikiki/img/`. Si falta una foto, la página muestra un marco con el nombre del archivo que va ahí.
- Lo que ya hace la versión 2:
  - Tres idiomas (PT por defecto, ES y EN) con selector.
  - Menú superior fijo que se vuelve sólido al bajar.
  - Portada a pantalla completa.
  - Secciones: historia, 3 platos estrella, carta por pestañas con línea de puntos hasta el precio, galería de Instagram (6 fotos), cita, visita (dirección, horario con el día de hoy resaltado, mapa de Google en gris, botones de WhatsApp, Uber Eats y Glovo) y pie de página.
- Paleta de la v2: azul noche `#16213A`, terracota `#A8452F`, oro apagado `#C4A15A`, arena `#F4EEE4`. Tipografías: Fraunces (con serifa) e Inter.
- Los textos y precios provisionales están marcados con la clase `.todo`.

### Lo que el cliente pidió (respetarlo)
- **Sobrio, elegante y profesional.** Los colores de Venezuela son solo inspiración, no colores chillones de bandera.
- **Nada caricaturesco:** ni pegatinas, ni elementos inclinados, ni cintas animadas.
- **La página no puede moverse de lado a lado** al hacer scroll, ni en móvil ni en ordenador. Verificar que `scrollWidth === innerWidth`.
- **Fotos reales** que capten la esencia del lugar.
- Que se sienta venezolano pero adaptado a Lisboa. El público principal son los portugueses y los turistas, además de la diáspora venezolana.

## Tareas

1. **Conseguir el material real** (pídemelo si no puedes acceder):
   - De @orikiki.lx: 8 a 12 fotos (platos, interior, equipo, fachada), el logo y los colores reales de la marca.
   - De Google Maps, ficha de Orikiki: dirección exacta, horario, fotos y valoración.
   - La carta con precios (de una foto de la carta o de Uber Eats/Glovo, si aparecen ahí).
   - Los enlaces de WhatsApp, Uber Eats, Glovo y reservas.
   - Si no puedes descargar de Instagram, pídeme que arrastre las fotos al chat.
2. **Buscar referencias** de webs de restaurantes espectaculares y sacar 3 o 4 recursos concretos de cada una. Puntos de partida:
   - Da Maria (mención honorífica de Awwwards, abril de 2026, estilo editorial y cálido): https://www.awwwards.com/sites/da-maria
   - Loro (en la lista de sitebuilderreport): https://www.sitebuilderreport.com/inspiration/restaurant-websites
   - https://www.framer.com/blog/restaurant-website-design-examples/
   - https://www.owner.com/blog/best-restaurant-websites
   - La sección de restaurantes y comida de Awwwards
3. **Construir la v3** sobre `orikiki/index.html`, conservando los 3 idiomas y la estructura que funciona:
   - Portada con foto o vídeo real a pantalla completa y titular de estilo editorial.
   - Movimiento sutil y elegante: aparición suave de las fotos, parallax ligero y transiciones al pasar el ratón. Nada exagerado.
   - Ajustar la paleta a los colores reales de la marca si los tiene.
   - Carta real y fotos optimizadas: WebP, menos de 300 KB cada una, `loading="lazy"` y texto `alt`.
   - Botón de **Reservar o Pedir siempre visible** en móvil.
   - SEO local: título, descripción, Open Graph y datos estructurados JSON-LD `Restaurant` con dirección y horario.
4. **Verificar** con capturas de pantalla en ordenador (1280 px) y en móvil (390 px). Comprobar que no hay scroll horizontal ni errores en la consola.
5. Hacer commit y push a la rama `claude/great-dirac-xa37o7` y enseñarme el resultado.

## Después (opcional)
- Publicarla en un hosting gratuito (Netlify, Vercel o GitHub Pages) y conectar un dominio.
- Dejar la ficha de Google Business coherente con la web, porque es de donde llega la mayoría de clientes.
