import { useEffect, useRef } from 'react';
import { progreso } from '../hooks/useScrollProgress';

// ============================================================
// SECUENCIA VIAJERA
// Igual que ScrollSequence (pinta el fotograma según el scroll), pero el
// canvas tiene el tamaño de la imagen y se MUEVE por la pantalla con
// transform. Los bordes se desvanecen con una máscara CSS, así el producto
// "flota" sobre el fondo sin que se note el rectángulo.
// ============================================================
export default function SecuenciaViajera({ total, ruta, mapear, posicionar }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const imagenes = new Array(total);
    const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const k = reducir ? 1 : 0.12;
    let vivo = true;
    let fotograma = mapear(progreso.actual);
    let ultimo = -1;
    let pos = null;

    /* Precarga */
    const cargar = (i) =>
      new Promise((ok) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = img.onerror = () => {
          imagenes[i] = img.naturalWidth ? img : null;
          if (Math.abs(i - Math.round(fotograma * (total - 1))) < 3) dibujar(true);
          ok();
        };
        img.src = ruta(i);
      });
    cargar(0).then(() => {
      const cola = Array.from({ length: total - 1 }, (_, j) => j + 1);
      const trabajador = async () => { while (vivo && cola.length) await cargar(cola.shift()); };
      Promise.all(Array.from({ length: 6 }, trabajador));
    });

    const medir = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      dibujar(true);
    };

    function dibujar(forzar = false) {
      const i = Math.round(fotograma * (total - 1));
      if (!forzar && i === ultimo) return;
      let img = imagenes[i];
      for (let d = 1; !img && d < total; d++) img = imagenes[i - d] || imagenes[i + d];
      if (!img) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      ultimo = i;
    }

    const loop = () => {
      if (!vivo) return;
      const p = progreso.actual;
      const movil = innerWidth < 860;

      // 1. Fotograma (con inercia)
      const objetivo = mapear(p);
      fotograma += (objetivo - fotograma) * k;
      if (Math.abs(objetivo - fotograma) < 0.0004) fotograma = objetivo;
      dibujar();

      // 2. Posición (con la misma inercia). Solo transform: corre en la GPU.
      const meta = posicionar(p, movil);
      if (!pos) pos = { ...meta };
      pos.x += (meta.x - pos.x) * k;
      pos.y += (meta.y - pos.y) * k;
      pos.s += (meta.s - pos.s) * k;
      canvas.style.transform =
        `translate(-50%, -50%) translate3d(${(pos.x * innerWidth).toFixed(1)}px, ${(pos.y * innerHeight).toFixed(1)}px, 0) scale(${pos.s.toFixed(4)})`;

      requestAnimationFrame(loop);
    };

    medir();
    addEventListener('resize', medir);
    requestAnimationFrame(loop);
    return () => { vivo = false; removeEventListener('resize', medir); };
  }, [total, ruta, mapear, posicionar]);

  return <canvas ref={canvasRef} className="viajera" aria-hidden="true" />;
}
