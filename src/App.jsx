import { useEffect, useRef, useState } from 'react';
import AgeGate from './components/AgeGate';
import Recorrido from './components/Recorrido';
import { Manifiesto, Proceso, Cata, Rituales, Comprar } from './components/Secciones';

export default function App() {
  const [carrito, setCarrito] = useState(0);
  const [aviso, setAviso] = useState('');
  const [solido, setSolido] = useState(false);
  const timer = useRef();

  // El header toma fondo cuando termina la historia
  useEffect(() => {
    const revisar = () => {
      const h = document.querySelector('.recorrido');
      setSolido(h ? h.getBoundingClientRect().bottom < 72 : false);
    };
    revisar();
    addEventListener('scroll', revisar, { passive: true });
    return () => removeEventListener('scroll', revisar);
  }, []);

  const alAgregar = (cant, ml) => {
    setCarrito((c) => c + cant);
    setAviso(`${cant} × Morichal ${ml === 1000 ? '1 L' : `${ml} ml`} en tu carrito`);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAviso(''), 2600);
  };

  return (
    <>
      <AgeGate />

      <header className={`header${solido ? ' solido' : ''}`}>
        <a href="#" className="logo">Morichal</a>
        <nav className="nav" aria-label="Principal">
          <a href="#historia">La casa</a>
          <a href="#proceso">Proceso</a>
          <a href="#rituales">Cómo tomarlo</a>
        </nav>
        <a href="#comprar" className="carrito" aria-label={`Carrito, ${carrito} productos`}>
          Carrito <span key={carrito} className="carrito__n">{carrito}</span>
        </a>
      </header>

      <main>
        <Recorrido />
        <Manifiesto />
        <Proceso />
        <Cata />
        <Rituales />
        <Comprar alAgregar={alAgregar} />
      </main>

      <footer className="footer">
        <div className="contenedor footer__in">
          <p className="footer__marca">Morichal</p>
          <p className="footer__legal">El exceso de alcohol es perjudicial para la salud. Prohibida la venta de bebidas alcohólicas a menores de edad.</p>
          <div className="footer__base">
            <span>Marca ficticia creada para portafolio</span>
            <span>Diseño y desarrollo <b>by Gabriella Wakil</b></span>
          </div>
        </div>
      </footer>

      <div className={`aviso${aviso ? ' visible' : ''}`} role="status">{aviso}</div>
    </>
  );
}
