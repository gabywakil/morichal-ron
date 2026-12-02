import { useEffect, useRef, useState } from 'react';
import { useReveal } from '../hooks/useReveal';

/* ---------- Manifiesto: las palabras se "llenan" de tinta al hacer scroll ---------- */
const MANIFIESTO =
  'Morichal nace en los llanos de Venezuela, entre palmas de moriche y caña de azúcar. Lo destilamos en alambique de cobre y lo dejamos dormir doce años en roble blanco. Sin azúcar añadida. Sin atajos.';

export function Manifiesto() {
  const ref = useRef(null);
  const palabras = MANIFIESTO.split(' ');

  useEffect(() => {
    const el = ref.current;
    const spans = [...el.querySelectorAll('.palabra')];
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      spans.forEach((s) => s.classList.add('llena'));
      return;
    }
    let raf;
    const actualizar = () => {
      const r = el.getBoundingClientRect();
      // 0 cuando el bloque entra por abajo, 1 cuando su centro pasa el 40% de la pantalla
      const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.3)));
      const n = Math.round(p * spans.length);
      spans.forEach((s, i) => s.classList.toggle('llena', i < n));
    };
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(actualizar); };
    actualizar();
    addEventListener('scroll', onScroll, { passive: true });
    return () => { removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section className="manifiesto" id="historia">
      <div className="contenedor">
        <p className="eyebrow">La casa</p>
        <p ref={ref} className="manifiesto__texto">
          {palabras.map((p, i) => (
            <span key={i} className="palabra">{p} </span>
          ))}
        </p>
      </div>
    </section>
  );
}

/* ---------- Proceso: tres pasos reales, en orden ---------- */
const PASOS = [
  { n: '01', titulo: 'Caña de los llanos', texto: 'Melaza de caña cosechada a mano y fermentada durante cinco días con levaduras propias.', dato: '5 días', datoTxt: 'de fermentación' },
  { n: '02', titulo: 'Alambique de cobre', texto: 'Destilación lenta por lotes pequeños. Solo guardamos el corazón de cada destilado.', dato: '600 L', datoTxt: 'por lote' },
  { n: '03', titulo: 'Roble blanco', texto: 'Doce años en barricas que antes guardaron bourbon. El trópico acelera y suaviza el añejamiento.', dato: '12', datoTxt: 'años en barrica' },
];

export function Proceso() {
  const ref = useReveal();
  return (
    <section className="proceso" id="proceso">
      <div className="contenedor">
        <div className="cabeza">
          <p className="eyebrow">El proceso</p>
          <h2 className="titulo">De la caña<br /><em>al vaso</em></h2>
        </div>
        <ol ref={ref} className="proceso__lista revela">
          {PASOS.map((p, i) => (
            <li key={p.n} className="paso" style={{ '--i': i }}>
              <span className="paso__n">{p.n}</span>
              <h3>{p.titulo}</h3>
              <p>{p.texto}</p>
              <p className="paso__dato"><b>{p.dato}</b> {p.datoTxt}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- Notas de cata ---------- */
const NOTAS = [
  { fase: 'Nariz', notas: ['Vainilla', 'Cáscara de naranja', 'Panela'] },
  { fase: 'Boca', notas: ['Caramelo tostado', 'Cacao', 'Especias dulces'] },
  { fase: 'Final', notas: ['Roble', 'Tabaco suave', 'Largo y seco'] },
];

export function Cata() {
  const ref = useReveal();
  return (
    <section className="cata">
      <div className="contenedor cata__grid">
        <div className="cabeza">
          <p className="eyebrow">Notas de cata</p>
          <h2 className="titulo">Lo que vas<br /><em>a encontrar</em></h2>
          <dl className="ficha">
            <div><dt>Edad</dt><dd>12 años</dd></div>
            <div><dt>Grado</dt><dd>40% vol.</dd></div>
            <div><dt>Origen</dt><dd>Venezuela</dd></div>
          </dl>
        </div>
        <div ref={ref} className="cata__notas revela">
          {NOTAS.map((n, i) => (
            <div key={n.fase} className="nota" style={{ '--i': i }}>
              <h3>{n.fase}</h3>
              <ul>{n.notas.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Cómo tomarlo ---------- */
const RITUALES = [
  { img: 'img/botella.webp', titulo: 'Solo', texto: 'En copa, a temperatura ambiente. Deja que respire dos minutos.' },
  { img: 'img/vertido.webp', titulo: 'En las rocas', texto: 'Sobre un solo hielo grande que se derrite despacio.' },
  { img: 'img/servido.webp', titulo: 'Con naranja', texto: 'Exprime la cáscara sobre el vaso y déjala en el borde.' },
];

export function Rituales() {
  const ref = useReveal();
  return (
    <section className="rituales" id="rituales">
      <div className="contenedor">
        <div className="cabeza cabeza--fila">
          <div>
            <p className="eyebrow">Cómo tomarlo</p>
            <h2 className="titulo">Tres formas,<br /><em>ninguna con prisa</em></h2>
          </div>
        </div>
        <div ref={ref} className="rituales__grid revela">
          {RITUALES.map((r, i) => (
            <figure key={r.titulo} className="ritual" style={{ '--i': i }}>
              <div className="ritual__img"><img src={r.img} alt={`Morichal servido: ${r.titulo.toLowerCase()}`} loading="lazy" width="640" height="700" /></div>
              <figcaption>
                <h3>{r.titulo}</h3>
                <p>{r.texto}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Comprar ---------- */
const TAMANOS = [
  { ml: 375, precio: 98000 },
  { ml: 700, precio: 165000 },
  { ml: 1000, precio: 215000 },
];
const cop = (n) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n);

export function Comprar({ alAgregar }) {
  const [ml, setMl] = useState(700);
  const [cant, setCant] = useState(1);
  const ref = useReveal();
  const precio = TAMANOS.find((t) => t.ml === ml).precio;

  return (
    <section className="comprar" id="comprar">
      <div ref={ref} className="contenedor comprar__grid revela">
        <div className="comprar__img" style={{ '--i': 0 }}>
          <img src="img/botella.webp" alt="Botella de Morichal Añejo 12 años" width="640" height="700" loading="lazy" />
        </div>
        <div className="comprar__info" style={{ '--i': 1 }}>
          <p className="eyebrow">Añejo 12 años</p>
          <h2 className="titulo">Morichal</h2>
          <p className="comprar__desc">Ron añejo venezolano, 40% vol. Envío a toda Colombia en caja de madera.</p>

          <fieldset className="tamanos">
            <legend>Tamaño</legend>
            {TAMANOS.map((t) => (
              <label key={t.ml} className={`tamano${ml === t.ml ? ' activo' : ''}`}>
                <input type="radio" name="tamano" value={t.ml} checked={ml === t.ml} onChange={() => setMl(t.ml)} />
                <span>{t.ml === 1000 ? '1 L' : `${t.ml} ml`}</span>
              </label>
            ))}
          </fieldset>

          <div className="comprar__fila">
            <div className="cantidad" role="group" aria-label="Cantidad">
              <button type="button" onClick={() => setCant((c) => Math.max(1, c - 1))} aria-label="Quitar una">−</button>
              <output aria-live="polite">{cant}</output>
              <button type="button" onClick={() => setCant((c) => Math.min(12, c + 1))} aria-label="Agregar una">+</button>
            </div>
            <p className="comprar__precio">{cop(precio * cant)}</p>
          </div>

          <button type="button" className="boton boton--ancho" onClick={() => alAgregar(cant, ml)}>
            Agregar al carrito
          </button>
          <p className="comprar__nota">Tienda de muestra: no se procesa ningún pago.</p>
        </div>
      </div>
    </section>
  );
}
