---
title: 'El changelog del portfolio'
description: 'Cómo va cambiando este sitio, versión por versión. Arriba lo más nuevo: la v3, con el inicio armado alrededor de mis productos.'
publishedAt: 2026-06-06
updatedAt: 2026-12-20
readingTime: 8 min de lectura
language: es
translationKey: changelog-v2
version: 3.1.0
tags:
  - Changelog
  - Release
  - Design system
heroImage: /images/og/changelog-v2-es.webp
cover: /images/blog/changelog/cover-es.webp
coverAlt: 'El inicio del portfolio en la v3, con Médano Labs en la galería de productos.'
---

Este post es el registro de cómo va cambiando el sitio. Cada versión nueva entra
arriba, y lo anterior queda abajo tal como se publicó, con sus capturas de ese
momento. El proyecto sigue [Versionado Semántico](https://semver.org/).

## v3.1: el inicio, alrededor de mis productos

La v3 es el cambio más grande desde que existe el sitio. El inicio dejó de ser
una lista de proyectos de práctica y ahora arranca por lo que construyo: Médano
Labs, Medianera y Bitácora, en una galería que avanza sola, se puede pausar y
muestra un video corto de cada uno. La 3.1 la terminó de pulir, así que las
cuento juntas.

### El inicio

- **Qué hago**, en cuatro partes: el producto, la interfaz, el backend y la
  publicación, cada una con sus herramientas.
- **Cómo llegué hasta acá**, como una escalera donde cada etapa suma una de esas
  partes. En el celular las etapas avanzan solas, se llenan de forma continua y
  se pueden tocar o deslizar.
- **Una escena de cierre**: una costa dibujada con caracteres, con la luz que
  tiene el día a esa hora en Uruguay.
- **Textos cortos para el celular**, en los dos idiomas.

<figure data-layout="row">
  <div class="device-row">
    <img
      src="/images/blog/changelog/experience-desktop-es.webp"
      alt="La sección Cómo llegué hasta acá en escritorio: una escalera de colores con una etapa por trabajo."
      loading="lazy"
    />
    <img
      src="/images/blog/changelog/experience-mobile-es.webp"
      alt="La misma sección en el celular, con una etapa a la vez."
      loading="lazy"
    />
  </div>
  <figcaption>La escalera de Cómo llegué hasta acá, en escritorio y en el celular.</figcaption>
</figure>

### Las letras y el fondo

El fondo es un degradado que toma el color de la sección que tienes en pantalla.
Encima crecen letras, solo donde la página está vacía: se apartan de las
palabras y de las imágenes, tienen relieve y se encienden un poco alrededor del
puntero. Con esas mismas letras se forman las imágenes cuando aparecen o
cambian.

### El encabezado

Arriba del inicio es solo texto sobre el degradado, y al bajar aparece el vidrio
con una línea fina. El idioma ahora es una cápsula EN | ES que te deja en el
mismo lugar de la página, en el otro idioma. El tema sigue al del sistema hasta
que eliges uno. En el celular el menú se rehízo entero: marca la sección donde
estás y deja a mano el CV y las redes.

### El blog

El blog ahora usa las mismas piezas que el inicio: las secciones, el fondo y las
letras. El último post aparece grande con su imagen y los demás quedan en un
archivo por año. Un artículo se lee como una sola columna: el título, la imagen
y el comienzo del texto entran en la primera pantalla, el índice lo acompaña
desde el costado y la línea del encabezado se llena a medida que lees.

<figure data-layout="row">
  <div class="device-row">
    <img
      src="/images/blog/changelog/blog-desktop-es.webp"
      alt="El índice del blog en escritorio, con el último post y su imagen."
      loading="lazy"
    />
    <img
      src="/images/blog/changelog/menu-mobile-es.webp"
      alt="El menú del celular abierto, con las secciones, el CV y las redes."
      loading="lazy"
    />
  </div>
  <figcaption>El índice del blog en escritorio y el menú nuevo del celular.</figcaption>
</figure>

### En el celular

Cada sección ocupa al menos una pantalla, también cuando la barra del navegador
se esconde. Los controles miden 44 px como mínimo y el encabezado ocupa menos.

### Arreglos

- La galería cambia la imagen, el color y el video en el mismo momento, y su
  barra sigue al video.
- Tu nombre en el encabezado se puede tocar otra vez después de bajar.
- Oxanium para títulos y controles, y Chakra Petch para el texto corrido.

## v2.3: experiencia profesional

v2.3 le da un lugar propio a la experiencia profesional. Antes quedaba más
diluida dentro de la landing; ahora aparece como una sección clara y fácil de
recorrer, con empresa, rol, período, contexto del trabajo y tecnologías
agrupadas por tipo. También ajusta mejor el mensaje del perfil: una base fuerte
de frontend que hoy ya se abre hacia ingeniería de producto, entrega y
workflows con agentes.

<figure data-layout="row">
  <div class="device-row">
    <img
      src="/images/blog/changelog-v2/experience-desktop.webp"
      alt="Sección de experiencia en escritorio, modo oscuro: tarjeta de VAIRIX con tecnologías agrupadas."
      loading="lazy"
    />
    <img
      src="/images/blog/changelog-v2/experience-mobile.webp"
      alt="Sección de experiencia en móvil, modo claro: misma información adaptada a pantalla angosta."
      loading="lazy"
    />
  </div>
  <figcaption>Experiencia profesional en escritorio (modo oscuro) y móvil (modo claro).</figcaption>
</figure>

## v2.2: bilingüe (EN/ES)

Todo el sitio ahora vive en inglés y español. El inglés queda en la raíz, el
español bajo `/es/`, y un único selector en el header cambia toda la experiencia:
landing, blog y navegación. Reemplaza el viejo switch por post, que solo
aparecía cuando existía una traducción.

<figure data-layout="row">
  <div class="device-row">
    <img
      src="/images/blog/changelog-v2/contact-desktop.webp"
      alt="Sección de contacto ya localizada en escritorio: enlaces a redes, correo y descarga de CV junto a un CTA al blog."
      loading="lazy"
    />
    <img
      src="/images/blog/changelog-v2/contact-mobile.webp"
      alt="La misma sección de contacto ya localizada en móvil, adaptada a pantallas pequeñas."
      loading="lazy"
    />
  </div>
  <figcaption>La sección de contacto ya localizada, en escritorio y móvil, después del salto a un sitio bilingüe.</figcaption>
</figure>

## v2.1: compartir y SEO

Ahora los posts tienen metadatos de Open Graph y Twitter como corresponde, así que
al compartir un enlace por fin aparecen título, descripción e imagen en LinkedIn
y X. Cada post puede definir su propia imagen para compartir, y el botón de
compartir usa la API nativa en móvil y copia el enlace en escritorio cuando hace
falta. Los proyectos también se renovaron: apareció una card para este mismo
sitio y, en teléfono, el listado ahora destaca un proyecto a la vez, el que
queda más cerca del centro de la pantalla.

<figure data-layout="row">
  <div class="device-row">
    <img
      src="/images/blog/changelog-v2/projects-desktop.webp"
      alt="Proyectos en escritorio: al pasar el cursor por una card se revelan sus detalles sobre la captura."
      loading="lazy"
    />
    <img
      src="/images/blog/changelog-v2/projects-mobile.webp"
      alt="Proyectos en móvil: solo la card más cercana al centro de la pantalla muestra sus detalles."
      loading="lazy"
    />
  </div>
  <figcaption>Proyectos lado a lado: detalles al pasar el cursor en escritorio y foco de a una card en móvil.</figcaption>
</figure>

## v2.0: la base

Esta versión cierra un ciclo largo de trabajo de base. Hasta ahora el sitio era
una sola página animada; **v2.0.0** lo convierte en una base más sólida: un
pequeño sistema de diseño, un blog de verdad y una estructura lista para crecer.
A partir de acá el proyecto sigue
[Versionado Semántico](https://semver.org/) y todo cambio relevante queda en el
[changelog](https://keepachangelog.com/).

Piénsalo como la **base v2**: el punto desde el que empiezan las próximas
mejoras.

### Añadido

- **Una base de sistema de diseño.** El color ahora sale de un único conjunto de
  tokens semánticos — `surface`, `foreground`, `muted`, `border`, `primary`,
  `accent` — conectados vía Tailwind y variables CSS. Un cambio en un solo lugar
  redefine el tema de todo el sitio.
- **Un blog de verdad en `/blog`.** Los posts son Markdown, renderizados por una
  capa `Prose` dedicada, con una **tabla de contenidos que acompaña la lectura**.
  En esa primera versión, cuando existían ambas traducciones, cada post mostraba
  además un **selector EN/ES propio**.
- **Transiciones entre páginas.** Navegar ahora se siente más continuo y menos
  como una secuencia de recargas.
- **Un fondo más vivo.** En escritorio, un glow que sigue al cursor convive con
  otro
  que flota de forma autónoma.

<figure>
  <img
    src="/images/blog/changelog-v2/blog-index.webp"
    alt="Índice del blog con una columna fija a la izquierda y la lista de artículos a la derecha."
    loading="lazy"
  />
  <figcaption>El nuevo índice del blog: una columna fija con la introducción, el conteo de artículos y los temas.</figcaption>
</figure>

<figure>
  <img
    src="/images/blog/changelog-v2/blog-post.webp"
    alt="Un artículo del blog en modo oscuro, con la tabla de contenidos fija a la derecha."
    loading="lazy"
  />
  <figcaption>Dentro de un post: tipografía pensada para lectura y una tabla de contenidos fija que acompaña el recorrido.</figcaption>
</figure>

### Cambiado

- **Un modo claro cálido, tipo "sunset".** Se fue la paleta pálida. El modo claro
  ahora es un espacio cálido inspirado en Gruvbox: fondos de arena profundos,
  texto marrón oscuro y acentos naranja quemado. El modo oscuro queda intacto.
- **Todo tematizado con tokens.** Cards, encabezado, drawer, blog y estilos de
  lectura ya no dependen de grises fijos: leen de los tokens, así el sistema se
  mantiene consistente.

<figure>
  <img
    src="/images/blog/changelog-v2/home-light.webp"
    alt="Home en modo claro con la paleta cálida sunset: fondos de arena, texto marrón y acentos naranja."
    loading="lazy"
  />
  <figcaption>El modo claro "sunset": fondos de arena profundos, texto marrón oscuro y acentos naranja quemado.</figcaption>
</figure>

### Corregido

- **El tema ya no salta al navegar.** Con las transiciones entre páginas, el tema
  guardado se reaplica en cada cambio, así que claro/oscuro se mantiene.

### Accesibilidad

- **Las cards del blog se pueden abrir enteras.** Con un patrón accesible de
  enlace expandido, toda la card funciona como entrada principal mientras los
  tags y el enlace visible siguen funcionando aparte.
- **Estados de foco consistentes y contraste revisado.** Los estados de foco salen de
  los tokens, y el acento del modo claro se ajustó para cumplir WCAG AA en texto.

### Qué seguía

Más posts escritos y seguir puliendo. A partir de ahora las versiones van a ser
chicas y frecuentes.
