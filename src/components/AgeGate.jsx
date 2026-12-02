import { useEffect, useRef, useState } from 'react';

// Verificación de edad, como en los sitios reales de licor.
// Se recuerda solo durante la sesión del navegador.
const CLAVE = 'morichal-edad';
const leer = () => { try { return sessionStorage.getItem(CLAVE) === 'si'; } catch { return false; } };

export default function AgeGate() {
  const [visible, setVisible] = useState(() => !leer());
  const [menor, setMenor] = useState(false);
  const [saliendo, setSaliendo] = useState(false);
  const boton = useRef(null);

  useEffect(() => {
    if (!visible) return;
    document.documentElement.style.overflow = 'hidden';
    boton.current?.focus();
    return () => { document.documentElement.style.overflow = ''; };
  }, [visible]);

  if (!visible) return null;

  const entrar = () => {
    try { sessionStorage.setItem(CLAVE, 'si'); } catch { /* sin storage */ }
    setSaliendo(true);
    setTimeout(() => setVisible(false), 450);
  };

  return (
    <div className={`edad${saliendo ? ' saliendo' : ''}`} role="dialog" aria-modal="true" aria-labelledby="edad-titulo">
      <div className="edad__tarjeta">
        <p className="logo">Morichal</p>
        {menor ? (
          <>
            <h2 id="edad-titulo" className="edad__titulo">Te esperamos<br /><em>cuando cumplas 18</em></h2>
            <p className="edad__texto">Este sitio es solo para mayores de edad.</p>
            <button type="button" className="boton boton--linea" onClick={() => setMenor(false)}>Volver</button>
          </>
        ) : (
          <>
            <h2 id="edad-titulo" className="edad__titulo">¿Tienes 18 años<br /><em>o más?</em></h2>
            <p className="edad__texto">Para entrar debes ser mayor de edad en tu país.</p>
            <div className="edad__botones">
              <button ref={boton} type="button" className="boton" onClick={entrar}>Sí, entrar</button>
              <button type="button" className="boton boton--linea" onClick={() => setMenor(true)}>No</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
