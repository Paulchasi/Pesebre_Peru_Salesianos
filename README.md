# Pesebre Salesiano · Perú (realidad aumentada en la web)

Proyecto para el concurso **"Ruta del Pesebre UPS: El Niño Jesús en el mundo salesiano"**.

Es un portal andino de adobe e ichu junto a la **Basílica de María Auxiliadora de Breña (Lima)**, con los Andes al fondo, andenes, molles, queñuas y retamas. Lo acompañan pastores con poncho, llamas y alpacas enjaezadas, los Reyes Magos, el ángel del anuncio y Don Bosco con los jóvenes. La escena tiene movimiento y narración de 40 s.

Funciona **en el navegador**, publicado con GitHub Pages: no hay que instalar ninguna app.

| Página | Para qué |
|---|---|
| `index.html` | Visor 3D: girar, acercar, tocar figuras para ver su ficha, reproducir la escena, cambiar de vista y QR para el teléfono |
| `ar-piso.html` | **RA en el piso** (WebXR): sombras sobre el piso real y luz estimada del ambiente. Es la que se usa con el jurado |
| `ar-marcador.html` | RA sobre el marcador impreso (A2 o A4), en tamaño de maqueta |
| `tarjeta.html` | Tarjeta imprimible con QR e instrucciones para el jurado |
| `herramientas/compilar.html` | Vuelve a generar `assets/targets.mind` si se cambia el diseño del marcador |

## Publicar desde la web de GitHub
1. github.com → **New repository** → `pesebre-ra-peru` → **Public** → *Create repository*.
2. **"uploading an existing file"** → arrastrar **todo el contenido** de esta carpeta (no la carpeta en sí) → **Commit changes**.
3. **Settings → Pages** → *Deploy from a branch* → **main** / **(root)** → *Save*.
4. En 1–2 minutos queda en `https://USUARIO.github.io/pesebre-ra-peru/`.

## Editar directamente en GitHub
Abrir el archivo → lápiz → *Commit changes*. La página se actualiza en 1–2 minutos.
- **Narración y fichas:** `js/escena.js`, secciones `SUBTITULOS` y `FICHAS`.
- **Colores, posiciones y cantidad de figuras:** `js/escena.js`, función `crearEscena`.
- **Audio:** *Add file → Upload files* → `assets/narracion.mp3` (con ese nombre exacto). Si no existe, se muestran solo los subtítulos.

## Ajustes por dirección (sin editar código)
- `ar-piso.html?escala=0.5`: tamaño en el piso. Con 0,5 la escena mide ~1,8 m de ancho y la basílica ~1,2 m de alto.
- `ar-marcador.html?tam=0.35`: tamaño de la maqueta sobre el marcador.
- `index.html?vista=nacimiento` (también `general` o `andes`): vista inicial del visor.

## Requisitos del teléfono
- **RA en el piso:** Android con Chrome y **"Servicios de Google Play para RA"** (ARCore).
- **Modo con marcador:** funciona en más teléfonos, porque solo necesita la cámara.
- Siempre por **https** (GitHub Pages ya lo usa).

## Créditos y licencias
Carrera de Mecatrónica, Universidad Politécnica Salesiana. Todo el modelo 3D y sus texturas se generan por código; no usa modelos ni fotografías de terceros. La basílica es una evocación modelada a partir de fotografías de referencia, no una réplica exacta.

Bibliotecas incluidas en `vendor/`: three.js r160 (MIT), MindAR 1.2.5 (MIT), qrcode-generator 1.4.4 (MIT).
