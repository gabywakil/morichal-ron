import { useEffect, useRef } from 'react';

// ============================================================
// Aparición al hacer scroll.
// Solo se ocultan los elementos que están debajo de la pantalla al cargar,
// así lo primero que ves siempre está completo.
// ============================================================
export function useReveal() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (el.getBoundingClientRect().top < innerHeight) return;

    el.dataset.reveal = 'fuera';
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.dataset.reveal = 'dentro';
        io.disconnect();
      },
      { rootMargin: '0px 0px -12% 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return ref;
}
