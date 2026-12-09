import './boton.css';

export default function Boton({
  texto,
  esBotonDeInicio,
  manejarBoton,
  claseExtra,
  tipo = 'button',
}) {
  const varianteClass = esBotonDeInicio ? 'boton-iniciar' : 'boton-registrar';
  const clases = claseExtra ? `${varianteClass} ${claseExtra}` : varianteClass;

  return (
    <button type={tipo} className={clases} onClick={manejarBoton}>
      {texto}
    </button>
  );
}