import { useEffect, useState } from 'react';

// ============================================================
// Progreso del scroll dentro de una sección (0 → 1).
// `progreso.actual` es un objeto compartido: el canvas lo lee en cada
// cuadro sin pasar por el estado de React. Solo el capítulo es estado.
// ============================================================
export const progreso = { actual: 0 };

export function useScrollProgress(ref, capituloDe) {
  const [capitulo, setCapitulo] = useState(0);

  useEffect(() => {
    const medir = () => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const recorrido = el.offsetHeight - innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / recorrido));
      progreso.actual = p;
      setCapitulo(capituloDe(p));
    };
    medir();
    addEventListener('scroll', medir, { passive: true });
    addEventListener('resize', medir);
    return () => {
      removeEventListener('scroll', medir);
      removeEventListener('resize', medir);
    };
  }, [ref, capituloDe]);

  return capitulo;
}

export function irA(ref, p) {
  const el = ref.current;
  scrollTo({ top: el.offsetTop + p * (el.offsetHeight - innerHeight), behavior: 'smooth' });
}
