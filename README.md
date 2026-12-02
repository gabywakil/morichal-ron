# Morichal · Ron añejo (versión 2: el producto viaja)

Landing de producto controlada por scroll para un ron añejo venezolano ficticio. Al bajar, el corcho se abre, el ron cae en cámara lenta sobre un hielo esférico y el trago queda servido con una cáscara de naranja. Si subes, todo se rebobina.

Diseño y desarrollo **by Gabriella Wakil**.

**Demo en vivo:** https://gabywakil.github.io/morichal-ron/

![Morichal](assets/keyframes/C.png)

## Qué cambia frente a la versión 1

En la versión 1 todo pasa en una sola pantalla fija. Aquí la página **baja de verdad por 4 pantallas**: cada una trae su titular, y el producto **viaja** al lado libre (derecha → izquierda → derecha → izquierda) mientras se sigue animando.

**Cómo funciona** (`components/Recorrido.jsx` + `components/SecuenciaViajera.jsx`):

1. Una capa `sticky` de 100vh con el canvas del producto.
2. Encima, las pantallas con `margin-top: -100vh`: suben con el scroll normal y pasan por delante del producto.
3. El canvas mide lo mismo que la imagen y se mueve con `transform` (solo GPU). Su posición sale de `posicionProducto()` en `data/recorrido.js`, que interpola entre la posición de cada pantalla.
4. Los bordes del canvas se desvanecen con `mask-image`, así el producto flota sin que se vea el rectángulo de la imagen.

Para cambiar el recorrido, edita en `data/recorrido.js` el `lado` del texto y `producto: { x, y, s }` de cada pantalla (x e y en fracciones de la pantalla, s = escala).

## Stack

- React 18 + Vite
- CSS propio (sin frameworks de estilos)
- Imágenes generadas con IA (Gemini) y animadas con video IA (inicio + final)

## Cómo se hizo

### 1. Concepto
Una acción física (servir el ron) contada en 4 capítulos: la botella, el corcho, el vertido y el brindis.

### 2. Imágenes clave con IA
Una foto base del producto sobre fondo liso crema, editada 3 veces para sacar cada estado:

| A | B | C | D |
|---|---|---|---|
| Botella cerrada | Corcho flotando | Ron cayendo sobre el hielo | Trago servido |

Están en `assets/keyframes/`.

### 3. Video entre imágenes
Tres clips de 4 s con fotograma inicial y final: A→B, B→C, C→D. Cámara fija en todos para que empaten.

### 4. Video → fotogramas
```bash
ffmpeg -i clip1.mp4 -i clip2.mp4 -i clip3.mp4 -filter_complex \
 "[1:v]trim=start_frame=1,setpts=PTS-STARTPTS[b];[2:v]trim=start_frame=1,setpts=PTS-STARTPTS[c];\
  [0:v][b][c]concat=n=3:v=1[v];[v]fps=18,scale=1280:-2:flags=lanczos,unsharp=5:5:0.7[o]" \
 -map "[o]" -c:v libwebp -quality 72 public/frames/%04d.webp
```
- `trim=start_frame=1` quita el fotograma repetido entre clips (el final de uno es el inicio del siguiente).
- `scale … lanczos` + `unsharp` suben los clips de 480p a 1280 px con algo de nitidez.
- Resultado: 217 fotogramas, unos 3 MB.

### 5. React
```
src/
├── App.jsx                       Header, secciones, carrito
├── data/recorrido.js             ⭐ Pantallas, reparto del scroll y posición del producto
├── hooks/useScrollProgress.js    Progreso 0 → 1 de la sección (fuera del estado de React)
├── hooks/useReveal.js            Aparición al hacer scroll
└── components/
    ├── SecuenciaViajera.jsx      Canvas que pinta el fotograma y se mueve entre pantallas
    ├── Recorrido.jsx             Capa fija + pantallas que suben encima
    ├── AgeGate.jsx               Verificación de edad +18
    └── Secciones.jsx             Manifiesto, proceso, cata, rituales y compra
```

**El reparto del scroll** está en `data/recorrido.js`. El scroll no se reparte parejo: hay tramos quietos al inicio y al final para que el producto respire, y cada clip tiene su propio tramo.

```js
{ desde: 0,    hasta: 0.1,  f0: 0,   f1: 0   }  // botella quieta
{ desde: 0.1,  hasta: 0.36, f0: 0,   f1: 1/3 }  // clip 1: corcho
{ desde: 0.36, hasta: 0.66, f0: 1/3, f1: 2/3 }  // clip 2: vertido
{ desde: 0.66, hasta: 0.92, f0: 2/3, f1: 1   }  // clip 3: servido
```

**Encuadre:** en escritorio la imagen cubre toda la pantalla; en móvil se hace zoom al producto y se funde con el fondo con degradados. El color de la página (`#EBE2D5`) es el mismo fondo medido en los videos, por eso no se ve el borde de la imagen.

## Detalles de diseño (skills de Emil Kowalski y Apple)

- Curva `cubic-bezier(0.23, 1, 0.32, 1)` en entradas; las salidas son más rápidas que las entradas.
- Titulares que suben línea por línea con un escalonado de 80 ms.
- Botones con `scale(0.97)` al presionar; los hovers solo en dispositivos con mouse.
- Header translúcido con `backdrop-filter` después de la historia.
- Respeta `prefers-reduced-motion` y `prefers-reduced-transparency`.

## Correr el proyecto

```bash
npm install
npm run dev
npm run build   # genera dist/
```

El sitio se publica solo en GitHub Pages con cada push a `main` (ver `.github/workflows/deploy.yml`).

## Cambiar los fotogramas

1. Reemplaza `public/frames/` con los tuyos (`0001.webp`, `0002.webp`, …).
2. Cambia `TOTAL_FOTOGRAMAS` en `src/data/recorrido.js`.
3. Mide el color de fondo de tus imágenes y ponlo en `FONDO` y en `--fondo` (`styles/global.css`).

---

Marca, textos y precios ficticios, creados solo para portafolio. El exceso de alcohol es perjudicial para la salud.
