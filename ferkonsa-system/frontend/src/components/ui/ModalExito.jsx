export default function ModalExito({ visible, mensaje, onCerrar }) {
  if (!visible) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal-content">
        <h2 className="text-xl font-bold text-red-600">¡Éxito!</h2>
        <p>{mensaje}</p>
        <button onClick={onCerrar} className="mt-4 bg-red-600 text-white px-4 py-1 rounded">
          Cerrar
        </button>
      </div>
    </div>
  );
}

