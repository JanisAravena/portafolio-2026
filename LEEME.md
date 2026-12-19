# Portafolio de Janis Aravena

Sitio estático (HTML, CSS y JavaScript). Para verlo, abre `index.html` en Chrome o Edge.
Estilo inspirado en larablazquez.com: fotos en blanco y negro, nombre gigante, etiquetas en letra de máquina de escribir.

- `index.html`: todo el contenido.
- `css/styles.css`: diseño y animaciones. Colores y tipografías arriba, en `:root`.
- `js/main.js`: efectos al bajar, menú, botón BN / Color y formulario que abre WhatsApp.
- `assets/cv-janis-aravena.pdf`: el CV que se descarga.
- `img/`: tus fotos originales (no las usa el sitio; puedes guardarlas como respaldo).

## Cómo está ordenado

Igual que larablazquez.com: cada sección es una página aparte dentro de `index.html` (`<div class="view" data-view="…">`). El menú y los enlaces `#inicio`, `#sobre-mi`, `#proyectos`, `#servicios`, `#trayectoria` y `#contacto` cambian de página con una cortina negra. Cada página termina con «Siguiente: … →».

## Imágenes

Ya están en `assets/img/`:

| Archivo | Dónde aparece |
|---|---|
| `janis-retrato.jpg` | Portada |
| `janis-sobre-mi.jpg` | Sobre mí y fondo desenfocado de la frase |
| `og.jpg` | Al compartir el link en WhatsApp o LinkedIn |
| `janis-retrato-2.jpg`, `janis-bn.jpg` | De respaldo |

Pantallas de proyectos: `cora-*.jpg`, `att-*.jpg`. Fotos personales: `coca-cola-premio.jpg`, `generation-embajadores.jpg` y la galería `dia-*.jpg` (originales en la carpeta `img`).
Para cambiar qué pantalla aparece en un celular, cambia el nombre del archivo en el `<img>` dentro de `.case__panel` en `index.html`.

Ninguna captura debe mostrar datos reales de personas (nombres, RUT, pacientes).

## Publicarlo

Se puede subir gratis a Vercel, Netlify o GitHub Pages y conectar el dominio janisaravena.com.
