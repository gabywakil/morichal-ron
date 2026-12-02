import { useEffect, useRef } from 'react';
import SecuenciaViajera from './SecuenciaViajera';
import { useScrollProgress } from '../hooks/useScrollProgress';
import { PANTALLAS, TOTAL_FOTOGRAMAS, rutaFotograma, secuenciaDesdeScroll, posicionProducto } from '../data/recorrido';

const capituloDe = (p) => Math.min(PANTALLAS.length - 1, Math.floor(p * PANTALLAS.length));

// ============================================================
// RECORRIDO
// - .recorrido__escenario: capa sticky de 100vh con el producto.
// - .recorrido__pantallas: sube encima del escenario (margin-top: -100vh)
//   y se desplaza normal, pantalla por pantalla.
// ============================================================
export default function Recorrido() {
  const seccion = useRef(null);
  const capitulo = useScrollProgress(seccion, capituloDe);

  // Cada pantalla anima su texto la primera vez que entra
  useEffect(() => {
    const pantallas = seccion.current.querySelectorAll('.pantalla');
    const io = new IntersectionObserver(
      (entradas) => entradas.forEach((e) => e.isIntersecting && e.target.classList.add('visible')),
      { rootMargin: '0px 0px -30% 0px' }
    );
    pantallas.forEach((p) => io.observe(p));

    // En celular, cada texto solo se muestra en la franja de arriba (donde no está
    // el producto). Al salir de esa franja se desvanece, así nunca tapa la botella.
    const bloques = [...seccion.current.querySelectorAll('.pantalla__bloque')];
    const movil = matchMedia('(max-width: 860px)');
    let raf;
    const zona = () => {
      bloques.forEach((b) => {
        if (!movil.matches) { b.classList.remove('fuera-de-zona'); return; }
        const r = b.getBoundingClientRect();
        const dentro = r.top < innerHeight * 0.42 && r.top > 70;
        b.classList.toggle('fuera-de-zona', !dentro);
      });
    };
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(zona); };
    zona();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    return () => {
      io.disconnect();
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={seccion} className="recorrido" aria-label="Morichal en cuatro momentos">
      <div className="recorrido__escenario">
        <SecuenciaViajera total={TOTAL_FOTOGRAMAS} ruta={rutaFotograma} mapear={secuenciaDesdeScroll} posicionar={posicionProducto} />
        <div className="indice" aria-hidden="true">
          <span className="indice__actual">{PANTALLAS[capitulo].num}</span>
          <span className="indice__barra"><span style={{ transform: `scaleY(${(capitulo + 1) / PANTALLAS.length})` }} /></span>
          <span>0{PANTALLAS.length}</span>
        </div>
      </div>

      <div className="recorrido__pantallas">
        {PANTALLAS.map((p, i) => {
          const Titulo = i === 0 ? 'h1' : 'h2';
          return (
            <article key={p.num} className={`pantalla pantalla--${p.lado}`}>
              <div className="pantalla__bloque">
                <span className="pantalla__numero" aria-hidden="true">{p.num}</span>
                <p className="pantalla__etiqueta"><span>{p.num}</span> {p.etiqueta}</p>
                <Titulo className="pantalla__titulo">
                  {p.titulo.map((linea, k) => (
                    <span key={k} className="linea" style={{ '--k': k }}><span>{linea}</span></span>
                  ))}
                </Titulo>
                <p className="pantalla__texto">{p.texto}</p>
                {p.cta && <a className="boton" href={p.cta.href}>{p.cta.texto} <span aria-hidden="true">→</span></a>}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
