# Kit de venta — Showroom 3D para stands de coches

**Qué vendes:** la web que ya hiciste para Daniel Pinho (showroom 3D, 360°, stock, WhatsApp por coche), replicada para otros stands. El producto ya existe y hay un `PROMPT-MAESTRO.md` para clonarlo: cada cliente nuevo cuesta horas, no semanas. Eso es el apalancamiento.

**A quién:** stands de usados/seminuevos en Portugal con stock medio-alto (premium, desportivos, SUV) que hoy venden por Standvirtual/OLX + Instagram y tienen web pobre o ninguna. No vayas a concesionarios oficiales de marca: tienen web corporativa impuesta.

---

## 1. La demo personalizada (tu arma principal)

Cada stand recibe un enlace con **su nombre** ya puesto:

```
https://francobrito2010-png.github.io/andrew/demo/?stand=Auto%20Silva
```

Cambia `Auto%20Silva` por el nombre del stand (`%20` = espacio). Los botones de WhatsApp/llamar muestran un aviso tipo "en el sitio real esto abre el WhatsApp de su stand".

**Antes de enviar el primero (una sola vez):**
1. En `demo/index.html` busca `const VENDEDOR_WA = '';` y pon tu número (ej. `'351912345678'`). Así aparece el botón "Quero isto no meu site" que te escribe a ti.
2. Comprueba que GitHub Pages está activo (Settings → Pages) y que esta rama está fusionada en la que se publica.

---

## 2. Oferta y precio

| | Piloto (primeros 3 stands) | Precio normal |
|---|---|---|
| Montaje (web + showroom con su stock) | **450 €** | 790 € |
| Mantenimiento (alojamiento + hasta 10 cambios de stock/mes) | **29 €/mes** | 39 €/mes |
| Plazo | 7 días desde que recibes fotos y datos | igual |

- Cobro: **50 % al aceptar, 50 % al publicar.** Nunca empieces sin el primer 50 %.
- Garantía: si no está publicada en 7 días tras recibir las fotos, devuelves el adelanto. Te cuesta poco y elimina el miedo.
- El precio piloto se cambia por **testimonio + permiso para enseñar su web**. Eso vale más que los 340 € de descuento.

⚠️ No tengo datos verificados del mercado portugués de webs para stands. Estos precios son una hipótesis razonable para empezar; verifícalos preguntando a 2–3 stands "quanto pagaram pelo site atual" y por lo que cobran agencias locales. Si 3 de 5 dicen "sim" sin pestañear, estás barato: sube.

---

## 3. Mensajes listos (portugués de Portugal)

### Primer contacto — WhatsApp / DM Instagram
> Olá, bom dia! Vi o vosso stock no Standvirtual e tomei a liberdade de preparar uma demonstração de como ficaria o vosso site com um showroom 3D — o cliente desliza entre os carros como num jogo e fala convosco pelo WhatsApp já com o carro escrito:
> [LINK COM O NOME DO STAND]
> Vale a pena 1 minuto no telemóvel. Se gostarem, explico-vos como fica com o vosso stock real.

### Seguimiento (48 h sin respuesta)
> Olá, só para confirmar se tiveram oportunidade de ver a demonstração do [NOME DO STAND]. Se não fizer sentido agora, sem problema — digam-me só e não volto a incomodar.

### Cuando contestan con interés
> Ótimo! Funciona assim: vocês enviam-me as fotos e os dados dos carros, eu trato de tudo e em 7 dias está online com o vosso domínio. Montagem 450 € (preço para os primeiros 3 stands) + 29 €/mês com alojamento e atualizações de stock incluídas. Começo com 50 % e o resto quando estiver publicado. Querem avançar esta semana?

### Pedir el dinero (cuando dicen "sim")
> Perfeito. Envio-vos já o IBAN para os 225 € de arranque e uma lista curta do que preciso (fotos, contactos, logótipo). Assim que receber, começo e dou-vos notícias em 48 h.

---

## 4. Objeciones

| Dicen | Respondes |
|---|---|
| "Já temos site." | "Por isso mesmo: o vosso site mostra os carros como uma lista. Este faz o cliente *brincar* com o stock e escrever-vos pelo WhatsApp. Comparem os dois no telemóvel." |
| "Vendemos pelo Standvirtual, não precisamos." | "O Standvirtual traz o cliente; mas lá ele está ao lado de 50 concorrentes. Este link é só vosso, para pôr no Instagram e enviar a quem pergunta." |
| "Está caro." | "Quanto deixa um carro vendido? Se o site ajudar a fechar um só carro no ano, pagou-se várias vezes." (No inventes cifras de conversión.) |
| "Vou pensar." | "Claro. O que precisaria de ver para decidir? Os 3 lugares a preço piloto vão ficar para quem avançar primeiro." — y solo dilo si es verdad. |
| "As fotos dão trabalho." | "Envia-me as fotos que já têm no Standvirtual; eu trato do recorte." |

---

## 5. Plan de 7 días

1. **Día 1:** activa GitHub Pages, pon tu WhatsApp en la demo, abre `prospeccao.csv`.
2. **Días 1–2:** apunta 40 stands (Standvirtual → filtra por profesionales, mira su Instagram/web). Prioriza los que tienen buen stock y web mala.
3. **Días 2–4:** 10 mensajes/día con enlace personalizado. Uno a uno, nunca en masa.
4. **Días 4–6:** seguimiento a las 48 h. Llamada o visita a quien conteste.
5. **Día 7:** mide. Objetivo: **1 adelanto cobrado.**

**Cómo leer los números:** si de 40 mensajes no sale ninguna conversación, el problema es el mensaje o el tipo de stand: cambia una cosa y repite con otros 40. Si hay conversaciones pero nadie paga, el problema es precio u oferta.

---

## 6. Riesgos que tienes que revisar tú

- **Imágenes de la demo:** los Ferrari son renders de un modelo de Sketchfab cuya licencia comercial no está confirmada (lo dice el README). Para enseñarla a clientes, idealmente cámbialos por coches de stock con fotos propias o modelos CC0. El Aston Martin real de Daniel Pinho ya está fuera de la demo.
- **Página "Coleção" (`/poster/`):** usa logotipos de marcas. No la enseñes como producto vendible.
- **Factura:** para cobrar a empresas en Portugal necesitarás emitir factura (actividad como trabalhador independente, recibos verdes). Verifícalo en el Portal das Finanças o con un contable antes del primer cobro.
- **Pide permiso a Daniel Pinho** para citarlo como cliente. Una referencia real cierra más que cualquier demo.
